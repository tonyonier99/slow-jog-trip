import * as THREE from "three";
import { piece } from "../city/landmarkParts.js";
import { MOS_GATE } from "./mosGateConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 164 條「摩斯門專屬建模」（摩斯門各檔共用的尺寸與小工具）。
export const M = MOS_GATE;
export const L = M.looks;
export const HALF = M.gap / 2;
export const PLAZA_TOP = M.steps.rise * M.steps.count;
export const INNER_TOP = PLAZA_TOP + M.inner.rise * M.inner.count;
export const STREET_SPAN = Object.freeze([M.street, M.south]);
export const STEP_SPAN = Object.freeze([M.steps.left, M.south]);
export const STEPS_END = M.steps.from + M.steps.count * M.steps.run;

const UP = new THREE.Vector3(0, 1, 0);

export const span = ([a, b]) => ({ width: Math.abs(b - a), mid: (a + b) / 2 });

export function worldOf({ at, yaw }) {
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  return ([x, z]) => [at[0] + x * cos + z * sin, at[1] - x * sin + z * cos];
}

export function rod(material, from, to, radius, sides) {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const along = end.clone().sub(start);
  const length = along.length();
  const geometry = new THREE.CylinderGeometry(radius, radius, length, sides);
  const uv = geometry.getAttribute("uv");
  const girth = 2 * Math.PI * radius;
  for (let index = 0; index < uv.count; index += 1) uv.setXY(index, uv.getX(index) * girth, uv.getY(index) * length);
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, along.normalize()));
  return piece(material, geometry.translate(...start.add(end).multiplyScalar(0.5).toArray()));
}

export function canopyY(z) {
  const { z: [z0, z1], low, high } = M.canopy;
  return low + ((high - low) * (z1 - z)) / (z1 - z0);
}

export const canopyUnder = (z) => canopyY(z) - M.canopy.girder[1];
