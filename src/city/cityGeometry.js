import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { AREAS, CITY, FIELDS, RIVER } from "./cityConfig.js";
import { createFieldMaterial } from "./fields.js";
import { areaTexture, areaTile, areaTint } from "./areaMaterial.js";
import { withGroundNoise } from "./groundNoise.js";
import { withSlabJoints } from "./groundWear.js";
import { hash } from "./planMath.js";
import { ribbonMesh } from "./ribbon.js";
import { openRing } from "./planMath.js";
import { tintedCopy } from "./paving.js";
import { cutPits } from "./pitMask.js";
import { BANK, WATERSIDE } from "./watersideConfig.js";

const FLAT_TURN = -Math.PI / 2;
const MIN_RING_POINTS = 3;

const shapeOf = (ring) => new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));

export function flatShape(ring, lift) {
  const geometry = new THREE.ShapeGeometry(shapeOf(openRing(ring)));
  geometry.rotateX(FLAT_TURN);
  geometry.translate(0, lift, 0);
  return geometry;
}

function colouredShape(ring, lift, colorHex, tile = 1) {
  const geometry = flatShape(ring, lift);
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

function areaMeshes(plan, look, pits) {
  const groups = new Map();
  plan.areas.filter((area) => AREAS[area.kind] && usable(area)).forEach((area) => {
    const key = areaTexture(area.kind);
    if (!groups.has(key)) groups.set(key, { kind: area.kind, shapes: [] });
    groups.get(key).shapes.push(colouredShape(area.ring, AREAS[area.kind].lift, areaTint(area.kind), areaTile(area.kind)));
  });
  return [...groups.values()].map(({ kind, shapes }) => mergedMesh(shapes, cutPits(look.flats(kind), pits, "ground")));
}

function tiledPlane(side, tile) {
  const geometry = new THREE.PlaneGeometry(side, side);
  const position = geometry.getAttribute("position");
  const uv = Float32Array.from({ length: position.count * 2 }, (_, index) => (index % 2 === 0 ? position.getX(index >> 1) : -position.getY(index >> 1)) / tile);
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

function baseGround(side, surface, pits) {
  const plain = () => new THREE.MeshStandardMaterial({ color: CITY.groundColor, roughness: 1 });
  const material = CITY.groundSetts ? surface : withGroundNoise(CITY.groundPaved ? withSlabJoints(tintedCopy(surface, CITY.groundColor)) : plain());
  const ground = new THREE.Mesh(tiledPlane(side, surface.userData.tile), cutPits(material, pits, "ground"));
  ground.rotation.x = FLAT_TURN;
  ground.receiveShadow = true;
  return ground;
}

const usable = (area) => openRing(area.ring).length >= MIN_RING_POINTS;

function mergedMesh(geometries, material) {
  const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
  mesh.receiveShadow = true;
  return mesh;
}

export function fieldPlots(plan) {
  return plan.areas
    .filter((area) => area.kind === "farm" && usable(area))
    .map((area, index) => ({ ring: area.ring, tint: FIELDS.tints[Math.floor(hash(index, 21) * FIELDS.tints.length)] }));
}

export const groundSide = (plan) => plan.size + CITY.groundMargin * 2;

function waterMeshes({ water }, waterMaterial) {
  const levelOf = (pool) => (pool.sea ? RIVER.pondLift : -(pool.pond ? WATERSIDE.pondDrop : BANK.drop));
  const pools = water.pools.map((pool) => flatShape(pool.ring, levelOf(pool)));
  const lines = (wash) => water.streams.filter((stream) => stream.wash === wash).map(({ a, b }) => [a, b]);
  return [
    ...(pools.length > 0 ? [mergedMesh(pools, waterMaterial)] : []),
    ...(lines(true).length > 0 ? [ribbonMesh(lines(true), water.half * 2, RIVER.lift, waterMaterial)] : []),
    ...(lines(false).length > 0 ? [ribbonMesh(lines(false), water.half * 2, -BANK.streamDrop, waterMaterial)] : []),
  ];
}

export function buildGround(plan, waterMaterial, waterside, pits, surface, look) {
  const group = new THREE.Group();
  group.add(baseGround(groundSide(plan), surface, pits));

  areaMeshes(plan, look, pits).forEach((mesh) => group.add(mesh));
  const fields = fieldPlots(plan).map(({ ring, tint }) => colouredShape(ring, FIELDS.lift, tint));
  if (fields.length > 0) group.add(mergedMesh(fields, createFieldMaterial()));
  waterMeshes(waterside, waterMaterial).forEach((mesh) => group.add(mesh));
  return group;
}
