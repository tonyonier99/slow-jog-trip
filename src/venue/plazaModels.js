// 規則見 docs/技術規範.md 第 9 節第 90 條（廣場長椅、垃圾桶、花缽改用模型檔；同一場地同一模型同一材質一次繪製，場地的 LOD 一起收）。
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { smallerPath } from "../quality.js";
import { PLAZA_MODELS } from "./campusPlazaConfig.js";

const UP = new THREE.Vector3(0, 1, 0);
const shared = { parts: null };

function grounded(parts) {
  const box = new THREE.Box3();
  parts.forEach(({ geometry }) => {
    geometry.computeBoundingBox();
    box.union(geometry.boundingBox);
  });
  const centre = box.getCenter(new THREE.Vector3());
  return parts.map(({ geometry, material }) => ({ geometry: geometry.translate(-centre.x, -box.min.y, -centre.z), material }));
}

async function loadKind(loader, { file, scale }) {
  const gltf = await loader.loadAsync(smallerPath(`${PLAZA_MODELS.folder}/${file}.gltf`, "models"));
  gltf.scene.updateMatrixWorld(true);
  const parts = [];
  gltf.scene.traverse((node) => {
    if (node.isMesh) parts.push({ geometry: node.geometry.clone().applyMatrix4(node.matrixWorld).scale(scale, scale, scale), material: node.material });
  });
  if (parts.length === 0) throw new Error(`廣場模型 ${file} 裡沒有可用的網格`);
  return grounded(parts);
}

function partsReady() {
  const loader = new GLTFLoader();
  const kinds = Object.entries(PLAZA_MODELS.kinds);
  shared.parts ??= Promise.all(kinds.map(async ([kind, spec]) => [kind, await loadKind(loader, spec)])).then(Object.fromEntries);
  return shared.parts;
}

const spotOf = (item) => (Array.isArray(item) ? { at: item, yaw: 0 } : item);

function instanced({ geometry, material }, spots) {
  const mesh = new THREE.InstancedMesh(geometry, material, spots.length);
  const matrix = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  spots.forEach(({ at, yaw }, index) => mesh.setMatrixAt(index, matrix.compose(new THREE.Vector3(at[0], 0, at[1]), turn.setFromAxisAngle(UP, yaw), new THREE.Vector3(1, 1, 1))));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.computeBoundingSphere();
  return mesh;
}

export const modelledKinds = () => Object.keys(PLAZA_MODELS.kinds);

export function plazaModelGroup(site) {
  const group = new THREE.Group();
  const used = modelledKinds().filter((kind) => (site[kind] ?? []).length > 0);
  if (used.length === 0) return group;
  partsReady().then((parts) => used.forEach((kind) => parts[kind].forEach((part) => group.add(instanced(part, site[kind].map(spotOf))))));
  return group;
}
