import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { GOTHIC_SHAPES } from "./landmarkGothicConfig.js";
import { box, frustum, piece, posed, post } from "./landmarkParts.js";

const K = GOTHIC_SHAPES.kit;
const EIGHTH = Math.PI / 8;
const QUARTER = Math.PI / 4;

export const range = (count) => Array.from({ length: count }, (_, index) => index);
export const spread = (from, to, count) => (count === 1 ? [(from + to) / 2] : range(count).map((index) => from + ((to - from) * index) / (count - 1)));
export const BOTH = Object.freeze([-1, 1]);
export const placed = (items, yaw, at) => items.map((item) => posed(item, { yaw, at }));
export const octagonFaces = () => range(8).map((index) => index * QUARTER);

export function archOutline(width, height, point) {
  const half = width / 2;
  const radius = width * point;
  const offset = radius - half;
  const spring = height - Math.sqrt(radius * radius - offset * offset);
  const apex = Math.acos(offset / radius);
  const arc = range(K.arcSegments + 1).map((index) => {
    const t = (apex * index) / K.arcSegments;
    return [-offset + radius * Math.cos(t), spring + radius * Math.sin(t)];
  });
  const left = arc.slice(0, -1).reverse().map(([x, y]) => [-x, y]);
  return { points: [[-half, 0], [half, 0], ...arc, ...left], spring };
}

const shapeOf = (points) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));

export function pane(material, points, lift = 0) {
  return piece(material, new THREE.ShapeGeometry(shapeOf(points)).translate(0, 0, lift));
}

export function slab(material, points, holes, depth) {
  const shape = shapeOf(points);
  holes.forEach((hole) => shape.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y)))));
  const solid = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  return piece(material, mergeVertices(solid));
}

export function ring(material, radius, tube, [x, y, z], tubular = K.ringSegments) {
  return piece(material, new THREE.TorusGeometry(radius, tube, K.tubeSides, tubular).translate(x, y, z));
}

export function octagon(material, radius, height, [x, y, z], top = radius) {
  return posed(post(material, radius, height, [0, y, 0], 8, top), { yaw: EIGHTH, at: [x, 0, z] });
}

export function pinnacle(material, [x, y, z], scale = 1) {
  const { radius, shaft, spire } = K.pinnacle;
  return [
    posed(post(material, radius * scale, shaft * scale, [0, y, 0], 4), { yaw: QUARTER, at: [x, 0, z] }),
    posed(post(material, radius * scale * K.pinnacle.flare, spire * scale, [0, y + shaft * scale, 0], 4, 0), { yaw: QUARTER, at: [x, 0, z] }),
  ];
}

export function gableRoof(material, [width, length], rise, [x, y, z], alongX = false) {
  const base = alongX ? [length, width] : [width, length];
  const top = alongX ? [length, K.ridge] : [K.ridge, length];
  return frustum(material, base, top, rise, [x, y, z]);
}

export function gableWall(material, width, rise, thick) {
  return slab(material, [[-width / 2, 0], [width / 2, 0], [0, rise]], [], thick);
}

export function parapet(material, length, scale = 1) {
  const { height, rail, spacing, baluster } = K.parapet;
  const posts = Math.max(1, Math.round(length / (spacing * scale)));
  return [
    box(material, [length, rail * scale, rail * scale], [0, (height - rail) * scale, 0]),
    box(material, [length, rail * scale, rail * scale * K.parapet.base], [0, 0, 0]),
    ...spread(-length / 2, length / 2, posts + 1).map((x) => box(material, [baluster * scale, (height - rail) * scale, baluster * scale], [x, rail * scale, 0])),
  ];
}

export function strings(material, [from, to], [bottom, top], spacing, proud) {
  const count = Math.max(1, Math.round((to - from) / spacing));
  const { width, depth } = K.string;
  return spread(from + spacing / 2, to - spacing / 2, count).map((x) => box(material, [width, top - bottom, depth], [x, bottom, proud]));
}
