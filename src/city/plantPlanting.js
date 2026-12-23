import * as THREE from "three";
import { placeInstances } from "./instances.js";
import { placeViewedPlants } from "./plantView.js";
import { placeTieredPlants } from "./plantTiers.js";
import { SKY } from "../street/streetConfig.js";
import { hash } from "./planMath.js";
import { decalGeometry, impostorGeometry, impostorMaterial } from "./plantImpostor.js";
import { MESH_ONLY, barkMaterial, decalMaterial, leafMaterial, swapBand } from "./plantMaterials.js";
import { IMPOSTOR_KITS, PLANT_KITS, PLANT_LOD, PLANT_LOOK, PLANT_SIZES, PLANT_SWAP, PLANT_TIER } from "./treeConfig.js";
import { ACTIVE_CITY, CITY } from "./cityConfig.js";
import { QUALITY } from "../quality.js";

const WHITE = new THREE.Color(0xffffff);

// 見 docs/技術規範.md 第 9 節第 139 條「南洋杉」：dim 讓單棵樹的葉色整體壓暗（沒設照舊 1）。
// leaf 再乘一個葉色（例如冬天黃褐的葉），沒設照舊；見第 192 條「樹」。
function softTint(hex, dim = 1, leaf = 0xffffff) {
  if (hex === undefined) return undefined;
  const color = new THREE.Color(hex);
  const top = Math.max(color.r, color.g, color.b);
  return color.multiplyScalar(1 / top).lerp(WHITE, 1 - PLANT_LOOK.tintShare).multiplyScalar(dim).multiply(new THREE.Color(leaf)).getHex();
}

const resized = (placements, factor) => placements.map((item) => ({ ...item, scale: (item.scale ?? 1) * factor, tint: softTint(item.tint, item.dim, item.leaf) }));

// 第 218 條「每棵不一樣」：照位置算出固定的微斜，同一種樹站一排也不會一模一樣；有支架的小樹不斜。
const leanAt = (value, salt) => (hash(Math.round(value), salt) * 2 - 1) * PLANT_TIER.lean;
const leaned = (item) => (item.look?.stake || item.lean ? item : { ...item, lean: PLANT_TIER.leanSalts.map((salt, axis) => leanAt(item.x * 7 + item.z * 13 + axis * 101, salt)) });

function meshParts(kit, band) {
  const { bark, leaves } = kit.meshes;
  return [
    ...(bark ? [{ geometry: bark, material: barkMaterial(kit, band), tinted: false, loaded: true }] : []),
    { geometry: leaves, material: leafMaterial(kit, band), tinted: true, loaded: true },
  ];
}

// 規則見 docs/技術規範.md 第 9 節第 229 條「貼片分組」：一種樹佔兩張貼圖，一次繪製最多 16 張，種類多就分批。
const batches = (groups) => Array.from({ length: Math.ceil(groups.length / IMPOSTOR_KITS) }, (_, index) => groups.slice(index * IMPOSTOR_KITS, (index + 1) * IMPOSTOR_KITS));

function impostors(kits, groups, { meshRange, far }, band) {
  const spots = groups.flatMap(({ placements }, layer) => placements.map((item) => ({ ...item, layer })));
  const piece = { geometry: impostorGeometry(kits), material: impostorMaterial(kits, band), tinted: true, loaded: true, layered: true };
  return placeInstances([piece], spots, { range: far, from: Math.max(0, meshRange - PLANT_SWAP.from) });
}

function meshTier(kit, placements, band, range, { tight = false } = {}) {
  if (SKY.shadows && kit.meshes.mid) return placeTieredPlants(kit, placements, band, range, { tight });
  if (SKY.shadows) return placeViewedPlants(meshParts(kit, band), placements, kit.manifest, range, { tight });
  return placeInstances(meshParts(kit, band), placements, { castShadow: true, range });
}

function plantSet(kits, groups, ranges) {
  const live = groups.filter(({ placements }) => placements.length > 0).map(({ id, placements }) => ({ id, placements: kits[id].manifest.sharp ? placements.map(leaned) : placements }));
  if (live.length === 0) return [];
  const band = swapBand(ranges.meshRange);
  const meshes = ranges.meshRange > 0 ? live.map(({ id, placements }) => meshTier(kits[id], placements, band, ranges.meshRange, ranges.look)) : [];
  return [...meshes, ...batches(live).map((group) => impostors(group.map(({ id }) => kits[id]), group, ranges, band))];
}

