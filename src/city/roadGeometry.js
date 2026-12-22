// 規則見 docs/技術規範.md 第 9 節第 91 條（CITY.centreLines：指定路名的中線改黃色；沒設定的地點照舊）。
import * as THREE from "three";
import { CITY, CROSSWALK, ROAD_DETAIL, ROADS } from "./cityConfig.js";
import { tintedCopy } from "./paving.js";
import { spreadBands } from "./pavingSpread.js";
import { insideRing, segmentsOf } from "./planMath.js";
import { createStrip } from "./ribbon.js";
import { withCurbFace, withPaintWear } from "./groundWear.js";
import { offsetPieces, profileOf } from "./roadProfile.js";
import { buildRiverPaths } from "./riverPaths.js";
import { markedRoads } from "./hillRoadMarks.js";
import { junctionPatches } from "./roadJunction.js";
import { roadAprons } from "./roadApron.js";

const SIDES = Object.freeze([-1, 1]);
const lineY = (profile) => profile.lift + ROAD_DETAIL.lineLift;
const setts = (road) => CITY.settLanes && road.class === "lane";
const calmAt = ([x, z]) => Boolean(CITY.calmLanes) && x > CITY.calmLanes.rect[0] && z > CITY.calmLanes.rect[1] && x < CITY.calmLanes.rect[2] && z < CITY.calmLanes.rect[3];
// 見 docs/技術規範.md 第 9 節第 172 條（CITY.ownCrossings）。
const OWN_CROSSING_SNAP = 0.5;
const ownCrossing = ([x, z]) => (CITY.ownCrossings ?? []).some(([ox, oz]) => Math.hypot(x - ox, z - oz) < OWN_CROSSING_SNAP);
// 見 docs/技術規範.md 第 9 節第 179 條（CITY.paintSkip：框內不畫車道線；沒設照舊）。
const paintSkipped = ([x, z]) => (CITY.paintSkip ?? []).some(([x0, z0, x1, z1]) => x > x0 && z > z0 && x < x1 && z < z1);

function footStrip(roads, roadClass, spec, tile, probe) {
  const strip = createStrip(tile);
  roads.filter(({ road }) => road.class === roadClass).forEach(({ road }) => {
    const width = road.width ?? spec.width;
    segmentsOf(road.line).forEach(([a, b]) => strip.quad(a, b, width, spec.lift, width / 2));
    if (spec.spread) spreadBands(road.line, width / 2, probe).forEach(({ a, b, minus, plus }) => strip.band(a, b, [minus, plus], spec.lift));
  });
  return strip;
}

// 規則見 docs/技術規範.md 第 9 節第 115 條。
const OPEN_QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);
const turning = (ring) => ring.reduce((sum, [x, z], index) => sum + x * ring[(index + 1) % ring.length][1] - ring[(index + 1) % ring.length][0] * z, 0);
const facingUp = (ring) => (turning(ring) < 0 ? ring : [...ring].reverse());
function openingAsphalt(opening, strip) {
  (opening?.rings ?? []).map(facingUp).forEach((ring) => strip.triangles(OPEN_QUAD.map((index) => ({ x: ring[index][0], z: ring[index][1] })), ROADS.lane.lift));
}

function surfaces(roads, mats, probe, opening) {
  const asphalt = createStrip(mats.asphalt.userData.tile, { across: Boolean(CITY.roadTracks) });
  openingAsphalt(opening, asphalt);
  const stone = createStrip(mats.paving.userData.tile);
  const group = new THREE.Group();
  roads.forEach(({ road, profile }) => {
    if (!profile.drivable) return;
    const strip = setts(road) ? stone : asphalt;
    segmentsOf(road.line).forEach(([a, b]) => strip.quad(a, b, profile.carriage, profile.lift, profile.carriage / 2));
  });
  if (CITY.roadJunctionPatch) junctionPatches(roads, CITY.roadJunctions ?? [], CITY.roadJunctionPatch, asphalt);
  if (CITY.roadAprons) roadAprons(roads, CITY.roadAprons, asphalt);
  group.add(asphalt.mesh(mats.asphalt));
  if (!stone.isEmpty()) group.add(stone.mesh(mats.paving));
  Object.entries(ROADS).forEach(([roadClass, spec]) => {
    if (spec.drivable || (CITY.pathLook && roadClass === "path")) return;
    const material = spec.surface === "paving" || CITY.groundSetts ? mats.paving : tintedCopy(mats.concrete, spec.tint);
    const strip = footStrip(roads, roadClass, spec, material.userData.tile, probe);
    if (!strip.isEmpty()) group.add(strip.mesh(material));
  });
  return group;
}

// 見 docs/技術規範.md 第 9 節第 176 條「193 縣道公園側」（CITY.sidewalkSkip：這條路在框內那段不鋪人行道；沒設照舊）。
const sidewalkSkipped = (road, [x, z]) => (CITY.sidewalkSkip ?? []).some(({ name, ring }) => road.name === name && insideRing(x, z, ring));

