import * as THREE from "three";
import { spotsOf } from "./instances.js";
import { INSTANCES } from "./cityConfig.js";
import { PLANT_VIEW } from "./treeConfig.js";
import { setSpan } from "../drawSpan.js";
import { groundAt } from "./groundHeight.js";
import { stepPlantSwap } from "./plantSwap.js";

// 規則見 docs/技術規範.md 第 9 節第 70 條。
const MATRIX_SIZE = 16;
const COLOR_SIZE = 3;
const live = new Set();
export const NONE = Object.freeze([]);
export const enlistPlants = (group) => live.add(group);

export function sharedGeometry(geometry) {
  const copy = new THREE.BufferGeometry();
  Object.entries(geometry.attributes).forEach(([name, attribute]) => copy.setAttribute(name, attribute));
  if (geometry.index) copy.setIndex(geometry.index);
  return copy;
}

export function plantMesh({ geometry, material, tinted }, capacity, spots, shadow) {
  const mesh = new THREE.InstancedMesh(shadow ? sharedGeometry(geometry) : geometry, material, capacity);
  if (tinted && spots.tinted) mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * COLOR_SIZE).fill(1), COLOR_SIZE);
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  mesh.count = 0;
  mesh.visible = false;
  if (shadow) {
    mesh.onBeforeRender = () => setSpan(mesh.geometry, 0, 0);
    mesh.onBeforeShadow = () => mesh.geometry.setDrawRange(0, Infinity);
  }
  return mesh;
}

function copyRows(target, source, rows, width) {
  rows.forEach((row, slot) => {
    for (let offset = 0; offset < width; offset += 1) target[slot * width + offset] = source[row * width + offset];
  });
}

export function fillPlants(mesh, rows, spots) {
  copyRows(mesh.instanceMatrix.array, spots.matrices, rows, MATRIX_SIZE);
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) {
    copyRows(mesh.instanceColor.array, spots.colors, rows, COLOR_SIZE);
    mesh.instanceColor.needsUpdate = true;
  }
  mesh.count = rows.length;
  mesh.visible = rows.length > 0;
  if (mesh.visible) mesh.computeBoundingSphere();
}

export function marksOf(placements, manifest) {
  const { size, bottom } = manifest.impostor;
  return placements.map(({ x, y = 0, z, scale = 1 }) => {
    const ground = y + groundAt(x, z);
    return { x, z, y: ground + (bottom + size / 2) * scale, radius: size * scale * PLANT_VIEW.radiusShare };
  });
}

export const sameRows = (a, b) => a.length === b.length && a.every((row, slot) => row === b[slot]);

function refill(meshes, pass, rows, last, spots) {
  if (!sameRows(rows, last)) meshes.forEach((pair) => fillPlants(pair[pass], rows, spots));
}

export function placeViewedPlants(parts, placements, manifest, range, { tight = false } = {}) {
  const group = new THREE.Group();
  if (placements.length === 0) return group;
  const spots = spotsOf(placements);
  const marks = marksOf(placements, manifest);
  const meshes = parts.map((piece) => ({ view: plantMesh(piece, placements.length, spots, false), shade: plantMesh(piece, placements.length, spots, true) }));
  meshes.forEach(({ view, shade }) => group.add(view, shade));
  const reach = range + INSTANCES.refreshStep;
  const state = { nearby: NONE, view: NONE, shade: NONE };
  group.userData.rebuild = (center) => {
    state.nearby = placements.flatMap(({ x, z }, index) => (Math.hypot(x - center.x, z - center.z) <= reach ? [index] : []));
  };
  group.userData.viewed = (sight) => {
    const view = state.nearby.filter((index) => sight.seen(marks[index]) && (!tight || sight.within(marks[index], range)));
    refill(meshes, "view", view, state.view, spots);
    refill(meshes, "shade", state.nearby, state.shade, spots);
    state.view = view;
    state.shade = state.nearby;
  };
  live.add(group);
  return group;
}

function plantSight(camera) {
  const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const sphere = new THREE.Sphere();
  const eye = camera.position;
  return {
    seen: ({ x, y, z, radius }) => frustum.intersectsSphere(sphere.set(sphere.center.set(x, y, z), radius + PLANT_VIEW.margin)),
    within: (mark, range) => Math.hypot(mark.x - eye.x, mark.z - eye.z) <= range + PLANT_VIEW.margin,
  };
}

const inScene = (node) => {
  let at = node;
  while (at.parent) at = at.parent;
  return at.isScene === true;
};

export function viewPlants(camera) {
  camera.updateMatrixWorld();
  stepPlantSwap(camera.position);
  const sight = plantSight(camera);
  live.forEach((group) => {
    if (inScene(group)) {
      group.userData.attached = true;
      group.userData.viewed(sight);
    } else if (group.userData.attached) live.delete(group);
  });
}
