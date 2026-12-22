import { box, metricGrid } from "../city/landmarkParts.js";
import { REC_HALL } from "./recHallConfig.js";

// 見 docs/技術規範.md 第 9 節第 177 條「育樂館專屬建模」。
export const R = REC_HALL;
export const SKIN = 0.03;
const [WIDE, DEEP] = R.size;

const FACES = Object.freeze({
  north: Object.freeze({ origin: [0, 0], along: [1, 0], out: [0, -1] }),
  south: Object.freeze({ origin: [0, DEEP], along: [1, 0], out: [0, 1] }),
  west: Object.freeze({ origin: [0, 0], along: [0, 1], out: [-1, 0] }),
  east: Object.freeze({ origin: [WIDE, 0], along: [0, 1], out: [1, 0] }),
});

export function facePoint(face, s, t) {
  const { origin, along, out } = FACES[face];
  return [origin[0] + along[0] * s + out[0] * t, origin[1] + along[1] * s + out[1] * t];
}

export function faceBox(face, look, [s0, s1], [y0, y1], [t0, t1]) {
  const [x, z] = facePoint(face, (s0 + s1) / 2, (t0 + t1) / 2);
  const [along, out] = [Math.abs(s1 - s0), Math.abs(t1 - t0)];
  const size = FACES[face].along[0] ? [along, y1 - y0, out] : [out, y1 - y0, along];
  return box(look, size, [x, y0, z]);
}

// 四邊形斷面（[t, y] 四點）沿牆面方向拉長：斜欄板、斜屋簷。
export function prism(face, look, [s0, s1], profile) {
  const at = (s, [t, y]) => {
    const [x, z] = facePoint(face, s, t);
    return [x, y, z];
  };
  const mid = [0, 1].map((axis) => profile.reduce((sum, point) => sum + point[axis], 0) / profile.length);
  const { out, along } = FACES[face];
  const sides = profile.map((a, index) => {
    const b = profile[(index + 1) % profile.length];
    const [dt, dy] = [(a[0] + b[0]) / 2 - mid[0], (a[1] + b[1]) / 2 - mid[1]];
    const normal = [b[1] - a[1], a[0] - b[0]];
    const turn = normal[0] * dt + normal[1] * dy < 0 ? -1 : 1;
    return metricGrid(look, [[at(s0, a), at(s1, a)], [at(s0, b), at(s1, b)]], [out[0] * normal[0] * turn, normal[1] * turn, out[1] * normal[0] * turn]);
  });
  const [a, b, c, d] = profile;
  const caps = [[s0, -1], [s1, 1]].map(([s, turn]) => metricGrid(look, [[at(s, a), at(s, b)], [at(s, d), at(s, c)]], [along[0] * turn, 0, along[1] * turn]));
  return [...sides, ...caps];
}

export const steps = ([from, to], every) => {
  const count = Math.max(1, Math.round((to - from) / every));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
};

export const spans = (cuts) => cuts.slice(1).map((cut, index) => [cuts[index], cut]);

export function bars(face, look, range, y, t, every, bar) {
  return steps(range, every).map((s) => faceBox(face, look, [s - bar / 2, s + bar / 2], y, t));
}

export const rows = (face, look, range, heights, t, bar) => heights.map((y) => faceBox(face, look, range, [y - bar / 2, y + bar / 2], t));
