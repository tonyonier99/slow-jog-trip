import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MODELS } from "./cityConfig.js";
import { smallerPath } from "../quality.js";

function standing(parts, { scale, turn }) {
  const box = new THREE.Box3();
  parts.forEach(({ geometry }) => {
    geometry.rotateY(turn).scale(scale, scale, scale);
    geometry.computeBoundingBox();
    box.union(geometry.boundingBox);
  });
  const center = box.getCenter(new THREE.Vector3());
  parts.forEach(({ geometry }) => geometry.translate(-center.x, -box.min.y, -center.z));
  return parts;
}

async function loadParts(loader, name, spec) {
  const gltf = await loader.loadAsync(smallerPath(`${MODELS.folder}/${name}/${spec.file}.gltf`, "models"));
  const parts = [];
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((node) => {
    if (node.isMesh) parts.push({ geometry: node.geometry.clone().applyMatrix4(node.matrixWorld), material: node.material, tinted: false, loaded: true });
  });
  if (parts.length === 0) throw new Error(`模型 ${name} 裡沒有可用的網格`);
  return standing(parts, spec);
}

export async function loadModels() {
  const loader = new GLTFLoader();
  const names = Object.keys(MODELS.use);
  const loaded = await Promise.all(names.map((name) => loadParts(loader, name, MODELS.use[name]).catch(() => null)));
  return Object.fromEntries(names.map((name, index) => [MODELS.use[name].as, loaded[index]]).filter(([, parts]) => parts));
}
