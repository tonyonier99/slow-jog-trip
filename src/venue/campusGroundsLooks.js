import * as THREE from "three";
import { chainLinkMaterial } from "./chainLink.js";
import { BLOCK_GRID, GLOWING, GROUND_LOOK, ROOF_GLASS } from "./campusGroundsConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 37 條。
function glowing({ tint, glowTint = tint, roughness, metalness = 0, glow, aimedGlow }) {
  return new THREE.MeshStandardMaterial({ color: tint, roughness, metalness, emissive: glowTint, emissiveIntensity: glow, userData: { aimedGlow } });
}

function roofGlass() {
  const { color, opacity, roughness, metalness } = ROOF_GLASS;
  return new THREE.MeshStandardMaterial({ color, opacity, roughness, metalness, transparent: true, depthWrite: false, side: THREE.DoubleSide });
}

export function groundMaterials(makeLook) {
  const looks = Object.entries(GROUND_LOOK).map(([key, look]) => [key, makeLook(look)]);
  return Object.fromEntries([
    ...looks,
    ["lamp", glowing(GLOWING.lamp)],
    ["litGlass", glowing(GLOWING.litGlass)],
    ["roofGlass", roofGlass()],
    ["blockGrid", chainLinkMaterial(BLOCK_GRID.color, BLOCK_GRID, "campus-block-grid")],
  ]);
}
