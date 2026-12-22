import * as THREE from "three";
import { box, piece, plate } from "../city/landmarkParts.js";

// 規則見 docs/技術規範.md 第 9 節第 164 條「第三輪」（摩斯門兩側臨街面共用的零件：任意四邊形、弧面牆、欄杆、碎石拼花）。
const FLAT = -Math.PI / 2;
const CORNERS = Object.freeze([0, 1, 2, 0, 2, 3]);

export const slab = (look, [x0, x1], [y0, y1], [z0, z1]) => box(look, [Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)], [(x0 + x1) / 2, y0, (z0 + z1) / 2]);
export const slabs = (list) => list.map(({ look, x, y, z }) => slab(look, x, y, z));

const minus = (a, b) => a.map((value, axis) => value - b[axis]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a.reduce((sum, value, axis) => sum + value * b[axis], 0);
const unit = (a) => a.map((value) => value / Math.hypot(...a));

function facing(points, toward) {
  const normal = unit(cross(minus(points[1], points[0]), minus(points[2], points[0])));
  return dot(normal, toward) >= 0 ? { points, normal } : { points: [points[0], points[3], points[2], points[1]], normal: normal.map((value) => -value) };
}

function planar([x, y, z], [nx, ny, nz]) {
  const [ax, ay, az] = [Math.abs(nx), Math.abs(ny), Math.abs(nz)];
  if (ay >= ax && ay >= az) return [x, z];
  return ax >= az ? [z, y] : [x, y];
}

export function quadMesh(look, quads) {
  const faces = quads.map(({ points, toward }) => facing(points, toward));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(faces.flatMap(({ points }) => points.flat()), 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(faces.flatMap(({ points, normal }) => points.flatMap(() => normal)), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(faces.flatMap(({ points, normal }) => points.flatMap((point) => planar(point, normal))), 2));
  geometry.setIndex(faces.flatMap((_, index) => CORNERS.map((corner) => index * 4 + corner)));
  return piece(look, geometry);
}

const sidesOf = (ring) => ring.map((point, index) => [point, ring[(index + 1) % ring.length]]);

const centreOf = (ring) => ring.reduce(([x, z], [px, pz]) => [x + px / ring.length, z + pz / ring.length], [0, 0]);

export function prism(look, ring, [y0, y1]) {
  const [cx, cz] = centreOf(ring);
  const wall = sidesOf(ring).map(([a, b]) => ({ points: [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], toward: [(a[0] + b[0]) / 2 - cx, 0, (a[1] + b[1]) / 2 - cz] }));
  const lid = (y, up) => ring.slice(1, -1).map((point, index) => ({ points: [ring[0], point, ring[index + 2], ring[index + 2]].map(([x, z]) => [x, y, z]), toward: [0, up, 0] }));
  return quadMesh(look, [...wall, ...lid(y1, 1), ...lid(y0, -1)]);
}

export function slopeWall(look, [x0, x1], [z0, z1], [h0, h1]) {
  const side = (x, sign) => ({ points: [[x, 0, z0], [x, 0, z1], [x, h1, z1], [x, h0, z0]], toward: [sign, 0, 0] });
  const top = { points: [[x0, h0, z0], [x1, h0, z0], [x1, h1, z1], [x0, h1, z1]], toward: [0, 1, 0] };
  const end = { points: [[x0, 0, z1], [x1, 0, z1], [x1, h1, z1], [x0, h1, z1]], toward: [0, 0, 1] };
  return quadMesh(look, [side(x0, -1), side(x1, 1), top, end]);
}

export function railing(look, { x: [x0, x1], z, y, height, every, bar }) {
  const count = Math.max(1, Math.round(Math.abs(x1 - x0) / every));
  const spots = Array.from({ length: count + 1 }, (_, index) => x0 + ((x1 - x0) * index) / count);
  return [slab(look, [x0, x1], [y + height - bar, y + height], [z - bar, z + bar]), ...spots.map((x) => slab(look, [x - bar / 2, x + bar / 2], [y, y + height], [z - bar / 2, z + bar / 2]))];
}

export function mullions(look, { x: [x0, x1], y: [y0, y1], z, cols, rows = [], bar }) {
  const uprights = Array.from({ length: cols + 1 }, (_, index) => x0 + ((x1 - x0) * index) / cols).map((x) => slab(look, [x - bar / 2, x + bar / 2], [y0, y1], [z, z + bar]));
  const rails = [0, ...rows, 1].map((share) => y0 + (y1 - y0) * share).map((y) => slab(look, [x0, x1], [y - bar / 2, y + bar / 2], [z, z + bar]));
  return [...uprights, ...rails];
}

const chance = (col, row, { hash: [a, b, spread], seed }) => {
  const value = Math.sin(col * a + row * b + seed) * spread;
  return value - Math.floor(value);
};

function chipLook(roll, { shares }, looks) {
  const index = shares.findIndex((_, at) => roll < shares.slice(0, at + 1).reduce((sum, share) => sum + share, 0));
  return index < 0 ? null : looks[index];
}

// 見 docs/技術規範.md 第 9 節第 164 條「第三輪」的「鋪面」。
export function chips({ x: [x0, x1], z: [z0, z1], y }, spec, looks) {
  const [wide, deep] = spec.size;
  const [cols, rows] = [Math.floor((x1 - x0) / wide), Math.floor((z1 - z0) / deep)];
  const cells = Array.from({ length: cols * rows }, (_, index) => [index % cols, Math.floor(index / cols)]);
  const placed = cells.map(([col, row]) => ({ look: chipLook(chance(col, row, spec), spec, looks), x: x0 + wide * (col + (row % 2 === 0 ? 0 : 0.5)), z: z0 + deep * row })).filter(({ look }) => look);
  return looks.flatMap((look) => {
    const own = placed.filter((item) => item.look === look);
    if (own.length === 0) return [];
    const quad = ({ x, z }) => {
      const [a, b, c, d] = [x + spec.gap, Math.min(x + wide, x1), z + spec.gap, z + deep];
      return { points: [[a, y, c], [b, y, c], [b, y, d], [a, y, d]], toward: [0, 1, 0] };
    };
    return [quadMesh(look, own.map(quad))];
  });
}

export const diamond = (look, size, [x, y, z]) => quadMesh(look, [{ points: [[x - size, y, z], [x, y - size, z], [x + size, y, z], [x, y + size, z]], toward: [0, 0, 1] }]);
export const mat = (look, [w, d], [x, y, z]) => plate(look, [w, d], [x, y, z], 0, FLAT);