function sidewalks(roads, probe, mats) {
  const strip = createStrip(mats.concrete.userData.tile);
  const height = ROAD_DETAIL.sidewalkHeight;
  roads.forEach(({ road, profile }) => {
    if (!profile.sidewalk) return;
    SIDES.forEach((side) => {
      const center = side * (profile.carriage / 2 + profile.sidewalk / 2);
      const inner = offsetPieces(road.line, side * (profile.carriage / 2), ROAD_DETAIL.sidewalkStep);
      offsetPieces(road.line, center, ROAD_DETAIL.sidewalkStep).forEach((piece, index) => {
        if (probe.inCarriageway(...piece.mid) || probe.inBuilding(...piece.mid) || sidewalkSkipped(road, piece.mid)) return;
        strip.quad(piece.a, piece.b, profile.sidewalk, height);
        strip.wall(inner[index].a, inner[index].b, 0, height);
      });
    });
  });
  const material = withCurbFace(tintedCopy(mats.concrete, ROAD_DETAIL.sidewalkTint));
  material.side = THREE.DoubleSide;
  return strip.mesh(material);
}

function lineOffsets(profile) {
  if (profile.sidewalk === 0) return SIDES.map((side) => ({ offset: side * (profile.carriage / 2 - ROAD_DETAIL.laneEdgeInset), dashed: false }));
  const edges = SIDES.map((side) => ({ offset: side * (profile.carriage / 2 - ROAD_DETAIL.edgeInset), dashed: false }));
  const laneWidth = profile.carriage / profile.lanes;
  const dividers = Array.from({ length: profile.lanes - 1 }, (_, lane) => {
    const offset = -profile.carriage / 2 + laneWidth * (lane + 1);
    return { offset, dashed: Math.abs(offset) > 0.01 };
  });
  return [...edges, ...dividers];
}

const CENTRE_SNAP = 0.01;
const centreRuleOf = (road) => (CITY.centreLines ?? []).find((rule) => rule.name === road.name) ?? null;
const centreOffsets = (rule) => (rule.gap ? [-rule.gap / 2, rule.gap / 2] : [0]).map((offset) => ({ offset, dashed: rule.dashed }));

function paintLines(entry, lines, strip, probe, hole) {
  const { road, profile, index } = entry;
  lines.forEach(({ offset, dashed }) => {
    offsetPieces(road.line, offset, ROAD_DETAIL.lineStep).forEach((piece) => {
      if (dashed && piece.order % 2 === 1) return;
      if (probe.inCarriageway(...piece.mid, index) || (road.class === "lane" && calmAt(piece.mid)) || paintSkipped(piece.mid) || (hole && insideRing(...piece.mid, hole))) return;
      strip.quad(piece.a, piece.b, ROAD_DETAIL.lineWidth, lineY(profile));
    });
  });
}

function markings(roads, probe, yellow, hole) {
  const strip = createStrip();
  roads.forEach((entry) => {
    // 見 docs/技術規範.md 第 9 節第 164 條「對面騎樓」（road.noPaint：不畫線；沒設照舊）。
    if (!entry.profile.drivable || setts(entry.road) || entry.road.noPaint) return;
    const rule = centreRuleOf(entry.road);
    paintLines(entry, lineOffsets(entry.profile).filter(({ offset }) => !rule || Math.abs(offset) > CENTRE_SNAP), strip, probe, hole);
    if (rule) paintLines(entry, centreOffsets(rule), yellow, probe, hole);
  });
  return strip;
}

function crosswalks(plan, probe, strip) {
  plan.points.filter((point) => point.kind === "crossing" && !calmAt(point.at) && !ownCrossing(point.at)).forEach(({ at: [x, z] }) => {
    const road = probe.drivableRoadAt(x, z);
    if (!road) return;
    const [dx, dz] = road.dir;
    const pitch = CROSSWALK.stripe + CROSSWALK.gap;
    const count = Math.floor((road.carriage - CROSSWALK.gap) / pitch);
    for (let stripe = 0; stripe < count; stripe += 1) {
      const across = -((count - 1) * pitch) / 2 + stripe * pitch;
      const [cx, cz] = [x - dz * across, z + dx * across];
      const half = CROSSWALK.length / 2;
      strip.quad([cx - dx * half, cz - dz * half], [cx + dx * half, cz + dz * half], CROSSWALK.stripe, ROADS.avenue.lift + ROAD_DETAIL.lineLift * 2);
    }
  });
}

export function buildRoads(plan, probe, mats) {
  const roads = plan.roads.map((road, index) => ({ road, index, profile: profileOf(road) })).filter(({ profile }) => profile);
  const marked = CITY.roadMarks ? markedRoads(roads, probe, CITY.roadMarks, withPaintWear) : null;
  const yellow = createStrip();
  const opening = plan.edge?.walk?.opening ?? null;
  const paint = marked?.white ?? markings(roads, probe, yellow, opening?.hole ?? null);
  crosswalks(plan, probe, paint);
  const group = new THREE.Group();
  if (CITY.pathLook) group.add(buildRiverPaths(plan, mats.concrete));
  group.add(surfaces(roads, mats, probe, opening), sidewalks(roads, probe, mats), paint.mesh(withPaintWear(new THREE.MeshStandardMaterial({ color: ROAD_DETAIL.lineColor, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))));
  if (marked) group.add(...marked.extra);
  if (!yellow.isEmpty()) group.add(yellow.mesh(withPaintWear(new THREE.MeshStandardMaterial({ color: ROAD_DETAIL.centreYellow, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))));
  return group;
}
