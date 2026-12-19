// 規則見 docs/技術規範.md 第 9 節第 73、92 條：把 forestPlan 排好的山林做成網格。只有設定了 CITY.forest 的地點會呼叫。
import * as THREE from "three";
import { placeInstances } from "./instances.js";
import { placeViewedPlants } from "./plantView.js";
import { fadeBand, leafMaterial } from "./plantMaterials.js";
import { plantShrubs, plantWoods } from "./plantPlanting.js";
import { PLANT_KITS, PLANT_LOD } from "./treeConfig.js";
import { buildUnderstory } from "./understoryCards.js";
import { SKY } from "../street/streetConfig.js";

function crownTier(kit, placements, range) {
  const band = fadeBand(range);
  const parts = [{ geometry: kit.meshes.leaves, material: leafMaterial(kit, band), tinted: false, loaded: true }];
  if (SKY.shadows) return placeViewedPlants(parts, placements, kit.manifest, range);
  return placeInstances(parts, placements, { range });
}

function overheadCrowns(kits, crowns, range) {
  const ids = [...new Set(crowns.map((item) => item.look.kit))].filter((id) => kits[id]?.meshes?.leaves);
  return ids.map((id) => crownTier(kits[id], crowns.filter((item) => item.look.kit === id), range));
}

function trees(kits, forest, config) {
  if (PLANT_LOD.treeMesh > 0) return [...plantWoods(kits, forest.edge, Math.min(PLANT_LOD.treeMesh, config.edge.meshes), config.edge.fade, config.edge.look), ...plantWoods(kits, forest.deep, 0), ...plantShrubs(kits, forest.shrubs, 1, config.shrub.meshes, config.shrub.fade)];
  const shrubs = forest.shrubs.map((item) => ({ ...item, look: { kit: PLANT_KITS.shrub } }));
  return plantWoods(kits, [...forest.edge, ...forest.deep, ...shrubs], 0);
}

function named(name, children) {
  const group = new THREE.Group();
  group.name = name;
  if (children.length > 0) group.add(...children);
  return group;
}

export function buildForest(forest, kits, config) {
  if (!forest) return named("forest", []);
  return named("forest", [
    named("forest-trees", trees(kits, forest, config)),
    named("forest-herbs", [buildUnderstory(forest.herbs, config.understory, config.herb.range)]),
    named("forest-crowns", overheadCrowns(kits, forest.crowns, config.crown.range)),
  ]);
}
