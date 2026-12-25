import * as THREE from "three";
import { plantHedges, plantShrubs } from "../city/plantPlanting.js";
import { chainLinkMaterial, metricPlane } from "./chainLink.js";
import { EDGE, PALISADE, STONE_WALL, WALK } from "./edgeConfig.js";
import { offsetLine } from "./edgePlace.js";
import { palisadeFoot } from "./edgeParts.js";
import { ROAD_WALL } from "./roadWallConfig.js";
import { fenceRows } from "./roadWall.js";
import { wallJoints } from "./wallJoints.js";
import { metricGrid } from "../city/landmarkParts.js";
import { buildMeshFences } from "./meshFence.js";
import { buildMedianTufts } from "./medianDress.js";
import { buildLilyBeds } from "./lilyBeds.js";
import { buildGrassPatches } from "./grassPatches.js";
import { GRASS_PATCH } from "./grassPatchConfig.js";
import { LILY } from "./lilyBedConfig.js";
import { segmentsOf } from "../city/planMath.js";
import { createAreaLook } from "../city/areaMaterial.js";
import { coastKerbs } from "./coastKerb.js";
import { createFlat } from "./flatMesh.js";
import { withPaverStrips } from "./paverStrips.js";
import { QUALITY } from "../quality.js";
import { CITY } from "../city/cityConfig.js";
import { createGroundMaterials } from "../street/materials.js";
import { wornGround } from "../city/groundWear.js";
import { withRoadScan } from "../city/roadScan.js";
import { tintedCopy } from "../city/paving.js";
import { buildStreetPaint } from "./streetPaint.js";
import { farBars } from "./minquanFar.js";
import { wovenPaving } from "./weavePaving.js";
import { mosaicPaving } from "./plazaMosaic.js";
import { GROUND_WEAR } from "../city/groundWearConfig.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const EDGE_BIKE = () => EDGE[CITY.venue].bikePath;
const WHITE = 0xffffff;

function paverMaterial(textures, color = WALK.pavers.tint, texture = WALK.pavers.texture) {
  const { roughness } = WALK.pavers;
  return new THREE.MeshStandardMaterial({ ...textures.set(texture), color, roughness, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
}

function stripQuads(flat, strip, lift, spots = strip) {
  strip.slice(1).forEach(([inner, outer], index) => {
    const [lastInner, lastOuter] = strip[index];
    const [[lastNear, lastFar], [near, far]] = [spots[index], spots[index + 1]];
    flat.quad([lastInner, inner, outer, lastOuter], lift, [lastNear, near, far, lastFar]);
  });
  return flat;
}

const sideQuads = (flat, { strip, lift, spots }) => stripQuads(flat, strip, lift, spots);

function tintedWalks(sideWalks, textures) {
  const tints = [...new Set(sideWalks.map((side) => side.tint).filter((tint) => tint !== null))];
  return tints.map((tint) => sideWalks.filter((side) => side.tint === tint).reduce(sideQuads, createFlat(WALK.pavers.tile)).mesh(paverMaterial(textures, tint)));
}

function pavedMaterial(textures, paving) {
  const { ground, tint, texture, strips, weave } = paving;
  if (ground) return createAreaLook(textures).strip(ground);
  const plain = paverMaterial(textures, tint, texture);
  if (weave) return wovenPaving(plain, weave);
  if (paving.mosaic) return mosaicPaving(plain, paving.mosaic);
  return strips ? withPaverStrips(plain, paving) : plain;
}

function pavedWalks(sideWalks, textures) {
  const pavings = [...new Set(sideWalks.map((side) => side.paving).filter(Boolean))];
  return pavings.map((paving) => sideWalks.filter((side) => side.paving === paving).reduce(sideQuads, createFlat(paving.tile)).mesh(pavedMaterial(textures, paving)));
}

function walkMeshes(walk, sideWalks, textures) {
  const plain = sideWalks.filter((side) => side.tint === null && !side.paving);
  const flat = plain.reduce(sideQuads, stripQuads(createFlat(WALK.pavers.tile), walk.strip, WALK.lift));
  flat.quad(walk.plaza, WALK.lift);
  return [flat.mesh(paverMaterial(textures)), ...tintedWalks(sideWalks.filter((side) => !side.paving), textures), ...pavedWalks(sideWalks, textures), ...coastKerbs(sideWalks.map((side) => side.stone).filter(Boolean))];
}

function painted(geometry, hex) {
  const color = new THREE.Color(hex);
  const copy = geometry.clone();
  copy.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: copy.getAttribute("position").count }, () => [color.r, color.g, color.b]).flat(), 3));
  return copy;
}

