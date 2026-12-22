import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { SKY } from "../street/streetConfig.js";
import { CITY, INSTANCES } from "./cityConfig.js";
import { QUALITY } from "../quality.js";

const UP = new THREE.Vector3(0, 1, 0);
// 擺放可帶 pitch／roll（順著坡傾斜），見 docs/技術規範.md 第 9 節第 96 條。
const TILT = new THREE.Euler(0, 0, 0, "YZX");
const WHITE = 0xffffff;
const MATRIX_SIZE = 16;
const COLOR_SIZE = 3;
const FULL_TURN = Math.PI * 2;
const NEAR_ZONE = 0;
const OUT_OF_REACH = -1;
const LAYER = "instanceLayer";
// 見 docs/技術規範.md 第 9 節第 134 條（CITY.instanceSectors、CITY.propFarRange）；instanceSectors 也可以依畫質分開給（第 153 條）。
const OWN_SECTORS = CITY.instanceSectors;
const SECTORS = (typeof OWN_SECTORS === "object" ? OWN_SECTORS?.[QUALITY.id] : OWN_SECTORS) ?? INSTANCES.sectors;
export const PROP_FAR_RANGE = CITY.propFarRange ?? INSTANCES.farRange;

function painted(geometry, color) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  const count = flat.getAttribute("position").count;
  const colors = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) color.toArray(colors, index * 3);
  flat.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return flat;
}

const lookOf = ({ material, tinted }) =>
  [tinted, material.flatShading, material.polygonOffset, material.emissive.getHex(), material.transparent, material.side, material.type, material.roughness, material.metalness, material.emissiveIntensity, material.opacity, material.map?.uuid, material.customProgramCacheKey()].join("|");

function mergedParts(parts) {
  const groups = new Map();
  parts.forEach((piece) => {
    const key = lookOf(piece);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(piece);
  });
  return [...groups.values()].map((pieces) => {
    const material = pieces[0].material.clone();
    material.vertexColors = true;
    material.onBeforeCompile = pieces[0].material.onBeforeCompile;
    material.customProgramCacheKey = pieces[0].material.customProgramCacheKey;
    material.color.setHex(WHITE);
    return { geometry: mergeGeometries(pieces.map((piece) => painted(piece.geometry, piece.material.color))), material, tinted: pieces[0].tinted };
  });
}

export function spotsOf(placements) {
  const matrices = new Float32Array(placements.length * MATRIX_SIZE);
  const colors = new Float32Array(placements.length * COLOR_SIZE).fill(1);
  const base = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  const size = new THREE.Vector3();
  const at = new THREE.Vector3();
  const color = new THREE.Color();
  placements.forEach(({ x, y = 0, z, yaw = 0, scale = 1, squash = 1, tint, pitch, roll }, index) => {
    if (pitch !== undefined || roll !== undefined) turn.setFromEuler(TILT.set(roll ?? 0, yaw, pitch ?? 0));
    else turn.setFromAxisAngle(UP, yaw);
    base.compose(at.set(x, y, z), turn, size.set(scale * squash, scale, scale * squash)).toArray(matrices, index * MATRIX_SIZE);
    if (tint !== undefined) color.setHex(tint).toArray(colors, index * COLOR_SIZE);
  });
  const layers = Float32Array.from(placements, ({ layer = 0 }) => layer);
  return { matrices, colors, layers, tinted: placements.some(({ tint }) => tint !== undefined) };
}

function zoneOf(dx, dz, reach) {
  const distance = Math.hypot(dx, dz);
  if (distance > reach.far || distance < reach.inner) return OUT_OF_REACH;
  if (distance <= reach.near) return NEAR_ZONE;
  return 1 + (Math.floor(((Math.atan2(dz, dx) + Math.PI) / FULL_TURN) * SECTORS) % SECTORS);
}

function sortIntoZones(placements, center, reach) {
  const zones = Array.from({ length: SECTORS + 1 }, () => []);
  placements.forEach(({ x, z }, index) => {
    const zone = zoneOf(x - center.x, z - center.z, reach);
    if (zone !== OUT_OF_REACH) zones[zone].push(index);
  });
  return zones;
}

