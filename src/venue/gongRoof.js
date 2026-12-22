import * as THREE from "three";
import { metricGrid, piece } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { GONG } from "./gongHallConfig.js";

// 見 docs/技術規範.md 第 9 節第 194 條「共善樓專屬建模」（折面屋頂：草帶與白鋼板條、邊框、格柵帶、斜板、封邊）。
const FULL = QUALITY.id !== "low";
const UP = Object.freeze([0, 1, 0]);
const DOWN = Object.freeze([0, -1, 0]);
export const mix = (a, b, share) => a.map((value, index) => value + (b[index] - value) * share);
export const flat = ([x, , z]) => [x, z];
const dot = ([x, z], [ax, az]) => x * ax + z * az;

function weights([x, z], [a, b, c]) {
  const det = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
  const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / det;
  const v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / det;
  return [u, v, 1 - u - v];
}

// 落在哪個折面就用那個折面的平面；都不在就取最靠近的一面往外延伸。
export function roofHeight(roof, point) {
  const found = GONG.roofs[roof].faces.map((face) => ({ face, share: weights(point, face) })).reduce((best, item) => (Math.min(...item.share) > Math.min(...best.share) ? item : best));
  return found.face.reduce((sum, corner, index) => sum + corner[1] * found.share[index], 0);
}

function clipped(ring, axis, limit, sign) {
  const side = (point) => sign * (dot(flat(point), axis) - limit);
  return ring.flatMap((point, index) => {
    const next = ring[(index + 1) % ring.length];
    const [a, b] = [side(point), side(next)];
    const kept = a >= 0 ? [point] : [];
    return a >= 0 === b >= 0 ? kept : [...kept, mix(point, next, a / (a - b))];
  });
}

function fan(look, ring, facing) {
  const turn = new THREE.Vector3().subVectors(new THREE.Vector3(...ring[1]), new THREE.Vector3(...ring[0])).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...ring[2]), new THREE.Vector3(...ring[0])));
  const order = turn.dot(new THREE.Vector3(...facing)) < 0 ? [...ring].reverse() : ring;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(order.flat(), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(order.flatMap(flat), 2));
  geometry.setIndex(order.slice(2).flatMap((_, index) => [0, index + 1, index + 2]));
  geometry.computeVertexNormals();
  return piece(look, geometry);
}

function turfRows([low, high], first) {
  const { row, looks } = GONG.turf;
  const count = Math.max(1, Math.round((high - low) / (FULL ? row : row * 2)));
  const step = (high - low) / count;
  return Array.from({ length: count }, (_, index) => ({ look: looks[(first + index) % looks.length], range: [low + index * step, low + (index + 1) * step] }));
}

function bandsOf({ from, solid, to, period, share }) {
  const count = Math.ceil((to - solid) / period);
  const pairs = Array.from({ length: count }, (_, index) => {
    const start = solid + index * period;
    const white = period * (share[0] + ((share[1] - share[0]) * index) / Math.max(1, count - 1));
    return [{ look: "gongWhite", range: [start, start + white] }, ...turfRows([start + white, start + period], index * 3)];
  });
  return [...turfRows([from - period, solid], 0), ...pairs.flat()];
}

function facePieces({ faces, stripes }) {
  return faces.flatMap((face) => bandsOf(stripes).flatMap(({ look, range: [low, high] }) => {
    const ring = clipped(clipped(face, stripes.axis, low, 1), stripes.axis, high, -1);
    return ring.length < 3 ? [] : [fan(look, ring, UP)];
  }));
}

const lowered = (ring, by) => ring.map(([x, y, z]) => [x, Math.max(0.02, y - by), z]);
const edgesOf = (points) => points.slice(1).map((to, index) => [points[index], to]);

export const outward = ([ax, az], [bx, bz]) => [bz - az, 0, ax - bx];

function rimPieces({ outline, faces }) {
  const { rim, under } = GONG;
  const sides = edgesOf([...outline, outline[0]]).map(([a, b]) => metricGrid("gongRim", [[a, b], lowered([a, b], rim)], outward(flat(a), flat(b))));
  return [...sides, ...faces.map((face) => fan("gongUnder", lowered(face, under), DOWN))];
}

