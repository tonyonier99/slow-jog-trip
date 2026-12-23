// 規則見 docs/技術規範.md 第 9 節第 73、92 條：把 forestPlan 排好的山林做成網格。只有設定了 CITY.forest 的地點會呼叫。
import * as THREE from "three";
import { placeInstances } from "./instances.js";
import { placeViewedPlants } from "./plantView.js";
import { fadeBand, leafMaterial } from "./plantMaterials.js";
import { plantShrubs, plantWoods } from "./plantPlanting.js";
import { PLANT_KITS, PLANT_LOD } from "./treeConfig.js";
import { buildUnderstory } from "./understoryCards.js";
import { buildLitter, buildThicket } from "./hillThicket.js";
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

// config.deep.solid、forest.wild：見 docs/技術規範.md 第 9 節第 217 條；沒設照舊。
function solidTrees(kits, forest, { edge, deep }) {
  const [near, far] = [forest.deep.filter(({ solid }) => solid), forest.deep.filter(({ solid }) => !solid)];
  const range = (metres) => Math.min(PLANT_LOD.treeMesh, metres);
  return [...plantWoods(kits, [...forest.edge, ...near], range(edge.meshes), edge.look), ...plantWoods(kits, far, 0)];
}

function wildShrubs(kits, forest, { wild }) {
  return wild ? plantWoods(kits, forest.wild, Math.min(PLANT_LOD.shrubMesh, wild.meshes), wild.look) : [];
}

function trees(kits, forest, config) {
  if (PLANT_LOD.treeMesh > 0) return [...solidTrees(kits, forest, config), ...wildShrubs(kits, forest, config), ...plantShrubs(kits, forest.shrubs, 1, config.shrub.meshes)];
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
    config.thicket ? named("forest-thicket", [buildThicket(forest.thicket, config.thicket)]) : named("forest-herbs", [buildUnderstory(forest.herbs, config.understory, config.herb.range)]),
    ...(config.litter ? [named("forest-litter", [buildLitter(forest.litter, config.litter)])] : []),
    named("forest-crowns", overheadCrowns(kits, forest.crowns, config.crown.range)),
  ]);
}
