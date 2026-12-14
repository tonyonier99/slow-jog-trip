import * as THREE from "three";
import { assignAtlasUvs } from "./atlasUv.js";
import { withGrime } from "./grime.js";
import { mergeByMaterial } from "./merge.js";
import { STREET } from "./streetConfig.js";

const AO_DIR = "assets/street/ao";
const loader = new THREE.TextureLoader();
const atlasTextures = new Map();
const variants = new Map();

function atlasTexture(atlasId) {
  if (!atlasTextures.has(atlasId)) {
    const texture = loader.load(`${AO_DIR}/${atlasId}.jpg`);
    texture.channel = 1;
    texture.colorSpace = THREE.NoColorSpace;
    atlasTextures.set(atlasId, texture);
  }
  return atlasTextures.get(atlasId);
}

function occludedVariant(material, atlasId) {
  if (material.userData.noBake) return material;
  const key = `${material.uuid}|${atlasId}`;
  if (!variants.has(key)) {
    const variant = material.clone();
    if (material.userData.grime) withGrime(variant, material.userData.grime);
    variant.aoMap = atlasTexture(atlasId);
    variant.aoMapIntensity = STREET.occlusionIntensity * (material.userData.occlusionShare ?? 1);
    variants.set(key, variant);
  }
  return variants.get(key);
}

function detachStandalone(group) {
  const found = [];
  group.updateMatrixWorld(true);
  group.traverse((node) => {
    if (node.userData.standalone) found.push(node);
  });
  return found.map((node) => {
    const world = node.matrixWorld.clone();
    node.removeFromParent();
    world.decompose(node.position, node.quaternion, node.scale);
    return node;
  });
}

export function bakedChunk(group, atlasId) {
  const standalone = detachStandalone(group);
  assignAtlasUvs(group, atlasId);
  const merged = mergeByMaterial(group);
  merged.children.forEach((mesh, index) => {
    mesh.name = `${atlasId}__${index}`;
    mesh.userData.atlas = atlasId;
    if (STREET.bakedOcclusion) mesh.material = occludedVariant(mesh.material, atlasId);
  });
  standalone.forEach((node) => merged.add(node));
  return merged;
}