function layeredGeometry(geometry, capacity) {
  const copy = geometry.clone();
  copy.setAttribute(LAYER, new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1));
  return copy;
}

function zoneMesh({ geometry, material, tinted, layered }, capacity, castShadow, spots) {
  const mesh = new THREE.InstancedMesh(layered ? layeredGeometry(geometry, capacity) : geometry, material, capacity);
  if (tinted && spots.tinted) mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * COLOR_SIZE).fill(1), COLOR_SIZE);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  mesh.count = 0;
  mesh.visible = false;
  return mesh;
}

function copyRows(target, source, rows, width) {
  rows.forEach((row, slot) => {
    for (let offset = 0; offset < width; offset += 1) target[slot * width + offset] = source[row * width + offset];
  });
}

function fill(mesh, rows, spots) {
  copyRows(mesh.instanceMatrix.array, spots.matrices, rows, MATRIX_SIZE);
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) {
    copyRows(mesh.instanceColor.array, spots.colors, rows, COLOR_SIZE);
    mesh.instanceColor.needsUpdate = true;
  }
  const layer = mesh.geometry.getAttribute(LAYER);
  if (layer) {
    copyRows(layer.array, spots.layers, rows, 1);
    layer.needsUpdate = true;
  }
  mesh.count = rows.length;
  mesh.visible = rows.length > 0;
  if (mesh.visible) mesh.computeBoundingSphere();
}

function roomy(group, slot, needed, spots) {
  const capacity = slot.mesh.instanceMatrix.count;
  if (needed <= capacity) return slot;
  const mesh = zoneMesh(slot.piece, Math.max(needed, capacity * INSTANCES.growth), slot.mesh.castShadow, spots);
  group.remove(slot.mesh);
  if (slot.mesh.geometry !== slot.piece.geometry) slot.mesh.geometry.dispose();
  slot.mesh.dispose();
  group.add(mesh);
  return { ...slot, mesh };
}

export function placeInstances(parts, placements, { castShadow = false, range = PROP_FAR_RANGE, from = 0, shadowReach = SKY.shadowRange } = {}) {
  const group = new THREE.Group();
  if (placements.length === 0) return group;
  const merged = [...mergedParts(parts.filter((piece) => !piece.loaded)), ...parts.filter((piece) => piece.loaded)];
  const spots = spotsOf(placements);
  const casts = castShadow && SKY.shadows;
  const reach = { near: casts ? shadowReach + INSTANCES.refreshStep : 0, far: range + INSTANCES.refreshStep, inner: Math.max(0, from - INSTANCES.refreshStep) };
  let slots = merged.flatMap((piece) =>
    Array.from({ length: SECTORS + 1 }, (_, zone) => ({ piece, zone, mesh: zoneMesh(piece, INSTANCES.startCapacity, casts && zone === NEAR_ZONE, spots) })),
  );
  slots.forEach((slot) => group.add(slot.mesh));
  group.userData.source = Object.freeze({ parts: merged, placements, from });
  group.userData.rebuild = (center) => {
    const zones = sortIntoZones(placements, center, reach);
    slots = slots.map((slot) => roomy(group, slot, zones[slot.zone].length, spots));
    slots.forEach((slot) => fill(slot.mesh, zones[slot.zone], spots));
  };
  return group;
}

export function ringRefresher(root) {
  const rebuilds = [];
  root.traverse((node) => { if (node.userData.rebuild) rebuilds.push(node.userData.rebuild); });
  let center = null;
  return (player) => {
    if (center && Math.hypot(player.x - center.x, player.z - center.z) < INSTANCES.refreshStep) return false;
    center = { x: player.x, z: player.z };
    rebuilds.forEach((rebuild) => rebuild(center));
    return true;
  };
}

export function part(geometry, material, [x, y, z], tinted = false) {
  return { geometry: geometry.clone().translate(x, y, z), material, tinted };
}
