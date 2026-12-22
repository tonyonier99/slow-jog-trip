import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createFoliageMaterial } from "../city/foliage.js";
import { BOX_HEDGE } from "./campusGroundsConfig.js";
import { LEAF_CARD_STYLES } from "./leafCardConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 133 條「修剪矮籬」：綠籬帶 box（寬、高）時畫成方正平頂的長方塊，表面用既有灌木葉貼圖（city/foliage.js），同色併成一次繪製。
// 見 docs/技術規範.md 第 9 節第 182 條「葉叢卡片」。
const keyOf = (carded) => ({ tint, cards }) => `${tint ?? ""}|${carded && cards ? cards : ""}`;

// 見 docs/技術規範.md 第 9 節第 182 條「爬藤幕」；第 175 條「第三輪：前廣場」：overlap 是每段兩端多出的長度，補弧形綠籬外側的缺角，沒設照舊。
function segmentBox([x0, z0], [x1, z1], { width, height, lift = 0, overlap = 0 }) {
  const length = Math.hypot(x1 - x0, z1 - z0) + 2 * overlap;
  const box = new THREE.BoxGeometry(length, height, width);
  const yaw = Math.atan2(-(z1 - z0), x1 - x0);
  return box.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((x0 + x1) / 2, lift + height / 2, (z0 + z1) / 2), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(1, 1, 1)));
}

const grown = ({ width, height, lift = 0, overlap = 0 }, by) => ({ overlap, width: width + by * 2, height: height + by * (lift > 0 ? 2 : 1), lift: lift > 0 ? lift - by : 0 });

function mergedBoxes(runs, by) {
  return mergeGeometries(runs.flatMap(({ line, box }) => line.slice(1).map((to, index) => segmentBox(line[index], to, grown(box, by)))));
}

function shellMesh(runs, tint) {
  const leaves = createFoliageMaterial();
  leaves.color.copy(tint);
  const outer = new THREE.Mesh(mergedBoxes(runs, BOX_HEDGE.shell), leaves);
  outer.receiveShadow = true;
  return outer;
}

function boxMeshes(runs, style) {
  const { core } = BOX_HEDGE;
  const tint = new THREE.Color(runs[0].tint ?? BOX_HEDGE.tint);
  const solid = new THREE.Mesh(mergedBoxes(runs, 0), new THREE.MeshStandardMaterial({ color: tint.clone().multiplyScalar(style?.core ?? core.shade), roughness: core.roughness }));
  solid.castShadow = true;
  solid.receiveShadow = true;
  return style ? [solid] : [solid, shellMesh(runs, tint)];
}

export function boxHedgeMeshes(runs, carded) {
  const boxed = runs.filter(({ box }) => box);
  const key = keyOf(carded);
  return [...new Set(boxed.map(key))].flatMap((found) => {
    const group = boxed.filter((run) => key(run) === found);
    const style = carded && group[0].cards ? LEAF_CARD_STYLES[group[0].cards] : null;
    return style?.core === 0 ? [] : boxMeshes(group, style);
  });
}
