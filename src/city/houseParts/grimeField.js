import * as THREE from "three";
import { GRIME } from "./partConfig.js";
import { createQuadField, quadBlock } from "./quadField.js";

function cornerOf({ at: [x, y, z], yaw, wide, high, layer = 0, proud = GRIME.proud }, [across, up]) {
  const s = (across - 0.5) * wide;
  const t = proud + GRIME.layer * layer;
  return [x + Math.cos(yaw) * s + Math.sin(yaw) * t, y + up * high, z - Math.sin(yaw) * s + Math.cos(yaw) * t];
}

function uvOf({ cell, crop = [0, 1], turned = false }, [across, up]) {
  const [u0, v0, u1, v1] = GRIME.cells[cell];
  const share = crop[0] + (crop[1] - crop[0]) * (turned ? 1 - across : across);
  return [u0 + GRIME.bleed + (u1 - u0 - GRIME.bleed * 2) * share, v0 + GRIME.bleed + (v1 - v0 - GRIME.bleed * 2) * up];
}

const MAKE = Object.freeze({
  position: cornerOf,
  normal: ({ yaw }) => [Math.sin(yaw), 0, Math.cos(yaw), 0],
  uv: uvOf,
  color: ({ strength = 1 }) => [1, 1, 1, Math.min(1, strength)],
});

export const grimeBlock = (marks) => quadBlock(marks, MAKE);

export function createGrime(texture) {
  const material = new THREE.MeshStandardMaterial({ map: texture, vertexColors: true, transparent: true, depthWrite: false, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return createQuadField(material, "house-grime");
}
