import * as THREE from "three";
import { MESH_ONLY, leafMaterial } from "../city/plantMaterials.js";
import { PLANT_KITS } from "../city/treeConfig.js";
import { QUALITY } from "../quality.js";
import { boxHedgeMeshes } from "./campusBoxHedges.js";
import { siteHedges } from "./campusGatePlan.js";
import { modulesAlong } from "./landmarkGreens.js";

// 規則見 docs/技術規範.md 第 9 節第 37 條。
const UP = new THREE.Vector3(0, 1, 0);
// 見 docs/技術規範.md 第 9 節第 130 條「綠籬換色」：一段綠籬可帶 tint（材質顏色，沒寫照舊綠色），同 tint 同高的併成一次繪製。
const keyOf = ({ lift, scale, tint = null }) => `${(lift / scale).toFixed(2)}|${tint ?? ""}`;

function tinted(kit, tint) {
  const material = leafMaterial(kit, MESH_ONLY);
  if (tint !== "") material.color.setHex(Number(tint));
  return material;
}

function hedgeMesh(kit, key, spots) {
  const [lift, tint] = key.split("|");
  const mesh = new THREE.InstancedMesh(kit.meshes.leaves.clone().translate(0, Number(lift), 0), tinted(kit, tint), spots.length);
  spots.forEach(({ x, z, yaw, scale }, index) => {
    mesh.setMatrixAt(index, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(UP, yaw), new THREE.Vector3(scale, scale, scale)));
  });
  mesh.receiveShadow = true;
  mesh.computeBoundingSphere();
  return mesh;
}

export function siteHedgeMeshes(site, plants) {
  const kit = plants?.[PLANT_KITS.hedge];
  const all = siteHedges(site);
  const runs = all.filter(({ box }) => !box);
  const boxes = boxHedgeMeshes(all);
  if (!kit || QUALITY.id === "low" || runs.length === 0) return boxes;
  return [...boxes, ...[...new Set(runs.map(keyOf))].map((key) => hedgeMesh(kit, key, runs.filter((run) => keyOf(run) === key).flatMap(({ line, scale }) => modulesAlong(line, scale))))];
}
