import * as THREE from "three";
import { SURROUNDS } from "./venueKitConfig.js";
import { CRACKS, LOT_SURFACE } from "./groundLookConfig.js";
import { buildCourtSurfaces } from "./courtSurface.js";
import { crackMesh, cracksIn } from "./groundCracks.js";
import { buildTreePits } from "./treePits.js";
import { buildFieldBits } from "./fieldBits.js";
import { buildLotStains, buildLotSurfaces } from "./lotStains.js";

function cracksLayer(plan) {
  const lots = plan.areas.filter((area) => area.kind === "lot").map(({ ring }) => ring);
  const meshes = [crackMesh(cracksIn(plan.courts.map(({ ring }) => ring)), SURROUNDS.courts.lift + CRACKS.lift), crackMesh(cracksIn(lots, CRACKS.salt + 1), LOT_SURFACE.lift + CRACKS.lift)];
  return meshes.filter(Boolean);
}

export function buildGroundLook(layout, textures, plan) {
  const group = new THREE.Group();
  const lot = [...buildLotSurfaces(plan, textures), buildLotStains(plan)].filter(Boolean);
  group.add(buildCourtSurfaces(plan, textures), ...cracksLayer(plan), ...buildTreePits(layout, plan, textures), ...buildFieldBits(layout), ...lot);
  return group;
}
