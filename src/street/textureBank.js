import * as THREE from "three";
import { QUALITY } from "../quality.js";

const TEXTURE_DIR = `assets/textures/${QUALITY.textures.folder}`;
const TRANSCODER_PATH = "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/libs/basis/";
const SLOTS = Object.freeze({
  map: Object.freeze(["diff", THREE.SRGBColorSpace]),
  normalMap: Object.freeze(["nor", THREE.NoColorSpace]),
  roughnessMap: Object.freeze(["rough", THREE.NoColorSpace]),
});

function dressed(texture, anisotropy, colorSpace) {
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = anisotropy;
  texture.colorSpace = colorSpace;
  return texture;
}

function compressedLoader(renderer) {
  return import("three/addons/loaders/KTX2Loader.js").then(({ KTX2Loader }) => new KTX2Loader().setTranscoderPath(TRANSCODER_PATH).detectSupport(renderer));
}

function fill(holder, loaded, anisotropy, colorSpace) {
  const repeat = holder.repeat.clone();
  holder.copy(loaded);
  holder.repeat.copy(repeat);
  dressed(holder, anisotropy, colorSpace).needsUpdate = true;
}

function compressedSource(renderer, anisotropy) {
  const ready = compressedLoader(renderer);
  return (url, colorSpace) => {
    const holder = dressed(new THREE.CompressedTexture([], 1, 1), anisotropy, colorSpace);
    const failed = (error) => {
      throw new Error(`材質下載失敗：${url}（${error?.message ?? error}）`);
    };
    ready.then((loader) => loader.load(url, (loaded) => fill(holder, loaded, anisotropy, colorSpace), undefined, failed), failed);
    return holder;
  };
}

function plainSource(anisotropy) {
  const loader = new THREE.TextureLoader();
  return (url, colorSpace) => dressed(loader.load(url), anisotropy, colorSpace);
}

export function createTextureBank(anisotropy, renderer = null) {
  const compressed = QUALITY.textures.compressed && renderer !== null;
  const source = compressed ? compressedSource(renderer, anisotropy) : plainSource(anisotropy);
  const extension = compressed ? "ktx2" : "jpg";
  const kept = new Map();
  const load = (id, [kind, colorSpace]) => source(`${TEXTURE_DIR}/${id}_${kind}.${extension}`, colorSpace);
  return Object.freeze({
    set(id) {
      if (!kept.has(id)) kept.set(id, Object.freeze(Object.fromEntries(Object.entries(SLOTS).map(([slot, kind]) => [slot, load(id, kind)]))));
      return kept.get(id);
    },
  });
}
