import * as THREE from "three";
import { spotsOf } from "./instances.js";
import { INSTANCES } from "./cityConfig.js";
import { PLANT_VIEW } from "./treeConfig.js";
import { setSpan } from "../drawSpan.js";
import { groundAt } from "./groundHeight.js";

// 規則見 docs/技術規範.md 第 9 節第 70 條。
const MATRIX_SIZE = 16;
const COLOR_SIZE = 3;
const live = new Set();
const NONE = Object.freeze([]);

function sharedGeometry(geometry) {
  const copy = new THREE.BufferGeometry();
  Object.entries(geometry.attributes).forEach(([name, attribute]) => copy.setAttribute(name, attribute));
  if (geometry.index) copy.setIndex(geometry.index);
  return copy;
}

function plantMesh({ geometry, material, tinted }, capacity, spots, shadow) {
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

function fill(mesh, rows, spots) {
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

function marksOf(placements, manifest) {
  const { size, bottom } = manifest.impostor;
  return placements.map(({ x, y = 0, z, scale = 1 }) => {
    const ground = y + groundAt(x, z);
    return { x, z, ground, y: ground + (bottom + size / 2) * scale, radius: size * scale * PLANT_VIEW.radiusShare, height: manifest.height * scale };
  });
}

const sameRows = (a, b) => a.length === b.length && a.every((row, slot) => row === b[slot]);

function refill(meshes, pass, rows, last, spots) {
  if (!sameRows(rows, last)) meshes.forEach((pair) => fill(pair[pass], rows, spots));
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
    const shade = state.nearby.filter((index) => sight.shadowSeen(marks[index]));
    refill(meshes, "view", view, state.view, spots);
    refill(meshes, "shade", shade, state.shade, spots);
    state.view = view;
    state.shade = shade;
  };
  live.add(group);
  return group;
}

function plantSight(camera, sunOffset) {
  const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const sphere = new THREE.Sphere();
  const seen = (x, y, z, radius) => frustum.intersectsSphere(sphere.set(sphere.center.set(x, y, z), radius));
  const [sx, sy, sz] = sunOffset ?? [0, 1, 0];
  const eye = camera.position;
  return {
    seen: (mark) => seen(mark.x, mark.y, mark.z, mark.radius + PLANT_VIEW.margin),
    within: (mark, range) => Math.hypot(mark.x - eye.x, mark.z - eye.z) <= range + PLANT_VIEW.margin,
    shadowSeen(mark) {
      if (!sunOffset || sy <= 0) return true;
      const stretch = mark.height / sy;
      const pieces = Math.max(1, Math.ceil((Math.hypot(sx, sz) * stretch) / (2 * mark.radius)));
      const radius = mark.radius + (Math.hypot(sx, sz) * stretch) / pieces / 2 + PLANT_VIEW.margin;
      for (let slot = 0; slot < pieces; slot += 1) {
        const share = (slot + 0.5) / pieces;
        if (seen(mark.x - sx * stretch * share, mark.ground + (mark.y - mark.ground) * (1 - share), mark.z - sz * stretch * share, radius)) return true;
      }
      return false;
    },
  };
}

const inScene = (node) => {
  let at = node;
  while (at.parent) at = at.parent;
  return at.isScene === true;
};

export function viewPlants(camera, sunOffset) {
  camera.updateMatrixWorld();
  const sight = plantSight(camera, sunOffset);
  live.forEach((group) => {
    if (inScene(group)) {
      group.userData.attached = true;
      group.userData.viewed(sight);
    } else if (group.userData.attached) live.delete(group);
  });
}
