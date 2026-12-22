import * as THREE from "three";
import { PLANT_KITS, PLANT_SIZES } from "../city/treeConfig.js";
import { FINE } from "./gymHallConfig.js";
import { terraceGreensMesh } from "./gymTerraceGreens.js";

export function modulesAlong(line, scale) {
  const step = (PLANT_SIZES.hedgeLength - PLANT_SIZES.hedgeOverlap) * scale;
  return line.slice(1).flatMap((to, index) => {
    const from = line[index];
    const count = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / step));
    const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
    return Array.from({ length: count }, (_, slot) => (slot + 0.5) / count).map((share) => ({ x: from[0] + (to[0] - from[0]) * share, z: from[1] + (to[1] - from[1]) * share, yaw, scale }));
  });
}

export function buildLandmarkGreens(plan, plants) {
  const group = new THREE.Group();
  if (!FINE || !plants?.[PLANT_KITS.hedge]) return group;
  plan.landmarks.filter((landmark) => landmark.kind === "gym").forEach(() => group.add(terraceGreensMesh()));
  return group;
}
