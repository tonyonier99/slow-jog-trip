// 規則見 docs/技術規範.md 第 9 節第 63 條（流暢版：場邊立體小零件遠了就不畫）。
import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { FAR_DETAIL } from "./surroundConfig.js";

export function nearOnly(group) {
  if (QUALITY.id !== "low" || group.children.length === 0) return group;
  const box = new THREE.Box3().setFromObject(group);
  const centre = box.getCenter(new THREE.Vector3());
  const reach = Math.hypot(box.max.x - box.min.x, box.max.z - box.min.z) / 2;
  group.position.set(-centre.x, 0, -centre.z);
  const lod = new THREE.LOD();
  lod.position.set(centre.x, 0, centre.z);
  lod.addLevel(new THREE.Group().add(group), 0);
  lod.addLevel(new THREE.Object3D(), FAR_DETAIL.lowView + reach);
  return lod;
}
