import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { box, metricGrid, piece } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { COAST_WEATHER as W } from "./coastWeatherConfig.js";

const LOW = QUALITY.id === "low";
const fade = (value) => value * value * (3 - 2 * value);
const mix = (a, b, share) => a + (b - a) * share;
const clamp = (value) => Math.min(1, Math.max(0, value));

function noise1(x, salt) {
  const cell = Math.floor(x);
  return mix(hash(cell, salt), hash(cell + 1, salt), fade(x - cell));
}

function noise2(x, y, salt) {
  const row = Math.floor(y);
  return mix(noise1(x, salt + row * 17), noise1(x, salt + (row + 1) * 17), fade(y - row));
}

export function weatherAt(x, y, { top, sills = [] }) {
  const { blotch, streak, sill, foot, salt } = W;
  const patch = (noise2(x * blotch.scale, y * blotch.scale, salt) - 0.5) * blotch.amount * 2;
  const run = (from, spec, seed) => {
    const strength = clamp((noise1(x * spec.every, salt + seed) - spec.from) / (1 - spec.from));
    const reach = spec.reach * (0.45 + noise1(x * spec.every * 0.7, salt + seed + 5));
    return from >= y ? strength * clamp(1 - (from - y) / reach) * spec.amount : 0;
  };
  const drips = sills.reduce((sum, level, index) => Math.max(sum, run(level, sill, 31 + index)), run(top, streak, 11));
  const damp = foot.amount * clamp(1 - y / (foot.reach * (0.6 + noise1(x * 0.9, salt + 71))));
  return clamp(1 + patch - drips - damp + W.lift);
}

const cuts = ([from, to], step) => {
  const count = Math.max(1, Math.ceil((to - from) / step));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
};

export function shadedBy(item, toneAt) {
  const geometry = item.geometry.clone();
  const position = geometry.getAttribute("position");
  geometry.setAttribute("shade", new THREE.Float32BufferAttribute(Array.from({ length: position.count }, (_, index) => toneAt(position.getX(index), position.getY(index), position.getZ(index))), 1));
  return piece(item.material, geometry);
}

const size = ([a, b]) => b - a;
const solid = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [(x[0] + x[1]) / 2, y[0], (z[0] + z[1]) / 2]);

export function wornBlock(material, x, y, [front, back], look) {
  if (LOW) return [solid(material, x, y, [front, back])];
  const face = metricGrid(material, cuts(y, W.cell[1]).map((v) => cuts(x, W.cell[0]).map((u) => [u, v, front])), [0, 0, -1]);
  return [shadedBy(face, (u, v) => weatherAt(u, v, look)), shadedBy(solid(material, x, y, [front + W.gap, back]), (u, v) => weatherAt(u, v, look))];
}

export function slabs(material, x, y, z, { tile: [w, h], gap, tones, back, salt }) {
  if (LOW) return [solid(material, x, y, [z - 0.02, z + 0.02])];
  const [cols, rows] = [Math.max(1, Math.round(size(x) / w)), Math.max(1, Math.round(size(y) / h))];
  const [dx, dy] = [size(x) / cols, size(y) / rows];
  const cells = Array.from({ length: cols * rows }, (_, index) => {
    const [col, row] = [index % cols, Math.floor(index / cols)];
    const [u, v] = [x[0] + col * dx, y[0] + row * dy];
    const tone = mix(tones[0], tones[1], hash(col * 7 + row * 31, salt));
    const face = metricGrid(material, [[[u + gap, v + gap, z], [u + dx - gap, v + gap, z]], [[u + gap, v + dy - gap, z], [u + dx - gap, v + dy - gap, z]]], [0, 0, -1]);
    return shadedBy(face, (px, py) => tone * weatherAt(px, py, { top: y[1] }));
  });
  return [solid(back, x, y, [z + 0.012, z + 0.05]), ...cells];
}
