// 規則見 docs/技術規範.md 第 9 節第 186 條：資電館零件共用的小工具（館內座標 → 世界座標、四個朝向的立面座標）。
import { EECS } from "./eecsHallConfig.js";

const [PX, PZ] = EECS.pivot;
const [COS, SIN] = [Math.cos(EECS.tilt), Math.sin(EECS.tilt)];

export const worldOf = ([x, z]) => Object.freeze([PX + (x - PX) * COS + (z - PZ) * SIN, PZ - (x - PX) * SIN + (z - PZ) * COS]);
export const worldRing = (points) => Object.freeze(points.map(worldOf));

const NEAR = worldOf(EECS.anchor);
const span = (a, b) => Object.freeze([Math.min(a, b), Math.max(a, b)]);
const spec = (extra) => Object.freeze({ near: NEAR, fixed: true, ...extra });
const local = (x, z) => [x - EECS.anchor[0], z - EECS.anchor[1]];

export function block([x0, x1], y, [z0, z1], color, extra = {}) {
  const [a, b] = [local(x0, z0), local(x1, z1)];
  return spec({ kind: "panel", span: span(a[0], b[0]), y, out: span(a[1], b[1]), color, ...extra });
}

const FACES = Object.freeze({
  south: Object.freeze({ facing: Object.freeze([0, 1]), at: ({ x, z }, s, t) => [x + s, z + t] }),
  north: Object.freeze({ facing: Object.freeze([0, -1]), at: ({ x, z }, s, t) => [x + s, z - t] }),
  east: Object.freeze({ facing: Object.freeze([1, 0]), at: ({ x, z }, s, t) => [x + t, z + s] }),
  west: Object.freeze({ facing: Object.freeze([-1, 0]), at: ({ x, z }, s, t) => [x - t, z + s] }),
});

// 一面牆：s 沿牆（往東或往南）、t 往外。ledge（正面＋上下）與 fin（正面＋兩側）只畫看得到的面，比 box 省一半三角形。
export function faceOf(side, corner) {
  const { facing, at } = FACES[side];
  const point = (s, y, t) => {
    const [x, z] = at(corner, s, t);
    const [a, c] = local(x, z);
    return [a, y, c];
  };
  const [ax, az] = [Math.abs(facing[1]), Math.abs(facing[0])];
  const pane = ([s0, s1], [y0, y1], t, color) => ({ points: [point(s0, y0, t), point(s1, y0, t), point(s1, y1, t), point(s0, y1, t)], color, facing });
  const flat = ([s0, s1], y, [t0, t1], color, up) => ({ points: [point(s0, y, t0), point(s1, y, t0), point(s1, y, t1), point(s0, y, t1)], color, facing: [0, 0, up] });
  const cheek = (s, [y0, y1], [t0, t1], color, sign) => ({ points: [point(s, y0, t0), point(s, y0, t1), point(s, y1, t1), point(s, y1, t0)], color, facing: [ax * sign, az * sign] });
  return Object.freeze({
    box: ([s0, s1], y, [t0, t1], color, extra) => {
      const [a, b] = [at(corner, s0, t0), at(corner, s1, t1)];
      return block([a[0], b[0]], y, [a[1], b[1]], color, extra);
    },
    pane,
    ledge: (span, y, [t0, t1], color) => [pane(span, y, t1, color), flat(span, y[1], [t0, t1], color, 1), flat(span, y[0], [t0, t1], color, -1)],
    fin: (span, y, [t0, t1], color) => [pane(span, y, t1, color), cheek(span[0], y, [t0, t1], color, -1), cheek(span[1], y, [t0, t1], color, 1)],
    point,
  });
}

export const quads = (items, extra = {}) => spec({ kind: "quads", span: Object.freeze([0, 0]), quads: items, flat: true, ...extra });
export const slope = (items, extra = {}) => spec({ kind: "quads", span: Object.freeze([0, 0]), quads: items, ...extra });
export const struts = (items, size, color) => spec({ kind: "struts", span: Object.freeze([0, 0]), struts: items, size, color });
export const tank = ([x, z], y, size, color, legColor) => {
  const [s, t] = local(x, z);
  return spec({ kind: "tank", span: Object.freeze([s, s]), t, y, size, legs: 0.7, leg: 0.14, color, legColor, fullOnly: true });
};
export const inside = (x, y, z) => {
  const [a, c] = local(x, z);
  return [a, y, c];
};
// 世界座標換回館內座標（樓前零件的位置寫在世界座標）。
export const localOf = ([x, z]) => Object.freeze([PX + (x - PX) * COS - (z - PZ) * SIN, PZ + (x - PX) * SIN + (z - PZ) * COS]);
export const drumPost = ([x, z], y, radius, sides, color) => {
  const [s, t] = local(x, z);
  return spec({ kind: "columns", span: Object.freeze([s, s]), at: Object.freeze([0]), t, y, radius, sides, color });
};
const noise = (a, b) => Math.abs(Math.sin(a * 12.9898 + b * 78.233 + EECS.window.seed) * 43758.5453) % 1;
export const shareOf = noise;
export const pickOf = (tones) => (a, b) => tones[Math.floor(noise(a, b) * tones.length)];
export const rangeOf = (count) => Array.from({ length: count }, (_, index) => index);
