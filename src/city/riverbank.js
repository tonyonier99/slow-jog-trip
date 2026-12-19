import * as THREE from "three";
import { pushBridgeMasonry, pushBridgeRails } from "./bridges.js";
import { createDetailBuffers, detailMesh, pushSolidBox } from "./detailBuffers.js";
import { createMasonry, masonryMesh, pushWall } from "./masonry.js";
import { distanceToSegment } from "./planMath.js";
import { createStrip } from "./ribbon.js";
import { splitIntoTiles } from "./tileSplit.js";
import { cutLine } from "./waterPlan.js";
import { BANK, WATERSIDE } from "./watersideConfig.js";
import { areaTile } from "./areaMaterial.js";
import { SHORE } from "./cityConfig.js";
import { pushRailDress } from "./riverRails.js";
import { styledReachOf } from "./riverReaches.js";

const NO_SHIFT = Object.freeze([0, 0]);
const FLAT_TURN = -Math.PI / 2;
const SKIRT_PROBE = 0.5;
const VERGE_KIND = "green";
const SAND_KIND = "sand";
const midOf = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const shifted = ([x, z], [nx, nz], by) => [x + nx * by, z + nz * by];
const lengthOf = ({ a, b }) => Math.hypot(b[0] - a[0], b[1] - a[1]);

function skirts(buildings, inPit) {
  const touches = (mid, normal) => inPit(...mid) || inPit(...shifted(mid, normal, SKIRT_PROBE));
  return buildings.flatMap((building) =>
    building.edges.flatMap((edge) =>
      cutLine([edge.a, edge.b], WATERSIDE.pieceStep)
        .filter(([a, b]) => touches(midOf(a, b), edge.normal))
        .map(([a, b]) => ({ a, b, out: edge.normal, start: 0 })),
    ),
  );
}

function pushWalls(buffers, waterside, buildings) {
  const { top, foot, slopeFoot } = WATERSIDE.wall;
  waterside.banks.forEach((bank) => {
    pushWall(buffers, bank, [top, -(bank.drop + foot)], 0, -bank.drop);
    if (bank.run > 0 && !bank.sand) pushWall(buffers, bank, [top, -(bank.drop + slopeFoot)], (bank.run * (bank.drop + slopeFoot)) / bank.drop, -bank.drop);
  });
  skirts(buildings, waterside.inPit).forEach((edge) => pushWall(buffers, edge, [WATERSIDE.skirtTop, -(waterside.deepest + foot)], 0, -waterside.deepest));
}

const gated = (bank, gates) => gates.some(({ at, half, quay }) => !(quay && bank.quay) && distanceToSegment(at[0], at[1], bank.a, bank.b) < half + WATERSIDE.rail.gateGap);

function pushTrim(buffers, bank, tones, gates, probe, reaches) {
  const length = lengthOf(bank);
  if (length === 0) return;
  const frame = { origin: bank.a, along: [(bank.b[0] - bank.a[0]) / length, (bank.b[1] - bank.a[1]) / length], out: bank.out };
  if (bank.sand || gated(bank, gates) || probe.onDeck(...shifted(midOf(bank.a, bank.b), bank.out, -WATERSIDE.probes[0]))) return;
  // 見 docs/技術規範.md 第 9 節第 110 條：BANK.copingSize 蓋過共用的壓頂尺寸（逢甲學思湖壓頂改窄改低）；沒設照舊。
  const { width, shift, lift, lip } = { ...WATERSIDE.coping, ...(BANK.copingSize ?? {}) };
  const promenade = bank.rail && !bank.sea && styledReachOf(reaches, bank);
  if (!promenade) pushSolidBox(buffers, frame, [0, length], [-lip, lift], [shift - width / 2, shift + width / 2], tones.coping);
  const { height, postStep, post, bar, back, mid } = WATERSIDE.rail;
  if (!tones.rail || !bank.rail || bank.sea || styledReachOf(reaches, bank) || probe.inBuilding(...shifted(midOf(bank.a, bank.b), bank.out, back))) return;
  [height, height * mid].forEach((y) => pushSolidBox(buffers, frame, [0, length], [y - bar, y], [back, back + bar], tones.rail));
  for (let s = 0; s < length; s += postStep) pushSolidBox(buffers, frame, [s, s + post], [lift, height], [back, back + post], tones.rail);
  if (BANK.railDress) pushRailDress(buffers, frame, length, { ...WATERSIDE.rail, lift }, Math.abs(Math.round(bank.a[0] * 7 + bank.a[1] * 13)));
}

