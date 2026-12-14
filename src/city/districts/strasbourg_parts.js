import * as THREE from "three";
import { CITY } from "../cityConfig.js";
import { pushPanel } from "../detailBuffers.js";

const color = (hex) => new THREE.Color(hex);
const TRIANGLE_FLOATS = 9;

export const PALETTE = Object.freeze({
  timbers: Object.freeze([0x3a281d, 0x2e2119, 0x5c2b22, 0x45322a].map(color)),
  glass: color(0x1c2025),
  sandstone: color(0xb27565),
  sandstoneDark: color(0x8f5747),
  limestone: color(0xd9cdb6),
  iron: color(0x1e2124),
  roofEdge: color(0x5a2a1e),
  slate: color(0x4b4e54),
  shutters: Object.freeze([0x41623b, 0x7a2e26, 0x4f6470, 0x5b3b27, 0x6d7f5a, 0xd8d0bd].map(color)),
  flowers: Object.freeze([0xc8262c, 0xd94a6a, 0xe0663a, 0xb51f3a].map(color)),
  leaf: color(0x3c6a2e),
  planter: color(0x5f4330),
});

export const pickOf = (list, roll) => list[Math.floor(roll * list.length) % list.length];
export const storeyFloor = (storey) => storey * CITY.levelHeight;
export function budgetOf(buffers, cap) {
  const start = buffers.position.length;
  return { fits: (cost) => (buffers.position.length - start) / TRIANGLE_FLOATS + cost <= cap };
}

export function pointOf(frame, s, y, t) {
  return [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
}

const directionOf = (frame, [side, up, front]) => [frame.along[0] * side + frame.out[0] * front, up, frame.along[1] * side + frame.out[1] * front];

function newellNormal(points) {
  const sum = points.reduce(
    (acc, p, index) => {
      const q = points[(index + 1) % points.length];
      return [acc[0] + (p[1] - q[1]) * (p[2] + q[2]), acc[1] + (p[2] - q[2]) * (p[0] + q[0]), acc[2] + (p[0] - q[0]) * (p[1] + q[1])];
    },
    [0, 0, 0],
  );
  const size = Math.hypot(...sum) || 1;
  return sum.map((value) => value / size);
}

export function pushQuad(buffers, frame, corners, hint, tint) {
  const points = corners.map(([s, y, t]) => pointOf(frame, s, y, t));
  const normal = newellNormal(points);
  const toward = directionOf(frame, hint);
  const facing = normal[0] * toward[0] + normal[1] * toward[1] + normal[2] * toward[2] >= 0;
  pushPanel(buffers, points, facing ? normal : normal.map((value) => -value), tint);
}

export function pushPlate(buffers, frame, [s0, s1], [y0, y1], t, tint) {
  pushQuad(buffers, frame, [[s0, y0, t], [s1, y0, t], [s1, y1, t], [s0, y1, t]], [0, 0, 1], tint);
}

export function pushPost(buffers, frame, [s0, s1], [y0, y1], [t0, t1], tint) {
  pushPlate(buffers, frame, [s0, s1], [y0, y1], t1, tint);
  pushQuad(buffers, frame, [[s0, y0, t0], [s0, y0, t1], [s0, y1, t1], [s0, y1, t0]], [-1, 0, 0], tint);
  pushQuad(buffers, frame, [[s1, y0, t0], [s1, y0, t1], [s1, y1, t1], [s1, y1, t0]], [1, 0, 0], tint);
}

export function pushRail(buffers, frame, [s0, s1], [y0, y1], [t0, t1], tint) {
  pushPlate(buffers, frame, [s0, s1], [y0, y1], t1, tint);
  pushQuad(buffers, frame, [[s0, y0, t0], [s1, y0, t0], [s1, y0, t1], [s0, y0, t1]], [0, -1, 0], tint);
}

export function pushBrace(buffers, frame, [sa, ya], [sb, yb], { width, t }, tint) {
  const length = Math.hypot(sb - sa, yb - ya) || 1;
  const [ps, py] = [(-(yb - ya) / length) * (width / 2), ((sb - sa) / length) * (width / 2)];
  pushQuad(buffers, frame, [[sa + ps, ya + py, t], [sb + ps, yb + py, t], [sb - ps, yb - py, t], [sa - ps, ya - py, t]], [0, 0, 1], tint);
}

export function frontsOf(building, minLength) {
  return building.edges
    .map((edge, edgeIndex) => ({ edge, edgeIndex }))
    .filter(({ edge }) => edge.faces && edge.length >= minLength)
    .sort((first, second) => second.edge.length - first.edge.length);
}

export function bayList(length, { bay, most }) {
  const count = Math.max(1, Math.min(most, Math.round(length / bay)));
  return Array.from({ length: count }, (_, index) => [(length * index) / count, (length * (index + 1)) / count]);
}
