import { box, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { GREY_HALL as HALL } from "./greyHallConfig.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
export const solid = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);

export const FRONT = Object.freeze({
  put: (material, plane, u, y, [near, far]) => solid(material, u, y, [plane - far, plane - near]),
  at: (plane, u, y, o) => [u, y, plane - o],
  out: [0, 0, -1],
  ends: [-1, 0, 0],
});
export const SIDE = Object.freeze({
  put: (material, plane, u, y, [near, far]) => solid(material, [plane - far, plane - near], y, u),
  at: (plane, u, y, o) => [plane - o, y, u],
  out: [-1, 0, 0],
  ends: [0, 0, -1],
});

export function glassPieces(face, { u, y, plane, bars, rows, blinds }) {
  const { width, deep } = HALL.sash;
  const upright = (at) => face.put(HALL.dark, plane, [at - width / 2, at + width / 2], y, [0, deep]);
  const level = (at) => face.put(HALL.dark, plane, u, [at - width / 2, at + width / 2], [0, deep]);
  const rims = [u[0] + width / 2, u[1] - width / 2].map(upright);
  if (LOW) return [face.put(HALL.glass, plane, u, y, [-0.02, 0.03]), ...rims];
  return [
    face.put(HALL.glass, plane, u, y, [-0.02, 0.03]),
    ...blinds.map((slot) => face.put(HALL.white, plane, slot, [y[0], rows[0]], [0, 0.036])),
    ...rims, ...bars.map(upright), ...rows.map(level), ...[y[0] + width / 2, y[1] - width / 2].map(level),
  ];
}

export function skirtPieces(face, { u, low, high, out, back, plane }) {
  const { lip } = HALL;
  const { at } = face;
  const row = (y, o) => [at(plane, u[0], y, o), at(plane, u[1], y, o)];
  const end = (edge, sign) => metricGrid("greySkirt", [[at(plane, edge, low, out), at(plane, edge, low, -back)], [at(plane, edge, low + lip, out), at(plane, edge, high, -back)]], face.ends.map((value) => value * sign));
  return [
    metricGrid("greySkirt", [row(low + lip, out), row(high, -back)], face.out.map((value, axis) => (axis === 1 ? 1 : value * 0.5))),
    metricGrid(HALL.dark, [row(low, out), row(low, 0)], [0, -1, 0]),
    end(u[0], 1), end(u[1], -1),
    face.put("greySkirt", plane, u, [low, low + lip], [out, out + 0.04]),
  ];
}

export function battenPieces(face, { u, y, plane }) {
  if (LOW) return [];
  const { every, width, out } = HALL.batten;
  const count = Math.round(size(u) / every);
  return Array.from({ length: count + 1 }, (_, index) => u[0] + (size(u) * index) / count).map((at) => face.put(HALL.dark, plane, [at - width / 2, at + width / 2], y, [0, out]));
}
