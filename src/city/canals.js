import * as THREE from "three";
import { CANAL, CITY } from "./cityConfig.js";
import { ribbonMesh } from "./ribbon.js";
import { offsetPieces, profileOf } from "./roadProfile.js";

function sideLines(road, side) {
  const profile = profileOf(road);
  const reach = profile.carriage / 2 + profile.sidewalk + CANAL.gap + CANAL.width / 2;
  return offsetPieces(road.line, side * reach, CANAL.step).map(({ a, b }) => [a, b]);
}

export function buildCanals(plan, waterMaterial) {
  const group = new THREE.Group();
  if (!CITY.canals) return group;
  const lines = plan.roads.filter((road) => CITY.canals.includes(road.name) && profileOf(road)).flatMap((road) => [-1, 1].flatMap((side) => sideLines(road, side)));
  if (lines.length === 0) return group;
  group.add(ribbonMesh(lines, CANAL.width + CANAL.wall * 2, CANAL.wallLift, new THREE.MeshStandardMaterial({ color: CANAL.wallColor, roughness: 0.9 })), ribbonMesh(lines, CANAL.width, CANAL.waterLift, waterMaterial));
  return group;
}
