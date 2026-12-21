import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { QUALITY } from "../quality.js";
import { splitIntoTiles } from "./tileSplit.js";
import { setSpan } from "../drawSpan.js";
import { CITY } from "./cityConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 70 條；第 118 條：CITY.shadowTileSize 讓影子替身切得比 tileSize 細，沒設照舊。
const proxyMaterials = new Map();

const FLIPPED = Object.freeze({ [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide });

function proxyMaterial(side) {
  if (!proxyMaterials.has(side)) proxyMaterials.set(side, new THREE.MeshBasicMaterial({ shadowSide: side, colorWrite: false, depthWrite: false }));
  return proxyMaterials.get(side);
}

const castsPlainly = (mesh) =>
  mesh.isMesh && !mesh.isInstancedMesh && !mesh.isSkinnedMesh && mesh.castShadow && !Array.isArray(mesh.material) && !mesh.customDepthMaterial &&
  mesh.material.alphaTest === 0 && !mesh.material.alphaMap && !mesh.material.transparent && !mesh.material.displacementMap && !mesh.geometry.morphAttributes.position;

function shapeOnly(mesh, root) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", mesh.geometry.getAttribute("position").clone());
  if (mesh.geometry.index) geometry.setIndex(mesh.geometry.index.clone());
  const local = new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(mesh.matrixWorld);
  return geometry.applyMatrix4(local);
}

function sideOf(material) {
  return material.shadowSide ?? FLIPPED[material.side];
}

function shadowOnly(mesh) {
  mesh.onBeforeRender = () => setSpan(mesh.geometry, 0, 0);
  mesh.onBeforeShadow = () => mesh.geometry.setDrawRange(0, Infinity);
  return mesh;
}

const trianglesOf = (geometry) => geometry.getAttribute("position").count / 3;

function cellOf(geometry, cell) {
  geometry.computeBoundingSphere();
  const { x, z } = geometry.boundingSphere.center;
  return `${Math.floor(x / cell)},${Math.floor(z / cell)}`;
}

// CITY.shadowTileMerge（{ below, cell }）：切塊後不到 below 個三角形的小塊，同一個 cell 公尺大格裡的併成一塊（少送幾次投影）；
// 沒設照舊。見 docs/技術規範.md 第 9 節第 154 條「通道東側餘裕」。
function withSmallTilesMerged(split, material) {
  const setting = CITY.shadowTileMerge;
  if (!setting || !split.isGroup) return split;
  const small = split.children.filter((piece) => trianglesOf(piece.geometry) < setting.below);
  const keyed = small.map((piece) => [cellOf(piece.geometry, setting.cell), piece]);
  const byCell = keyed.reduce((found, [key, piece]) => found.set(key, [...(found.get(key) ?? []), piece]), new Map());
  const merged = [...byCell.values()].filter((pieces) => pieces.length > 1).map((pieces) => {
    const mesh = new THREE.Mesh(mergeGeometries(pieces.map((piece) => piece.geometry)), material);
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    pieces.forEach((piece) => split.remove(piece));
    return mesh;
  });
  if (merged.length > 0) split.add(...merged);
  return split;
}

function proxyOf(geometries, side, tiled) {
  const merged = mergeGeometries(geometries.map((geometry) => (geometry.index ? geometry.toNonIndexed() : geometry)));
  const mesh = new THREE.Mesh(merged, proxyMaterial(side));
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  const split = tiled ? withSmallTilesMerged(splitIntoTiles(mesh, CITY.shadowTileSize ?? CITY.tileSize), mesh.material) : mesh;
  split.traverse((node) => {
    if (node.isMesh) shadowOnly(node);
  });
  return split;
}

export function withShadowProxy(group, { tiled = false } = {}) {
  if (!QUALITY.shadows) return group;
  group.updateMatrixWorld(true);
  const casters = [];
  group.traverse((node) => {
    if (castsPlainly(node)) casters.push(node);
  });
  if (casters.length < 2) return group;
  const bySide = casters.reduce((found, mesh) => found.set(sideOf(mesh.material), [...(found.get(sideOf(mesh.material)) ?? []), mesh]), new Map());
  const proxies = [...bySide].map(([side, meshes]) => proxyOf(meshes.map((mesh) => shapeOnly(mesh, group)), side, tiled));
  casters.forEach((mesh) => {
    mesh.castShadow = false;
  });
  group.add(...proxies);
  return group;
}
