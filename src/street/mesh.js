import * as THREE from "three";

const FACE_COUNT = 6;
const VERTICES_PER_FACE = 4;

// BoxGeometry 的面順序固定為 +x、-x、+y、-y、+z、-z（three.js 文件所述）。
const faceSizes = (w, h, d) => [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];

function tileUvs(geometry, [w, h, d], tile) {
  const uv = geometry.attributes.uv;
  const sizes = faceSizes(w, h, d);
  for (let face = 0; face < FACE_COUNT; face += 1) {
    for (let vertex = 0; vertex < VERTICES_PER_FACE; vertex += 1) {
      const index = face * VERTICES_PER_FACE + vertex;
      uv.setXY(index, (uv.getX(index) * sizes[face][0]) / tile, (uv.getY(index) * sizes[face][1]) / tile);
    }
  }
}

export function box(material, size, center) {
  const geometry = new THREE.BoxGeometry(...size);
  if (material.userData.tile) tileUvs(geometry, size, material.userData.tile);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...center);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function cylinder(material, radius, height, center, segments = 16) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, segments), material);
  mesh.position.set(...center);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const UP = new THREE.Vector3(0, 1, 0);

export function tube(material, from, to, radius, segments = 8) {
  const start = new THREE.Vector3(...from);
  const axis = new THREE.Vector3(...to).sub(start);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, axis.length(), segments), material);
  mesh.position.copy(start).addScaledVector(axis, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, axis.clone().normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// mulberry32：小型可重現的亂數產生器，同一個種子每次都排出同一條街。
export function createRandom(seed) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (min, max) => min + (max - min) * next(),
    chance: (probability) => next() < probability,
    pick: (items) => items[Math.floor(next() * items.length)],
  };
}
