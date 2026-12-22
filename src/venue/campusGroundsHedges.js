import * as THREE from "three";
import { MESH_ONLY, leafMaterial } from "../city/plantMaterials.js";
import { PLANT_KITS } from "../city/treeConfig.js";
import { QUALITY } from "../quality.js";
import { boxHedgeMeshes } from "./campusBoxHedges.js";
import { siteHedges } from "./campusGatePlan.js";
import { leafCardMesh } from "./leafCards.js";
import { crownMeshes } from "./crownCards.js";
import { modulesAlong } from "./landmarkGreens.js";

// 規則見 docs/技術規範.md 第 9 節第 37 條。
const UP = new THREE.Vector3(0, 1, 0);
// 見 docs/技術規範.md 第 9 節第 130 條「綠籬換色」：一段綠籬可帶 tint（材質顏色，沒寫照舊綠色），同 tint 同高的併成一次繪製。
// 見 docs/技術規範.md 第 9 節第 182 條「爬藤幕」。
const NO_STRETCH = Object.freeze([1, 1, 1]);
const keyOf = ({ lift, scale, tint = null, stretch = NO_STRETCH }) => `${(lift / (scale * stretch[1])).toFixed(2)}|${tint ?? ""}`;
const sizedModules = ({ line, scale, stretch = NO_STRETCH }) => modulesAlong(line, scale * stretch[0]).map((spot) => ({ ...spot, size: stretch.map((share) => share * scale) }));

function tinted(kit, tint) {
  const material = leafMaterial(kit, MESH_ONLY);
  if (tint !== "") material.color.setHex(Number(tint));
  return material;
}

function hedgeMesh(kit, key, spots) {
  const [lift, tint] = key.split("|");
  const mesh = new THREE.InstancedMesh(kit.meshes.leaves.clone().translate(0, Number(lift), 0), tinted(kit, tint), spots.length);
  spots.forEach(({ x, z, yaw, size }, index) => {
    mesh.setMatrixAt(index, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(UP, yaw), new THREE.Vector3(...size)));
  });
  mesh.receiveShadow = true;
  mesh.computeBoundingSphere();
  return mesh;
}

// 見 docs/技術規範.md 第 9 節第 182 條「葉叢卡片」。
export function siteHedgeMeshes(site, plants) {
  const kit = plants?.[PLANT_KITS.hedge];
  const all = siteHedges(site);
  const runs = all.filter(({ box }) => !box);
  const carded = all.filter(({ box, cards }) => box && cards);
  const leafy = Boolean(kit) && QUALITY.id !== "low";
  const boxes = boxHedgeMeshes(all, leafy);
  if (!leafy) return boxes;
  const cards = carded.length > 0 ? [leafCardMesh(carded, kit)] : [];
  // 見 docs/技術規範.md 第 9 節第 187 條「雨豆樹」（site.crowns，沒設照舊）。
  return [...boxes, ...cards, ...crownMeshes(site.crowns ?? [], kit), ...[...new Set(runs.map(keyOf))].map((key) => hedgeMesh(kit, key, runs.filter((run) => keyOf(run) === key).flatMap(sizedModules)))];
}
