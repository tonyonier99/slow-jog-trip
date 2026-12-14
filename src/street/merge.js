import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

function collectByMaterial(root) {
  const buckets = new Map();
  root.updateMatrixWorld(true);
  root.traverse((node) => {
    if (!node.isMesh) return;
    const key = `${node.material.uuid}|${node.castShadow}|${node.receiveShadow}`;
    const bucket = buckets.get(key) ?? { material: node.material, castShadow: node.castShadow, receiveShadow: node.receiveShadow, geometries: [] };
    const source = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone();
    bucket.geometries.push(source.applyMatrix4(node.matrixWorld));
    node.geometry.dispose();
    buckets.set(key, bucket);
  });
  return [...buckets.values()];
}

export function mergeByMaterial(root) {
  const merged = new THREE.Group();
  collectByMaterial(root).forEach(({ material, castShadow, receiveShadow, geometries }) => {
    const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    merged.add(mesh);
    geometries.forEach((geometry) => geometry.dispose());
  });
  return merged;
}
