import * as THREE from "three";
import { beam, box, metricGrid, piece } from "../city/landmarkParts.js";
import { GYM_LOOKS } from "./gymHallConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 192 條「體育館」：外牆共用零件，座標一律世界座標；沿牆的線走向的右手邊是外側。
export const range = (count) => Array.from({ length: Math.max(0, count) }, (_, index) => index);
export const lerp = (a, b, share) => a + (b - a) * share;
const look = (name) => GYM_LOOKS[name] ?? name;

export const cuts = ([from, to], every) => {
  const count = Math.max(1, Math.round(Math.abs(to - from) / every));
  return range(count + 1).map((index) => lerp(from, to, index / count));
};

const normalAt = (path, index) => {
  const [a, b] = [path[Math.max(0, index - 1)], path[Math.min(path.length - 1, index + 1)]];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
};

export const offset = (path, by) => path.map(([x, z], index) => {
  const [nx, nz] = normalAt(path, index);
  return [x + nx * by, z + nz * by];
});

const lift = (path, y) => path.map(([x, z]) => [x, y, z]);

export function ribbon(name, path, [low, high]) {
  const [nx, nz] = normalAt(path, Math.floor(path.length / 2));
  return metricGrid(look(name), [lift(path, low), lift(path, high)], [nx, 0, nz]);
}

export const shelf = (name, path, deep, y, up) => metricGrid(look(name), [lift(path, y), lift(offset(path, -deep), y)], [0, up, 0]);

export const band = (name, path, y, deep) => [ribbon(name, path, y), shelf(name, path, deep, y[1], 1), shelf(name, path, deep, y[0], -1)];

export const slab = (name, [x0, x1], [y0, y1], [z0, z1]) => box(look(name), [Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)], [(x0 + x1) / 2, y0, (z0 + z1) / 2]);

export const bar = (name, from, to, size) => beam(look(name), from, to, size);

export function stripes(name, path, y, { every, width, proud = 0.04 }) {
  return path.slice(1).flatMap((to, index) => {
    const from = path[index];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [dx, dz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
    const at = (s) => [from[0] + dx * s - dz * proud, from[1] + dz * s + dx * proud];
    return cuts([width / 2, length - width / 2], every).map((s) => ribbon(name, [at(s - width / 2), at(s + width / 2)], y));
  });
}

export const lines = (name, path, heights, width, proud = 0.05) => heights.map((y) => ribbon(name, offset(path, proud), [y - width / 2, y + width / 2]));

export function rail(path, [low, high], cap = 0.07) {
  return [ribbon("net", path, [low, high]), ...path.slice(1).map((to, index) => bar("steel", [path[index][0], high, path[index][1]], [to[0], high, to[1]], [cap, cap]))];
}

export function fan(name, centre, path, y, up) {
  const position = [centre[0], y, centre[1], ...path.flatMap(([x, z]) => [x, y, z])];
  const order = path.slice(1).flatMap((_, index) => (up > 0 ? [0, index + 1, index + 2] : [0, index + 2, index + 1]));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(position.map((_, index) => (index % 3 === 1 ? up : 0)), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute([centre, ...path].flat(), 2));
  geometry.setIndex(order);
  return piece(look(name), geometry);
}
