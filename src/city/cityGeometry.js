import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { AREAS, CITY, FIELDS, RIVER } from "./cityConfig.js";
import { createFieldMaterial } from "./fields.js";
import { withFieldKinds } from "./fieldKinds.js";
import { FIELD_KINDS, FIELD_LOOK } from "./qijiaochuanLook.js";
import { areaTexture, areaTile, areaTint } from "./areaMaterial.js";
import { withGroundNoise } from "./groundNoise.js";
import { withGrassVariety } from "./grassVariety.js";
import { withSlabJoints } from "./groundWear.js";
import { hash, insideRing, ringArea, ringCenter } from "./planMath.js";
import { ribbonMesh } from "./ribbon.js";
import { openRing } from "./planMath.js";
import { tintedCopy } from "./paving.js";
import { cutPits } from "./pitMask.js";
import { lawnEdged } from "./campusLawnEdge.js";
import { clipRing, keptRing } from "./convexClip.js";
import { daisRing } from "../venue/daisPlan.js";
import { densifyFlat } from "./areaDensify.js";
import { frameOf, onGround } from "./planFrame.js";
import { BANK, WATERSIDE } from "./watersideConfig.js";

const FLAT_TURN = -Math.PI / 2;
const MIN_RING_POINTS = 3;

const shapeOf = (ring) => new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));

function pierced(ring, holes) {
  const shape = shapeOf(openRing(ring));
  shape.holes.push(...holes.map((hole) => shapeOf(openRing(hole))));
  return shape;
}

export function flatShape(ring, lift, holes = []) {
  const geometry = new THREE.ShapeGeometry(pierced(ring, holes));
  geometry.rotateX(FLAT_TURN);
  geometry.translate(0, lift, 0);
  return geometry;
}

const densified = (geometry, dense) => (dense ? densifyFlat(geometry, dense) : geometry);

function colouredShape(ring, lift, colorHex, tile = 1, dense = 0) {
  const geometry = densified(flatShape(ring, lift), dense);
  const color = new THREE.Color(colorHex);
  const position = geometry.getAttribute("position");
  const colors = new Float32Array(position.count * 3);
  const uvs = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i += 1) {
    color.toArray(colors, i * 3);
    uvs[i * 2] = position.getX(i) / tile;
    uvs[i * 2 + 1] = position.getZ(i) / tile;
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return geometry;
}

const shownRing = (ring, ground) => keptRing(openRing(ring), ground);
const slabKey = (kind) => (AREAS[kind].slab ? JSON.stringify(AREAS[kind].slab) : "");
const floorKey = (kind) => (AREAS[kind].floor ? JSON.stringify(AREAS[kind].floor) : "");

const pavedOver = (area) => Boolean(CITY.venue) && area.kind === "lot" && typeof area.gravel !== "number";

function areaMeshes(plan, look, pits, ground) {
  const groups = new Map();
  plan.areas.filter((area) => AREAS[area.kind] && usable(area) && !pavedOver(area)).forEach((area) => {
    const ring = shownRing(area.ring, ground);
    if (ring.length < MIN_RING_POINTS) return;
    const key = `${areaTexture(area.kind)}|${Boolean(AREAS[area.kind].variety)}|${slabKey(area.kind)}|${floorKey(area.kind)}`;
    if (!groups.has(key)) groups.set(key, { kind: area.kind, shapes: [] });
    groups.get(key).shapes.push(colouredShape(ring, AREAS[area.kind].lift, areaTint(area.kind), areaTile(area.kind), AREAS[area.kind].dense));
  });
  return [...groups.values()].map(({ kind, shapes }) => mergedMesh(shapes, cutPits(lawnEdged(look.flats(kind), kind, plan, look.textures), pits, "ground")));
}