function roadsideMesh({ bikePaths: paths, drives }, textures) {
  const asphalt = withRoadScan(tintedCopy(wornGround(createGroundMaterials(textures), tintedCopy).asphalt, WHITE), textures);
  Object.assign(asphalt, { vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const tile = asphalt.userData.tile;
  const bike = paths.length > 0 ? [painted(paths.reduce((flat, line) => flat.path(line, EDGE_BIKE().width, EDGE_BIKE().lift), createFlat(tile)).mesh(asphalt).geometry, EDGE_BIKE().tint)] : [];
  const aprons = drives.map(({ ring, lift = WALK.driveLift, tint = GROUND_WEAR.asphaltTint }) => painted(createFlat(tile).quad(ring, lift).mesh(asphalt).geometry, tint));
  const mesh = new THREE.Mesh(mergeGeometries([...bike, ...aprons]), asphalt);
  mesh.receiveShadow = true;
  return mesh;
}

const inGap = ([ax, az], [bx, bz]) => (EDGE_BIKE().lineGaps ?? []).some(([x0, z0, x1, z1]) => {
  const [x, z] = [(ax + bx) / 2, (az + bz) / 2];
  return x > x0 && z > z0 && x < x1 && z < z1;
});

function bikePathLines(paths) {
  const { width, lineInset, lineWidth } = EDGE_BIKE();
  return paths.flatMap((line) => [-1, 1].flatMap((side) => segmentsOf(offsetLine(line, side * (width / 2 - lineInset))).filter(([from, to]) => !inGap(from, to)).map(([from, to]) => ({ kind: "line", from, to, width: lineWidth, pitch: 0 }))));
}

function barsGeometry(palisade) {
  const { from, to, length, yaw, height } = palisade;
  if (palisade.roadWall) return metricGrid("bars", fenceRows(palisade), [palisade.out[0], 0, palisade.out[1]]).geometry;
  return metricPlane(length, height).rotateY(yaw).translate((from[0] + to[0]) / 2, palisadeFoot(palisade) + height / 2, (from[1] + to[1]) / 2);
}

function barsMesh(palisade) {
  const { bars } = PALISADE;
  const color = palisade.roadWall ? ROAD_WALL.fence.bars : bars.color;
  const geometry = barsGeometry(palisade);
  const mesh = new THREE.Mesh(geometry, chainLinkMaterial(color, palisade.roadWall ? { ...bars, wire: ROAD_WALL.fence.wire } : bars, "edge-palisade"));
  mesh.castShadow = false;
  return mesh;
}

function behind(line, by) {
  const [a, b] = [line[0], line[line.length - 1]];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, nz] = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  const trim = STONE_WALL.hedgeTrim ?? 0;
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const last = line.length - 1;
  const along = (index) => (index === 0 ? trim : index === last ? -trim : 0);
  return line.map(([x, z], index) => [x + nx * by + ux * along(index), z + nz * by + uz * along(index)]);
}

const trodden = (mesh) => Object.assign(mesh, { userData: { ...mesh.userData, footing: true } });

export function buildEdgeGround(edge, textures, plants) {
  const group = new THREE.Group();
  if (!edge) {
    const lines = buildStreetPaint(CITY.venue);
    return lines ? group.add(lines) : group;
  }
  if (edge.walk) group.add(...walkMeshes(edge.walk, edge.sideWalks, textures).map(trodden));
  if (edge.drives.length > 0 || edge.bikePaths.length > 0) group.add(roadsideMesh(edge, textures));
  const paint = buildStreetPaint(CITY.venue, bikePathLines(edge.bikePaths));
  if (paint) group.add(paint);
  if (edge.palisade) group.add(barsMesh(edge.palisade));
  if (edge.palisade?.roadWall) group.add(...wallJoints(edge.palisade));
  group.add(...buildGrassPatches(edge.palmPits, GRASS_PATCH.road, textures), ...buildMeshFences(CITY.venue));
  if (edge.shrubs.length > 0) group.add(...plantShrubs(plants, edge.shrubs, 1));
  if (edge.walk) group.add(buildLilyBeds([...edge.walk.verges.map(({ ring }) => ring), ...LILY.extra]));
  group.add(buildMedianTufts(edge.walk, EDGE[CITY.venue].lane?.dress));
  if (edge.walk) group.add(...farBars());
  const hedges = edge.stoneWalls.map(({ line, hedge }) => behind(line, hedge));
  if (hedges.length > 0 && QUALITY.id !== "low") group.add(...plantHedges(plants, hedges));
  return group;
}