function decals(kits, groups) {
  if (!PLANT_LOD.decals) return [];
  const kit = kits[PLANT_KITS.decal];
  const span = kit.manifest.shadow.span;
  const spots = groups.flatMap(({ id, placements }) => placements.map((item) => ({ ...item, scale: (item.scale ?? 1) * (kits[id].manifest.shadow.span / span) })));
  if (spots.length === 0) return [];
  const piece = { geometry: decalGeometry(span), material: decalMaterial(kit), tinted: false, loaded: true };
  return [placeInstances([piece], spots, { range: PLANT_LOD.decalRange })];
}

// CITY.treeMeshRange 只會把近處實體樹的範圍縮小，沒設就照 PLANT_LOD.treeMesh（規則見 docs/技術規範.md 第 9 節第 103 條）。
const treeMeshRange = () => (CITY.treeMeshRange && PLANT_LOD.treeMesh > 0 ? Math.min(PLANT_LOD.treeMesh, CITY.treeMeshRange * QUALITY.far.plants) : PLANT_LOD.treeMesh);
const TREE_RANGES = () => ({ meshRange: treeMeshRange(), far: PLANT_LOD.treeFar });
const SHRUB_RANGES = () => ({ meshRange: PLANT_LOD.shrubMesh, far: PLANT_LOD.shrubFar });

function chosenKit(kits, item) {
  const wanted = item.look?.kit;
  if (!wanted) return null;
  if (kits[wanted]) return { id: wanted, item: wanted === PLANT_KITS.young.id ? { ...item, squash: PLANT_KITS.young.squash } : item };
  const { standIn, standInScale } = PLANT_KITS.young;
  return wanted === PLANT_KITS.young.id ? { id: standIn, item: { ...item, scale: (item.scale ?? 1) * standInScale } } : null;
}

export function plantStreetTrees(kits, placements) {
  const ids = PLANT_KITS.street;
  const sized = resized(placements, PLANT_SIZES.streetScale);
  const chosen = sized.map((item) => chosenKit(kits, item));
  const picked = (id, number) => sized.filter((_, index) => !chosen[index] && Math.floor(hash(index, PLANT_KITS.pickSalt) * ids.length) === number);
  const named = (id) => chosen.filter((entry) => entry?.id === id).map((entry) => entry.item);
  const allIds = [...new Set([...ids, ...chosen.filter(Boolean).map((entry) => entry.id)])];
  const groups = allIds.map((id) => ({ id, placements: [...picked(id, ids.indexOf(id)), ...named(id)] }));
  return [...plantSet(kits, groups, TREE_RANGES()), ...decals(kits, groups)];
}

export function plantGrandTrees(kits, placements) {
  const local = PLANT_KITS.grandByCity[ACTIVE_CITY];
  const { kit, scale } = local && kits[local.kit] ? local : PLANT_KITS.grand;
  const sized = resized(placements, scale);
  const groups = [{ id: kit, placements: sized }];
  return [...plantSet(kits, groups, TREE_RANGES()), ...decals(kits, groups)];
}

export function plantShrubs(kits, placements, factor, meshRange = PLANT_LOD.shrubMesh) {
  return plantSet(kits, [{ id: PLANT_KITS.shrub, placements: resized(placements, factor) }], { ...SHRUB_RANGES(), meshRange: Math.min(meshRange, PLANT_LOD.shrubMesh) });
}

function modulesAlong(run) {
  const step = PLANT_SIZES.hedgeLength - PLANT_SIZES.hedgeOverlap;
  return run.slice(1).flatMap((to, index) => {
    const from = run[index];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const count = Math.max(1, Math.ceil(length / step));
    const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
    return Array.from({ length: count }, (_, slot) => {
      const share = (slot + 0.5) / count;
      return { x: from[0] + (to[0] - from[0]) * share, z: from[1] + (to[1] - from[1]) * share, yaw };
    });
  });
}

export function plantHedges(kits, runs) {
  const kit = kits[PLANT_KITS.hedge];
  const modules = runs.flatMap(modulesAlong);
  if (modules.length === 0) return [];
  const leaves = { geometry: kit.meshes.leaves, material: leafMaterial(kit, MESH_ONLY), tinted: false, loaded: true };
  return [placeInstances([leaves], modules, { castShadow: PLANT_LOD.hedgeShadow, range: PLANT_LOD.hedgeFar, shadowReach: CITY.hedgeShadowReach ?? SKY.shadowRange })];
}

export function plantWoods(kits, placements, meshRange, look = undefined) {
  const ids = [...new Set(placements.map((item) => item.look.kit))].filter((id) => kits[id]);
  const groups = ids.map((id) => ({ id, placements: resized(placements.filter((item) => item.look.kit === id), PLANT_SIZES.streetScale) }));
  return plantSet(kits, groups, { meshRange, far: PLANT_LOD.treeFar, look });
}
