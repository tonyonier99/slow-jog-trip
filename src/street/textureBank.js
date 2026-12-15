import * as THREE from "three";
import { QUALITY } from "../quality.js";

const TEXTURE_DIR = `assets/textures/${QUALITY.textures}`;
const SLOTS = Object.freeze({
  map: Object.freeze(["diff", THREE.SRGBColorSpace]),
  normalMap: Object.freeze(["nor", THREE.NoColorSpace]),
  roughnessMap: Object.freeze(["rough", THREE.NoColorSpace]),
});

export function createTextureBank(anisotropy) {
  const loader = new THREE.TextureLoader();
  const kept = new Map();
  const load = (id, [kind, colorSpace]) => {
    const texture = loader.load(`${TEXTURE_DIR}/${id}_${kind}.jpg`);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = anisotropy;
    texture.colorSpace = colorSpace;
    return texture;
  };
  return Object.freeze({
    set(id) {
      if (!kept.has(id)) kept.set(id, Object.freeze(Object.fromEntries(Object.entries(SLOTS).map(([slot, kind]) => [slot, load(id, kind)]))));
      return kept.get(id);
    },
  });
}
