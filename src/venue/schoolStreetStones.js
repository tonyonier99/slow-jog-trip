import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { piece } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { shadedBy } from "./coastWeather.js";
import { hiddenBeyond } from "./schoolFine.js";
import { paintMesh } from "./schoolPaint.js";
import { STONE_PATCH } from "./schoolStreetStonesConfig.js";
import { backPoint } from "./xinyiBackConfig.js";

const NEAR = Object.freeze([-2, -1, 0, 1, 2].flatMap((a) => [-2, -1, 0, 1, 2].map((b) => Object.freeze([a, b]))).filter(([a, b]) => a !== 0 || b !== 0));

function seedAt(col, row) {
  const { cell, jitter, salt } = STONE_PATCH;
  const shift = (step) => (hash(col * 131 + row, salt + step) - 0.5) * jitter;
  return [(col + 0.5 + shift(1)) * cell, (row + 0.5 + shift(2)) * cell];
}

function nearerHalf(ring, seed, other) {
  const [nx, nz] = [other[0] - seed[0], other[1] - seed[1]];
  const limit = (other[0] ** 2 + other[1] ** 2 - seed[0] ** 2 - seed[1] ** 2) / 2;
  const side = ([x, z]) => x * nx + z * nz - limit;
  return ring.flatMap((point, index) => {
    const next = ring[(index + 1) % ring.length];
    const [a, b] = [side(point), side(next)];
    const cut = a / (a - b);
    const crossing = a * b < 0 ? [[point[0] + (next[0] - point[0]) * cut, point[1] + (next[1] - point[1]) * cut]] : [];
    return a <= 0 ? [point, ...crossing] : crossing;
  });
}

function stoneRing(col, row) {
  const { cell, joint } = STONE_PATCH;
  const seed = seedAt(col, row);
  const start = [[-2, -2], [2, -2], [2, 2], [-2, 2]].map(([a, b]) => [seed[0] + a * cell, seed[1] + b * cell]);
  const ring = NEAR.reduce((left, [a, b]) => nearerHalf(left, seed, seedAt(col + a, row + b)), start);
  const middle = ring.reduce((sum, point) => [sum[0] + point[0] / ring.length, sum[1] + point[1] / ring.length], [0, 0]);
  return ring.map(([x, z]) => {
    const reach = Math.hypot(x - middle[0], z - middle[1]) || 1;
    const keep = Math.max(0, 1 - joint / reach);
    return [middle[0] + (x - middle[0]) * keep, middle[1] + (z - middle[1]) * keep];
  });
}

function stonePiece(col, row) {
  const { x, z, lift, tones, salt, colors } = STONE_PATCH;
  const ring = stoneRing(col, row).map(([a, b]) => backPoint(x[0] + a, z[0] + b));
  const key = col * 131 + row;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(ring.flatMap(([px, pz]) => [px, lift, pz]), 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(ring.flatMap(() => [0, 1, 0]), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(ring.flat(), 2));
  geometry.setIndex(ring.slice(2).flatMap((_, index) => [0, index + 2, index + 1]));
  const tone = tones[0] + (tones[1] - tones[0]) * hash(key, salt + 7);
  return shadedBy(piece(colors[Math.floor(hash(key, salt + 9) * colors.length)], geometry), () => tone);
}

export function stonePatchMeshes(textures) {
  if (QUALITY.id === "low") return [];
  const { x, z, cell, view, palette, skin } = STONE_PATCH;
  const [cols, rows] = [Math.floor((x[1] - x[0]) / cell), Math.floor((z[1] - z[0]) / cell)];
  const stones = Array.from({ length: cols * rows }, (_, index) => stonePiece(index % cols, Math.floor(index / cols)));
  const mesh = paintMesh(stones, textures, { palette, ...skin, shadow: false });
  return [hiddenBeyond(mesh, view)];
}