function tiledPlane(side, tile) {
  const geometry = new THREE.PlaneGeometry(side, side);
  const position = geometry.getAttribute("position");
  const uv = Float32Array.from({ length: position.count * 2 }, (_, index) => (index % 2 === 0 ? position.getX(index >> 1) : -position.getY(index >> 1)) / tile);
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

function framedPlane(frame, tile) {
  const [cx, cz] = frame.centre;
  const half = frame.side / 2;
  const square = [[cx - half, cz - half], [cx + half, cz - half], [cx + half, cz + half], [cx - half, cz + half]];
  return tiledShape(keptRing(square, frame.ground), 0, tile);
}

function tiledShape(ring, lift, tile) {
  const geometry = flatShape(ring, lift);
  const position = geometry.getAttribute("position");
  const uv = Float32Array.from({ length: position.count * 2 }, (_, index) => (index % 2 === 0 ? position.getX(index >> 1) : position.getZ(index >> 1)) / tile);
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

const groundLook = (look) => (CITY.groundKind ? { material: look.slope(CITY.groundKind), tile: areaTile(CITY.groundKind) } : null);

function baseGround(frame, surface, pits, cover) {
  const flat = () => new THREE.MeshStandardMaterial({ color: CITY.groundColor, roughness: 1 });
  const plain = () => (CITY.groundVariety ? withGrassVariety(flat()) : flat());
  const material = cover?.material ?? (CITY.groundSetts ? surface : withGroundNoise(CITY.groundPaved ? withSlabJoints(tintedCopy(surface, CITY.groundColor)) : plain()));
  const tile = cover?.tile ?? surface.userData.tile;
  const framed = frame.ground !== null;
  const ground = new THREE.Mesh(framed ? framedPlane(frame, tile) : tiledPlane(frame.side, tile), cutPits(material, pits, "ground"));
  if (!framed) ground.rotation.x = FLAT_TURN;
  ground.receiveShadow = true;
  return ground;
}

const usable = (area) => openRing(area.ring).length >= MIN_RING_POINTS;

function mergedMesh(geometries, material) {
  const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
  mesh.receiveShadow = true;
  return mesh;
}

const NO_ROWS = Object.freeze({ rows: FIELDS.rowDirection, spacing: FIELDS.rowSpacing });

function fieldLookOf(ring) {
  const looks = CITY.fieldLooks;
  if (!looks) return null;
  const open = openRing(ring);
  const [cx, cz] = open.reduce(([x, z], [px, pz]) => [x + px / open.length, z + pz / open.length], [0, 0]);
  return looks.reduce((best, look) => (!best || Math.hypot(look.at[0] - cx, look.at[1] - cz) < Math.hypot(best.at[0] - cx, best.at[1] - cz) ? look : best), null);
}

export function fieldPlots(plan) {
  return plan.areas
    .filter((area) => area.kind === "farm" && usable(area))
    .map((area, index) => {
      const look = fieldLookOf(area.ring);
      return look ? { ring: area.ring, tint: look.tint, rows: look.rows, spacing: look.spacing, kind: look.kind } : { ring: area.ring, tint: FIELDS.tints[Math.floor(hash(index, 21) * FIELDS.tints.length)], ...NO_ROWS };
    });
}

function stackOf(plot, plots) {
  const [x, z] = ringCenter(plot.ring);
  const area = Math.abs(ringArea(plot.ring));
  return plots.filter((other) => other !== plot && Math.abs(ringArea(other.ring)) > area && insideRing(x, z, other.ring)).length;
}

const rowedShape = (ground) => ({ ring, tint, rows, spacing, kind }, index, plots) => {
  const lift = kind === undefined ? FIELDS.lift : FIELD_LOOK.lift + stackOf(plots[index], plots) * FIELD_LOOK.stack;
  const geometry = colouredShape(shownRing(ring, ground), lift, tint);
  const count = geometry.getAttribute("position").count;
  const row = Float32Array.from({ length: count * 3 }, (_, index) => [rows[0], rows[1], spacing][index % 3]);
  geometry.setAttribute("fieldRow", new THREE.BufferAttribute(row, 3));
  if (kind !== undefined) geometry.setAttribute("fieldKind", new THREE.BufferAttribute(new Float32Array(count).fill(FIELD_KINDS[kind] ?? FIELD_KINDS.plain), 1));
  return geometry;
};

function fieldMaterial(plots) {
  const plain = createFieldMaterial();
  const varied = CITY.groundVariety ? withGrassVariety(plain) : plain;
  return plots.some((plot) => plot.kind !== undefined) ? withFieldKinds(varied) : varied;
}

export const groundSide = (plan) => frameOf(plan).side;

function waterMeshes({ water }, waterMaterial, frame) {
  const levelOf = (pool) => (pool.sea ? RIVER.pondLift : -(pool.pond ? WATERSIDE.pondDrop : BANK.drop));
  const pools = water.pools.map((pool) => [shownRing(pool.ring, frame.ground), levelOf(pool)]).filter(([ring]) => ring.length >= MIN_RING_POINTS).map(([ring, level]) => flatShape(ring, level));
  const shown = ({ a, b }) => onGround(frame, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  const lines = (wash) => water.streams.filter((stream) => stream.wash === wash && shown(stream)).map(({ a, b }) => [a, b]);
  return [
    ...(pools.length > 0 ? [mergedMesh(pools, waterMaterial)] : []),
    ...(lines(true).length > 0 ? [ribbonMesh(lines(true), water.half * 2, RIVER.lift, waterMaterial)] : []),
    ...(lines(false).length > 0 ? [ribbonMesh(lines(false), water.half * 2, -BANK.streamDrop, waterMaterial)] : []),
  ];
}

function daisAreas(plan, dais, look) {
  const ring = daisRing(dais);
  return plan.areas.filter((area) => AREAS[area.kind] && usable(area)).map((area) => [area.kind, clipRing(openRing(area.ring), ring)]).filter(([, clipped]) => clipped.length >= MIN_RING_POINTS)
    .map(([kind, clipped]) => mergedMesh([colouredShape(clipped, AREAS[kind].lift + dais.height, areaTint(kind), areaTile(kind))], look.flats(kind)));
}

function daisTops(plan, base, tile, look) {
  const daises = CITY.daises ?? [];
  if (daises.length === 0) return [];
  const top = mergedMesh(daises.map((dais) => tiledShape(daisRing(dais), dais.height, tile)), base.material);
  return [top, ...daises.flatMap((dais) => daisAreas(plan, dais, look))];
}

export function buildGround(plan, waterMaterial, waterside, pits, surface, look, cover = null) {
  const group = new THREE.Group();
  const frame = frameOf(plan);
  const covered = cover ?? groundLook(look);
  const base = baseGround(frame, surface, pits, covered);
  group.add(base);
  daisTops(plan, base, covered?.tile ?? surface.userData.tile, look).forEach((mesh) => group.add(mesh));

  areaMeshes(plan, look, pits, frame.ground).forEach((mesh) => group.add(mesh));
  const plots = fieldPlots(plan).filter(({ ring }) => shownRing(ring, frame.ground).length >= MIN_RING_POINTS);
  if (plots.length > 0) group.add(mergedMesh(plots.map(rowedShape(frame.ground)), fieldMaterial(plots)));
  waterMeshes(waterside, waterMaterial, frame).forEach((mesh) => group.add(mesh));
  return group;
}
