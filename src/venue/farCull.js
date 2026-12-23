import * as THREE from "three";
import { CITY } from "../city/cityConfig.js";
import { QUALITY } from "../quality.js";

function underLod(mesh) {
  for (let node = mesh.parent; node; node = node.parent) if (node.isLOD) return true;
  return false;
}

function sphereOf(mesh) {
  if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
  return mesh.geometry.boundingSphere.clone().applyMatrix4(mesh.matrixWorld);
}

function topOf(mesh) {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  return mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld).max.y;
}

function smallLow(mesh, look) {
  if (!mesh.isMesh || mesh.isInstancedMesh || mesh.isSkinnedMesh || underLod(mesh)) return null;
  const sphere = sphereOf(mesh);
  return sphere.radius <= look.radius && topOf(mesh) <= look.top ? { mesh, sphere } : null;
}

function candidates(roots, look) {
  const found = [];
  roots.forEach((root) => root.traverse((node) => found.push(smallLow(node, look))));
  return found.filter(Boolean);
}

const beyond = (sphere, center) => Math.hypot(sphere.center.x - center.x, sphere.center.z - center.z) - sphere.radius;

function lodCaster(node, look) {
  if (!node.isMesh || node.isSkinnedMesh || !underLod(node)) return null;
  node.userData.castsShadow ??= node.castShadow;
  if (!node.userData.castsShadow) return null;
  if (node.isInstancedMesh && !node.boundingSphere) node.computeBoundingSphere();
  const sphere = node.isInstancedMesh ? node.boundingSphere.clone().applyMatrix4(node.matrixWorld) : sphereOf(node);
  return sphere.radius <= look.radius && topOf(node) <= look.top ? { mesh: node, sphere } : null;
}

function nearShadows(roots, look, center) {
  roots.forEach((root) => root.traverse((node) => {
    const found = lodCaster(node, look);
    if (found) found.mesh.castShadow = beyond(found.sphere, center) <= look.shadow;
  }));
}

export function lowFarCull(roots) {
  const look = { low: CITY.lowFarCull, high: CITY.highFarCull }[QUALITY.id];
  const group = new THREE.Group();
  if (!look) return group;
  roots.forEach((root) => root.updateMatrixWorld(true));
  const items = candidates(roots, look);
  group.userData.rebuild = (center) => {
    items.forEach(({ mesh, sphere }) => {
      mesh.visible = beyond(sphere, center) <= look.range;
    });
    if (look.shadow) nearShadows(roots, look, center);
  };
  return group;
}
