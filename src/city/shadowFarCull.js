// 規則見 docs/技術規範.md 第 9 節第 147 條：CITY.shadowFar（{ reach, biggest, keep }）讓離玩家水平距離（扣掉包圍半徑）超過 reach 的靜態網格不投影；
// 包圍半徑超過 biggest 的大網格與 keep 列名的網格不動；沒設定回傳 null、什麼都不改。
import * as THREE from "three";

function eligible(node, setting) {
  return node.isMesh && !node.isInstancedMesh && !node.isSkinnedMesh && node.castShadow && Boolean(node.geometry.getAttribute("position")) && !setting.keep.includes(node.name);
}

function worldSphere(node) {
  if (!node.geometry.boundingSphere) node.geometry.computeBoundingSphere();
  return node.geometry.boundingSphere.clone().applyMatrix4(node.matrixWorld);
}

export function farShadowCull(root, setting) {
  if (!setting) return null;
  root.updateMatrixWorld(true);
  const casters = [];
  root.traverse((node) => {
    if (!eligible(node, setting)) return;
    const sphere = worldSphere(node);
    if (sphere.radius <= setting.biggest) casters.push({ node, x: sphere.center.x, z: sphere.center.z, radius: sphere.radius });
  });
  const marker = new THREE.Group();
  marker.name = "shadow-far-cull";
  marker.userData.rebuild = (center) => {
    casters.forEach(({ node, x, z, radius }) => {
      node.castShadow = Math.hypot(x - center.x, z - center.z) - radius <= setting.reach;
    });
  };
  return marker;
}
