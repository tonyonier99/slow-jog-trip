import { box } from "../city/landmarkParts.js";
import { REC_HALL } from "./recHallConfig.js";

// 見 docs/技術規範.md 第 9 節第 177 條「育樂館專屬建模」。
export const R = REC_HALL;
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

export const steps = ([from, to], every) => {
  const count = Math.max(1, Math.round((to - from) / every));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
};

export const spans = (cuts) => cuts.slice(1).map((cut, index) => [cuts[index], cut]);

export function bars(face, look, range, y, t, every, bar) {
  return steps(range, every).map((s) => faceBox(face, look, [s - bar / 2, s + bar / 2], y, t));
}

export function worldOf({ at, yaw }) {
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  return ([x, z]) => [at[0] + x * cos + z * sin, at[1] - x * sin + z * cos];
}
