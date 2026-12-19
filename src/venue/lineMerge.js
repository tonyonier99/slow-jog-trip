// 規則見 docs/技術規範.md 第 9 節第 85 條（CITY.mergeLines：場上各組地面細線依繪製順序併成一次繪製；在 LOD 底下或有位移的不併）。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CITY } from "../city/cityConfig.js";
import { lineMesh } from "./thinLines.js";

const LINE_KEY = "venue-thin-line";
const ATTRIBUTES = Object.freeze(["position", "normal", "uv", "across"]);

function underLod(mesh) {
  for (let node = mesh.parent; node; node = node.parent) if (node.isLOD) return true;
  return false;
}

const isLine = (mesh) => mesh.isMesh && mesh.material?.customProgramCacheKey?.() === LINE_KEY && !underLod(mesh) && mesh.matrixWorld.equals(new THREE.Matrix4());

function painted(mesh) {
  const source = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
  const geometry = new THREE.BufferGeometry();
  ATTRIBUTES.forEach((name) => geometry.setAttribute(name, source.getAttribute(name)));
  const count = source.getAttribute("position").count;
  const own = source.getAttribute("color");
  const tint = mesh.material.color;
  const colors = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) colors.set(own ? [own.getX(index) * tint.r, own.getY(index) * tint.g, own.getZ(index) * tint.b] : [tint.r, tint.g, tint.b], index * 3);
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function mergedOf(meshes) {
  const merged = mergeGeometries(meshes.map(painted));
  if (!merged) return null;
  const first = meshes[0];
  const mesh = lineMesh({ mesh: (material) => new THREE.Mesh(merged, material) }, 0xffffff, { roughness: first.material.roughness, order: first.renderOrder, opacity: first.material.opacity });
  mesh.material.vertexColors = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function mergeSceneLines(scene) {
  if (!CITY.mergeLines) return;
  scene.updateMatrixWorld(true);
  const found = [];
  scene.traverse((node) => {
    if (isLine(node) && ATTRIBUTES.every((name) => node.geometry.getAttribute(name))) found.push(node);
  });
  // 規則見 docs/技術規範.md 第 9 節第 109 條：透明度不同的線（lineFade）分開併，各自保留透明度。
  const keyOf = (mesh) => `${mesh.renderOrder}|${mesh.material.opacity}`;
  const byOrder = found.reduce((map, mesh) => map.set(keyOf(mesh), [...(map.get(keyOf(mesh)) ?? []), mesh]), new Map());
  byOrder.forEach((meshes) => {
    if (meshes.length < 2) return;
    const mesh = mergedOf(meshes);
    if (!mesh) return;
    meshes.forEach((line) => line.parent.remove(line));
    scene.add(mesh);
  });
}
