import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { hash } from "../city/planMath.js";
import { GRIME } from "./standDressConfig.js";
import { grimeSpots } from "./standGrimeSpots.js";
import { GRIME_BREAK } from "./fieldWearConfig.js";
import { brokenGrime } from "./grimeBreak.js";

const lerp = ([low, high], share) => low + (high - low) * share;

function columnRows(mode, height, seed) {
  const alpha = lerp(mode === "splash" ? GRIME.splash.alpha : GRIME.streak.alpha, hash(seed, GRIME.salt));
  if (mode === "splash") return [[0, alpha], [height * lerp(GRIME.splash.mid, hash(seed, GRIME.salt + 1)), alpha * 0.5], [height, 0]];
  const reach = height * lerp(GRIME.streak.reach, hash(seed, GRIME.salt + 2));
  return [[height, alpha], [height - reach * 0.5, alpha * GRIME.streak.midShare], [height - reach, 0], [0, 0]];
}

function spotGeometry({ from, along, normal, length, height, mode }, seed) {
  const columns = Math.max(1, Math.ceil(length / GRIME.column));
  const lift = normal.map((value) => value * GRIME.proud);
  const edges = Array.from({ length: columns + 1 }, (_, index) => ({ at: (length * index) / columns, rows: columnRows(mode, height, seed + index) }));
  const position = edges.flatMap(({ at, rows }) => rows.flatMap(([y]) => [0, 1, 2].map((axis) => from[axis] + along[axis] * at + lift[axis] + (axis === 1 ? y : 0))));
  const tint = mode === "splash" ? GRIME_BREAK.moss : [1, 1, 1];
  const color = edges.flatMap(({ rows }) => rows.flatMap(([, alpha]) => [...tint, alpha]));
  const count = edges[0].rows.length;
  const index = Array.from({ length: columns }, (_, column) =>
    Array.from({ length: count - 1 }, (_, row) => {
      const [a, b] = [column * count + row, (column + 1) * count + row];
      return [a, b, a + 1, b, b + 1, a + 1];
    }).flat(),
  ).flat();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 4));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(edges.flatMap(({ rows }) => rows.flatMap(() => normal)), 3));
  geometry.setIndex(index);
  return geometry;
}

function standGrime(stand, standIndex) {
  const spots = grimeSpots(stand);
  if (spots.length === 0) return [];
  return spots.map((spot, index) => spotGeometry(spot, (standIndex * spots.length + index) * 97).rotateY(stand.yaw).translate(stand.x, 0, stand.z));
}

export function createStandGrime(stands) {
  const parts = stands.flatMap(standGrime);
  const material = new THREE.MeshStandardMaterial({
    color: GRIME.color,
    roughness: 1,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const mesh = new THREE.Mesh(parts.length ? mergeGeometries(parts) : new THREE.BufferGeometry(), brokenGrime(material));
  mesh.receiveShadow = true;
  return mesh;
}
