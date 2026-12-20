import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createFoliageMaterial } from "../city/foliage.js";
import { BOX_HEDGE } from "./campusGroundsConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 133 條「修剪矮籬」：綠籬帶 box（寬、高）時畫成方正平頂的長方塊，表面用既有灌木葉貼圖（city/foliage.js），同色併成一次繪製。
const keyOf = ({ tint }) => String(tint ?? "");

function segmentBox([x0, z0], [x1, z1], { width, height }) {
  const length = Math.hypot(x1 - x0, z1 - z0);
  const box = new THREE.BoxGeometry(length, height, width);
  const yaw = Math.atan2(-(z1 - z0), x1 - x0);
  return box.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((x0 + x1) / 2, height / 2, (z0 + z1) / 2), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(1, 1, 1)));
}

const grown = ({ width, height }, by) => ({ width: width + by * 2, height: height + by });

function mergedBoxes(runs, by) {
  return mergeGeometries(runs.flatMap(({ line, box }) => line.slice(1).map((to, index) => segmentBox(line[index], to, grown(box, by)))));
}

function boxMeshes(runs) {
  const { shell, core } = BOX_HEDGE;
  const tint = new THREE.Color(runs[0].tint ?? BOX_HEDGE.tint);
  const leaves = createFoliageMaterial();
  leaves.color.copy(tint);
  const solid = new THREE.Mesh(mergedBoxes(runs, 0), new THREE.MeshStandardMaterial({ color: tint.clone().multiplyScalar(core.shade), roughness: core.roughness }));
  const outer = new THREE.Mesh(mergedBoxes(runs, shell), leaves);
  solid.castShadow = true;
  [solid, outer].forEach((mesh) => { mesh.receiveShadow = true; });
  return [solid, outer];
}

export function boxHedgeMeshes(runs) {
  const boxed = runs.filter(({ box }) => box);
  return [...new Set(boxed.map(keyOf))].flatMap((key) => boxMeshes(boxed.filter((run) => keyOf(run) === key)));
}