function trimMesh(waterside, probe, material, reaches) {
  const buffers = createDetailBuffers();
  const tones = { coping: new THREE.Color(BANK.coping), rail: BANK.rail ? new THREE.Color(BANK.rail.color) : null };
  waterside.banks.forEach((bank) => pushTrim(buffers, bank, tones, waterside.gates, probe, reaches));
  pushBridgeRails(buffers, waterside, probe);
  const mesh = detailMesh(buffers, material);
  mesh.castShadow = true;
  return mesh;
}

function stoneMesh(waterside, buildings, probe, textures) {
  const buffers = createMasonry();
  pushWalls(buffers, waterside, buildings);
  pushBridgeMasonry(buffers, waterside, probe);
  const mesh = masonryMesh(buffers, textures);
  mesh.castShadow = true;
  return mesh;
}

function vergeMesh(waterside, probe, look) {
  const { from, width, color } = BANK.verge;
  const strip = createStrip(areaTile(VERGE_KIND));
  waterside.banks.filter((bank) => bank.verge).forEach((bank) => {
    const [a, b] = [shifted(bank.a, bank.out, from + width / 2), shifted(bank.b, bank.out, from + width / 2)];
    const mid = midOf(a, b);
    if (probe.inBuilding(...mid) || probe.onRoadSurface(...mid) || waterside.inPit(...mid)) return;
    strip.quad(a, b, width, WATERSIDE.vergeLift);
  });
  return strip.mesh(look.strip(VERGE_KIND, color));
}

const slopeKind = (bank) => bank.slope ?? SAND_KIND;

function sandMesh(waterside, look, kind) {
  const { top, slopeFoot } = WATERSIDE.wall;
  const strip = createStrip(areaTile(kind));
  const inward = (bank) => [-bank.out[0], -bank.out[1]];
  waterside.banks.filter((bank) => bank.sand && slopeKind(bank) === kind).forEach((bank) => {
    strip.ramp(shifted(bank.a, bank.out, SHORE.bankLip), shifted(bank.b, bank.out, SHORE.bankLip), inward(bank), SHORE.bankLip, top, top);
    strip.ramp(bank.a, bank.b, inward(bank), (bank.run * (bank.drop + slopeFoot)) / bank.drop, top, -(bank.drop + slopeFoot));
  });
  return strip.mesh(look.slope(kind));
}

function bedMesh(side, deepest, centre) {
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(side, side), new THREE.MeshStandardMaterial({ color: WATERSIDE.bed.color, roughness: 1 }));
  bed.rotation.x = FLAT_TURN;
  bed.position.set(centre[0], -(deepest + WATERSIDE.bed.below), centre[1]);
  return bed;
}

export function buildRiverbank(waterside, buildings, probe, { side, centre = NO_SHIFT, textures, trim, look, reaches = null }) {
  const group = new THREE.Group();
  if (waterside.banks.length === 0) return group;
  group.add(bedMesh(side, waterside.deepest, centre), splitIntoTiles(stoneMesh(waterside, buildings, probe, textures)), splitIntoTiles(trimMesh(waterside, probe, trim, reaches)));
  if (BANK.verge) group.add(vergeMesh(waterside, probe, look));
  const kinds = [...new Set(waterside.banks.filter((bank) => bank.sand).map(slopeKind))];
  kinds.forEach((kind) => group.add(sandMesh(waterside, look, kind)));
  return group;
}
