import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CITY } from "./cityConfig.js";
import { QUALITY } from "../quality.js";
import { splitIntoTiles } from "./tileSplit.js";

const trianglesOf = (geometry) => (geometry.index ? geometry.index.count : geometry.getAttribute("position").count) / 3;

const plainOwn = (node) => !Object.prototype.hasOwnProperty.call(node, "onBeforeRender") && !Object.prototype.hasOwnProperty.call(node, "onBeforeShadow");

const keptWhole = (node, setting) => (setting.keepWhole ?? []).includes(node.material.type);

function eligible(node, setting) {
  return node.isMesh && !node.isInstancedMesh && !node.isSkinnedMesh && !Array.isArray(node.material) && !keptWhole(node, setting) && plainOwn(node) && node.geometry.getAttribute("position") && !node.geometry.morphAttributes.position && node.geometry.groups.length <= 1 && node.geometry.drawRange.count === Infinity && trianglesOf(node.geometry) >= setting.minTriangles;
}

function withSmallMerged(tiles, mesh, minPiece) {
  const small = minPiece ? tiles.children.filter((piece) => trianglesOf(piece.geometry) < minPiece) : [];
  if (small.length < 2) return tiles;
  const merged = new THREE.Mesh(mergeGeometries(small.map((piece) => piece.geometry)), mesh.material);
  merged.castShadow = mesh.castShadow;
  merged.receiveShadow = mesh.receiveShadow;
  small.forEach((piece) => {
    tiles.remove(piece);
    piece.geometry.dispose();
  });
  tiles.add(merged);
  return tiles;
}

function tiledCopy(mesh, size, minPiece) {
  const split = splitIntoTiles(mesh, size);
  if (split === mesh) return null;
  const tiles = withSmallMerged(split, mesh, minPiece);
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
    const tiles = tiledCopy(mesh, setting.size, setting.minPiece);
    if (!tiles) return;
    const parent = mesh.parent;
    parent.add(tiles);
    parent.remove(mesh);
    mesh.geometry.dispose();
  });
  return root;
}
