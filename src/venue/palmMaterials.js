import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { MESH_ONLY, leafMaterial } from "../city/plantMaterials.js";
import { LOW_SHADE, PALM_BARKS, PALM_TEXTURES } from "./palmLeafConfig.js";

function texture(path, colorSpace, repeat = false) {
  const image = new THREE.TextureLoader().load(path);
  image.colorSpace = colorSpace;
  image.anisotropy = PALM_TEXTURES.anisotropy;
  if (repeat) image.wrapT = THREE.RepeatWrapping;
  return image;
}

const detailed = QUALITY.id !== "low";

export function palmMaterials() {
  const { leaves, leavesNormal, bark, barkNormal } = PALM_TEXTURES;
  const relief = new THREE.Vector2(PALM_BARKS.relief, PALM_BARKS.relief);
  const textures = { leaves: texture(leaves, THREE.SRGBColorSpace), ...(detailed ? { leavesNormal: texture(leavesNormal, THREE.NoColorSpace) } : {}) };
  const materials = {
    leaves: leafMaterial({ textures }, MESH_ONLY, { edgeOn: false }),
    trunks: new THREE.MeshStandardMaterial({ map: texture(bark, THREE.SRGBColorSpace, true), ...(detailed ? { normalMap: texture(barkNormal, THREE.NoColorSpace, true), normalScale: relief } : {}), vertexColors: true, roughness: PALM_BARKS.roughness }),
  };
  if (!detailed) Object.entries(LOW_SHADE).forEach(([part, shade]) => materials[part].color.setScalar(shade));
  return materials;
}
