// 規則見 docs/技術規範.md 第 9 節第 49 條（共善樓的斜草坡屋頂）。
import * as THREE from "three";
import { QUALITY } from "../quality.js";

const FULL = QUALITY.id === "high";
const clamp01 = (value) => Math.min(1, Math.max(0, value));

export const rampOf = (building) => building.named?.ramp ?? null;

const along = ({ axis }, [x, z]) => x * axis[0] + z * axis[1];

export function rampHeight(ramp, point) {
  const { from, to } = ramp;
  const share = clamp01((along(ramp, point) - from[0]) / (to[0] - from[0]));
  return from[1] + (to[1] - from[1]) * share;
}

function clipAbove(ring, ramp, limit, sign) {
  const side = (point) => sign * (along(ramp, point) - limit);
  return ring.flatMap((point, index) => {
    const next = ring[(index + 1) % ring.length];
    const [a, b] = [side(point), side(next)];
    const kept = a >= 0 ? [point] : [];
    if ((a >= 0) === (b >= 0)) return kept;
    const share = a / (a - b);
    return [...kept, [point[0] + (next[0] - point[0]) * share, point[1] + (next[1] - point[1]) * share]];
  });
}

function slopeNormal(ramp, middle) {
  const { axis, from, to } = ramp;
  const inside = middle > from[0] && middle < to[0];
  const rise = inside ? (to[1] - from[1]) / (to[0] - from[0]) : 0;
  const length = Math.hypot(rise, 1);
  return [(-rise * axis[0]) / length, 1 / length, (-rise * axis[1]) / length];
}

function bandTriangles(ring, ramp, [low, high], color) {
  const piece = clipAbove(clipAbove(ring, ramp, low, 1), ramp, high, -1);
  if (piece.length < 3) return [];
  const normal = slopeNormal(ramp, (low + high) / 2);
  const lift = (point) => [point[0], rampHeight(ramp, point) + ramp.lift, point[1]];
  const contour = piece.map(([x, z]) => new THREE.Vector2(x, z));
  return THREE.ShapeUtils.triangulateShape(contour, []).map((corners) => ({ points: corners.map((corner) => lift(piece[corner])), normal, color }));
}

function bandsOf(ring, ramp) {
  const { stripes } = ramp;
  const widths = FULL ? stripes.widths : stripes.widths.map((width) => width * stripes.lowScale);
  const span = ring.map((point) => along(ramp, point));
  const [first, last] = [Math.min(...span), Math.max(...span)];
  const period = widths.reduce((sum, width) => sum + width, 0);
  const count = Math.ceil((last - first) / period);
  return Array.from({ length: count }, (_, turn) => first + turn * period).flatMap((start) =>
    widths.map((width, index) => {
      const offset = widths.slice(0, index).reduce((sum, item) => sum + item, 0);
      return { range: [start + offset, start + offset + width], color: stripes.colors[index] };
    }),
  );
}

export function rampRoofTriangles(building) {
  const ramp = rampOf(building);
  return bandsOf(building.ring, ramp).flatMap(({ range, color }) => bandTriangles(building.ring, ramp, range, new THREE.Color(color)));
}

export function rampEaves(building) {
  const ramp = rampOf(building);
  const { drop, out, color } = ramp.eave;
  const paint = new THREE.Color(color);
  return building.edges.map(({ a, b, normal }) => {
    const shift = (point) => [point[0] + normal[0] * out, point[1] + normal[1] * out];
    const [ha, hb] = [rampHeight(ramp, a) + ramp.lift, rampHeight(ramp, b) + ramp.lift];
    const [sa, sb] = [shift(a), shift(b)];
    const quad = [[sa[0], Math.max(0, ha - drop), sa[1]], [sb[0], Math.max(0, hb - drop), sb[1]], [sb[0], hb, sb[1]], [sa[0], ha, sa[1]]];
    return { quad, normal: [normal[0], 0, normal[1]], color: paint };
  });
}
