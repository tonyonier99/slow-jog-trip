import * as THREE from "three";
import { placeInstances } from "../city/instances.js";
import { MESH_ONLY, leafMaterial } from "../city/plantMaterials.js";
import { PLANT_KITS, PLANT_LOD, PLANT_SIZES } from "../city/treeConfig.js";
import { CAMPUS } from "./venueKitConfig.js";
import { GYM_DECK, GYM_DRUM, GYM_GREENS, GYM_SKIN } from "./campusLookConfig.js";
import { drumLevels, drumLocal } from "./gymDrum.js";
import { deckRuns } from "./gymStair.js";
import { landmarkFit, toWorld } from "./landmarkFootprint.js";

export function modulesAlong(line, scale) {
  const step = (PLANT_SIZES.hedgeLength - PLANT_SIZES.hedgeOverlap) * scale;
  return line.slice(1).flatMap((to, index) => {
    const from = line[index];
    const count = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / step));
    const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
    return Array.from({ length: count }, (_, slot) => (slot + 0.5) / count).map((share) => ({ x: from[0] + (to[0] - from[0]) * share, z: from[1] + (to[1] - from[1]) * share, yaw, scale }));
  });
}

function terraceRun(fit, at) {
  const { height, glass } = CAMPUS.gym;
  const { terrace } = GYM_SKIN.stained;
  const side = Math.sign(at[0]) || 1;
  const cut = Math.max(0, fit.width / 2 - Math.abs(at[0]));
  const [shift, half] = [(-side * cut) / 2, ((fit.width - cut) * terrace.share * GYM_GREENS.terraceShare) / 2];
  const z = fit.depth / 2 + terrace.out - GYM_DECK.planter.width;
  return { y: glass + (height - glass) * terrace.at + terrace.height, line: [[shift - half, z], [shift + half, z]] };
}

function gymRuns(landmark) {
  const fit = landmarkFit(landmark);
  const at = drumLocal(fit);
  const { slab, rail, planter } = GYM_DRUM;
  const reach = GYM_DRUM.radius + slab.out - rail.back - planter.width / 2;
  const steps = GYM_GREENS.drumSides / 2;
  const front = Array.from({ length: steps + 1 }, (_, index) => Math.PI * (index / steps - 0.5)).map((angle) => [at[0] + Math.sin(angle) * reach, at[1] + Math.cos(angle) * reach]);
  const drums = drumLevels().map((y) => ({ y, line: front }));
  const decks = deckRuns(fit, at).map(({ y, from, to, plan }) => ({ y, line: [from, to].map((u) => [plan.side * u, plan.dz + GYM_DECK.out - GYM_DECK.planter.width / 2]) }));
  return [...drums, ...decks, terraceRun(fit, at)].map(({ y, line }) => ({ y: y + GYM_GREENS.lift, line: line.map((point) => toWorld(fit, point)) }));
}

export function buildLandmarkGreens(plan, plants) {
  const group = new THREE.Group();
  const kit = plants?.[PLANT_KITS.hedge];
  if (!GYM_DRUM.fine || !kit) return group;
  const runs = plan.landmarks.filter((landmark) => landmark.kind === "gym").flatMap(gymRuns);
  const material = leafMaterial(kit, MESH_ONLY);
  const heights = [...new Set(runs.map(({ y }) => y.toFixed(2)))];
  heights.forEach((key) => {
    const spots = runs.filter(({ y }) => y.toFixed(2) === key).flatMap(({ line }) => modulesAlong(line, GYM_GREENS.scale));
    const piece = { geometry: kit.meshes.leaves.clone().translate(0, Number(key) / GYM_GREENS.scale, 0), material, tinted: false, loaded: true };
    group.add(placeInstances([piece], spots, { castShadow: GYM_GREENS.shadow && PLANT_LOD.hedgeShadow, range: PLANT_LOD.hedgeFar }));
  });
  return group;
}