const lengthOf = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);

function louverRun({ roof, outer, inner }, at) {
  const { pitch, bar, skew, lift, lowScale } = GONG.louver;
  const [a, b] = [outer[at], outer[at + 1]];
  const [c, d] = [inner[at], inner[at + 1]];
  const raised = (y) => ([x, z]) => [x, roofHeight(roof, [x, z]) + y, z];
  const step = FULL ? pitch : pitch * lowScale;
  const length = lengthOf([a, b]);
  const count = Math.floor(length / step);
  const slat = (index) => {
    const [from, to] = [(index * step) / length, (index * step + bar * (step / pitch)) / length];
    const shift = skew / length;
    const far = (share) => mix(c, d, Math.min(1, share + shift));
    return metricGrid("gongWhite", [[mix(a, b, from), mix(a, b, to)].map(raised(lift * 2)), [far(from), far(to)].map(raised(lift * 2))], UP);
  };
  return [metricGrid("gongBar", [[a, b].map(raised(lift)), [c, d].map(raised(lift))], UP), ...Array.from({ length: count }, (_, index) => slat(index))];
}

export function wallTop(roof, point, base) {
  const { drop, dropShare } = GONG.wall;
  const top = roofHeight(roof, point);
  const foot = base ? roofHeight(base, point) : 0;
  return top - Math.min(drop, Math.max(0, top - foot) * dropShare);
}

function soffitRun({ roof, base, outer, inner }, at) {
  const { every, wide, proud } = GONG.seam;
  const edge = ([x, z]) => [x, roofHeight(roof, [x, z]) - GONG.rim, z];
  const head = ([x, z]) => [x, wallTop(roof, [x, z], base), z];
  const [o0, o1] = [edge(outer[at]), edge(outer[at + 1])];
  const [i0, i1] = [head(inner[at]), head(inner[at + 1])];
  const count = FULL ? Math.floor(lengthOf([outer[at], outer[at + 1]]) / every) : 0;
  const half = wide / 2 / lengthOf([outer[at], outer[at + 1]]);
  const out = outward(outer[at], outer[at + 1]);
  const facing = [out[0], -Math.hypot(out[0], out[2]), out[2]];
  const span = Math.hypot(...facing);
  const shifted = (point) => point.map((value, axis) => value + (facing[axis] / span) * proud);
  const seam = (index) => {
    const share = (index + 1) / (count + 1);
    const pair = (p, q) => [mix(p, q, share - half), mix(p, q, share + half)].map(shifted);
    return metricGrid("gongSeam", [pair(o0, o1), pair(i0, i1)], facing);
  };
  return [metricGrid("gongDark", [[o0, o1], [i0, i1]], facing), ...Array.from({ length: count }, (_, index) => seam(index))];
}

function skirtPieces({ roof, line }) {
  return edgesOf(line).map(([a, b]) => {
    const top = ([x, z]) => [x, roofHeight(roof, [x, z]) - GONG.rim, z];
    return metricGrid("gongSkirt", [[top(a), top(b)], [[a[0], 0, a[1]], [b[0], 0, b[1]]]], outward(a, b));
  });
}

function panelPiece({ roof, ring }) {
  const lift = GONG.louver.lift;
  const corner = ([x, z]) => [x, roofHeight(roof, [x, z]) + lift, z];
  const [a, b, c, d] = ring.map(corner);
  return metricGrid("gongPane", [[a, b], [d, c]], UP);
}

const runs = (specs, run) => specs.flatMap((spec) => spec.outer.slice(1).flatMap((_, at) => run(spec, at)));

export function roofPieces() {
  const roofs = Object.values(GONG.roofs);
  return [...roofs.flatMap(facePieces), ...roofs.flatMap(rimPieces), ...runs(GONG.louvers, louverRun), ...runs(GONG.soffits, soffitRun), ...GONG.skirts.flatMap(skirtPieces), ...GONG.panels.map(panelPiece)];
}
