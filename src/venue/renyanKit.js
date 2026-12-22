import * as THREE from "three";
import { beam, box, piece, posed } from "../city/landmarkParts.js";
import { RENYAN } from "./renyanTowerConfig.js";
import { SKIN_KEYS as SKIN } from "./landmarkSkinConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 175 條「第三輪」。每個立面都以「正面朝 +z、牆面在 z 0、x 往右」來排，再用 faced 轉到各方位。
export const SIDES = Object.freeze([-1, 1]);
export const range = (from, to) => Array.from({ length: Math.max(0, to - from) }, (_, index) => from + index);
export const spots = (count, wide) => range(0, count).map((index) => ((index + 0.5) / count - 0.5) * wide);

export const faced = (pieces, yaw, reach) => pieces.map((item) => posed(item, { yaw, at: [Math.sin(yaw) * reach, 0, Math.cos(yaw) * reach] }));

export const slab = (material, [w, h, d], [x, y], out = 0) => box(material, [w, h, d], [x, y, out + d / 2]);

export function pane([w, h], [x, y], out, material = SKIN.pane) {
  const { seed: s, uvShrink } = RENYAN;
  const geometry = new THREE.PlaneGeometry(w, h).translate(x, y + h / 2, out);
  const uv = geometry.getAttribute("uv");
  const seed = 1 + (Math.round(Math.abs(x * s[0] + y * s[1])) % s[2]);
  for (let index = 0; index < uv.count; index += 1) uv.setX(index, uv.getX(index) * uvShrink + seed);
  return piece(material, geometry);
}

export function punchedWall([from, to], [low, high], top) {
  const { floor, wall: { proud, course, window: win, glassGap } } = RENYAN;
  const span = to - from;
  const count = Math.max(1, Math.round(span / win.pitch));
  const pitch = span / count;
  const mid = (from + to) / 2;
  const storeys = range(low, high);
  const spandrel = (y0, y1) => slab(SKIN.brick, [span, y1 - y0, proud], [mid, y0]);
  const piers = range(0, count + 1).map((index) => {
    const edge = index === 0 ? 1 : index === count ? -1 : 0;
    const wide = edge ? (pitch - win.width) / 2 : pitch - win.width;
    return slab(SKIN.brick, [wide, (high - low) * floor, proud], [from + index * pitch + (edge * wide) / 2, low * floor]);
  });
  return [
    ...piers,
    spandrel(low * floor, low * floor + win.sill),
    ...storeys.map((k) => spandrel(k * floor + win.sill + win.height, k + 1 === high ? top : (k + 1) * floor + win.sill)),
    ...storeys.map((k) => slab(SKIN.cream, [span, course.height, proud + course.out], [mid, k * floor + win.sill - course.height])),
    ...storeys.flatMap((k) => range(0, count).map((index) => pane([win.width, win.height], [from + (index + 0.5) * pitch, k * floor + win.sill], glassGap))),
  ];
}

// 面朝 +z 的三角形，points 逆時針排。
export function triangle(material, points, z) {
  const geometry = new THREE.ShapeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))).translate(0, 0, z);
  return piece(material, geometry);
}

export function gable(material, wide, [eave, ridge], [x, z]) {
  return triangle(material, [[x - wide / 2, eave], [x + wide / 2, eave], [x, ridge]], z);
}

export function gableRoof({ thick, out, material }, wide, [eave, ridge], [x, front, back]) {
  const drop = ((ridge - eave) / (wide / 2)) * out;
  const mid = (front + back) / 2;
  return SIDES.map((side) => beam(material, [x + side * (wide / 2 + out), eave - drop + thick / 2, mid], [x, ridge + thick / 2, mid], [front - back + 2 * out, thick]));
}
