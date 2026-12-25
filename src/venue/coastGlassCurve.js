import { metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { COAST_GLASS_HALL as HALL } from "./coastGlassHallConfig.js";
import { railPanel } from "./railPanel.js";

const FINE = 24;
export const pairs = (items) => items.slice(1).map((next, index) => [items[index], next]);
export const range = (from, to, step) => {
  const count = Math.max(1, Math.round((to - from) / step));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
};

const bend = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const at = (points, index) => points[Math.min(points.length - 1, Math.max(0, index))];
const DENSE = pairs(HALL.outline).flatMap((_, index) => Array.from({ length: FINE }, (__, part) => [0, 1].map((axis) => bend(...[-1, 0, 1, 2].map((shift) => at(HALL.outline, index + shift)[axis]), part / FINE)))).concat([HALL.outline.at(-1)]);
const SUMS = pairs(DENSE).reduce((sums, [a, b]) => [...sums, sums.at(-1) + Math.hypot(b[0] - a[0], b[1] - a[1])], [0]);
export const LENGTH = SUMS.at(-1);

function placeAt(t) {
  const found = SUMS.findIndex((sum) => sum >= t);
  const index = Math.max(1, found < 0 ? SUMS.length - 1 : found);
  const [a, b] = [DENSE[index - 1], DENSE[index]];
  const share = (t - SUMS[index - 1]) / (SUMS[index] - SUMS[index - 1]);
  return { point: [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share], run: [b[0] - a[0], b[1] - a[1]] };
}

export function outwardAt(t) {
  const { point, run } = placeAt(t);
  const size = Math.hypot(...run);
  const side = [-run[1] / size, run[0] / size];
  const away = side[0] * (point[0] - HALL.middle[0]) + side[1] * (point[1] - HALL.middle[1]);
  return away >= 0 ? side : side.map((value) => -value);
}

export function spot(t, out = 0) {
  const { point } = placeAt(t);
  const side = outwardAt(t);
  return [point[0] + side[0] * out, point[1] + side[1] * out];
}

export const point = (t, out, y) => {
  const [x, z] = spot(t, out);
  return [x, y, z];
};

export function reachAt(table, t) {
  if (!Array.isArray(table)) return table;
  const found = table.slice(1).findIndex(([end]) => t <= end);
  const index = found < 0 ? table.length - 2 : found;
  const [[a, from], [b, to]] = [table[index], table[index + 1]];
  return from + (to - from) * Math.min(1, Math.max(0, (t - a) / (b - a)));
}

const facingOf = (ts) => ts.map(outwardAt).reduce(([x, y, z], [dx, dz]) => [x + dx, y, z + dz], [0, 0, 0]);
export const strip = (material, ts, out, [low, high]) => metricGrid(material, [low, high].map((y) => ts.map((t) => point(t, reachAt(out, t), y))), facingOf(ts));
export const shelf = (material, ts, [near, far], y, facing) => metricGrid(material, [near, far].map((out) => ts.map((t) => point(t, reachAt(out, t), y))), [0, facing, 0]);
const halves = (ts) => [ts.slice(0, Math.ceil(ts.length / 2)), ts.slice(Math.ceil(ts.length / 2) - 1)].filter((half) => half.length > 1);
export const skirt = (material, ts, out, y) => halves(ts).map((half) => strip(material, half, out, y));
export const slabOf = (material, ts, [near, far], [low, high]) => [...skirt(material, ts, far, [low, high]), shelf(material, ts, [near, far], high, 1), shelf(material, ts, [near, far], low, -1)];

export const lightRail = (...spec) => (QUALITY.id === "low" ? railPanel(...spec).slice(0, 1) : railPanel(...spec));
