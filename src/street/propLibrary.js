import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const MODEL_DIR = "assets/models";
const PLANT_FILES = Object.freeze(["potted_plant_01", "potted_plant_02", "potted_plant_04", "calathea_orbifolia_01"]);

async function loadGrounded(loader, file) {
  const { scene: model } = await loader.loadAsync(`${MODEL_DIR}/${file}.glb`);
  const bounds = new THREE.Box3().setFromObject(model);
  model.position.set(-(bounds.min.x + bounds.max.x) / 2, -bounds.min.y, -(bounds.min.z + bounds.max.z) / 2);
  model.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
  });
  const object = new THREE.Group();
  object.add(model);
  return { object, height: bounds.max.y - bounds.min.y };
}

export function loadPlantModels() {
  const loader = new GLTFLoader();
  return Promise.all(PLANT_FILES.map((file) => loadGrounded(loader, file)));
}
