// 規則見 docs/技術規範.md 第 9 節第 218 條「三級」：近（完整枝幹＋彎葉卡）、中（併成一塊的簡化版）、影子（同一塊簡化版）；更遠是貼片。
import * as THREE from "three";
import { spotsOf } from "./instances.js";
import { INSTANCES } from "./cityConfig.js";
import { barkMaterial, leafMaterial, swapBand } from "./plantMaterials.js";
import { midMaterial, shadeGeometry } from "./plantMid.js";
import { NONE, enlistPlants, fillPlants, marksOf, plantMesh, sameRows } from "./plantView.js";
import { PLANT_SWAP, PLANT_TIER, PLANT_VIEW } from "./treeConfig.js";

const NEAR_BAND = swapBand(PLANT_TIER.near);
const MID_FROM = PLANT_TIER.near - PLANT_SWAP.slack - PLANT_VIEW.margin * 2;

function tierPieces(kit, band) {
  const mid = { geometry: kit.meshes.mid, material: midMaterial(kit, band, NEAR_BAND), tinted: true };
  return {
    near: [
      { geometry: kit.meshes.bark, material: barkMaterial(kit, NEAR_BAND), tinted: false },
      { geometry: kit.meshes.leaves, material: leafMaterial(kit, NEAR_BAND), tinted: true },
    ],
    mid: [mid],
    shade: [{ ...mid, geometry: shadeGeometry(kit), tinted: false }],
  };
}

function refresh(meshes, rows, last, spots) {
  if (!sameRows(rows, last)) meshes.forEach((mesh) => fillPlants(mesh, rows, spots));
  return rows;
}

export function placeTieredPlants(kit, placements, band, range, { tight = false } = {}) {
  const group = new THREE.Group();
  if (placements.length === 0) return group;
  const spots = spotsOf(placements);
  const marks = marksOf(placements, kit.manifest);
  const meshes = Object.fromEntries(Object.entries(tierPieces(kit, band)).map(([tier, pieces]) => [tier, pieces.map((piece) => plantMesh(piece, placements.length, spots, tier === "shade"))]));
  Object.values(meshes).flat().forEach((mesh) => group.add(mesh));
  const reach = range + INSTANCES.refreshStep;
  const state = { nearby: NONE, near: NONE, mid: NONE, shade: NONE };
  group.userData.rebuild = (center) => {
    state.nearby = placements.flatMap(({ x, z }, index) => (Math.hypot(x - center.x, z - center.z) <= reach ? [index] : []));
  };
  group.userData.viewed = (sight) => {
    const seen = state.nearby.filter((index) => sight.seen(marks[index]) && (!tight || sight.within(marks[index], range)));
    const near = seen.filter((index) => sight.within(marks[index], PLANT_TIER.near));
    const mid = seen.filter((index) => !sight.within(marks[index], MID_FROM));
    state.near = refresh(meshes.near, near, state.near, spots);
    state.mid = refresh(meshes.mid, mid, state.mid, spots);
    state.shade = refresh(meshes.shade, state.nearby, state.shade, spots);
  };
  enlistPlants(group);
  return group;
}
