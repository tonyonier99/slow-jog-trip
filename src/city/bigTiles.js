// CITY.bigTiles（{ size, minTriangles, tiers }）：整張圖一塊的大網格（地面、路面、電線）切成每 size 公尺一塊，鏡頭外的塊被視錐剔除；
// 只在 tiers 列的畫質切，沒設定照舊。見 docs/技術規範.md 第 9 節第 135 條。
import { CITY } from "./cityConfig.js";
import { QUALITY } from "../quality.js";
import { splitIntoTiles } from "./tileSplit.js";

const trianglesOf = (geometry) => (geometry.index ? geometry.index.count : geometry.getAttribute("position").count) / 3;

const plainOwn = (node) => !Object.prototype.hasOwnProperty.call(node, "onBeforeRender") && !Object.prototype.hasOwnProperty.call(node, "onBeforeShadow");

function eligible(node, setting) {
  return node.isMesh && !node.isInstancedMesh && !node.isSkinnedMesh && !Array.isArray(node.material) && plainOwn(node) && node.geometry.getAttribute("position") && !node.geometry.morphAttributes.position && node.geometry.groups.length <= 1 && node.geometry.drawRange.count === Infinity && trianglesOf(node.geometry) >= setting.minTriangles;
}

function tiledCopy(mesh, size) {
  const tiles = splitIntoTiles(mesh, size);
  if (tiles === mesh) return null;
  tiles.position.copy(mesh.position);
  tiles.quaternion.copy(mesh.quaternion);
  tiles.scale.copy(mesh.scale);
  tiles.name = mesh.name;
  tiles.children.forEach((piece) => {
    piece.renderOrder = mesh.renderOrder;
    piece.frustumCulled = mesh.frustumCulled;
    piece.layers.mask = mesh.layers.mask;
    piece.userData = { ...mesh.userData };
  });
  return tiles;
}

export function tileBigMeshes(root) {
  const setting = CITY.bigTiles;
  if (!setting || !setting.tiers.includes(QUALITY.id)) return root;
  const found = [];
  root.traverse((node) => {
    if (eligible(node, setting)) found.push(node);
  });
  found.forEach((mesh) => {
    const tiles = tiledCopy(mesh, setting.size);
    if (!tiles) return;
    const parent = mesh.parent;
    parent.add(tiles);
    parent.remove(mesh);
    mesh.geometry.dispose();
  });
  return root;
}
