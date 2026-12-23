import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { dropPixels } from "../leanMemory.js";

const TEXTURE_DIR = `assets/textures/${QUALITY.textures.folder}`;
const TRANSCODER_PATH = "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/libs/basis/";
const TRANSCODERS = 2;
const IDLE_MS = 3000;
const SLOTS = Object.freeze({
  map: Object.freeze(["diff", THREE.SRGBColorSpace]),
  normalMap: Object.freeze(["nor", THREE.NoColorSpace]),
  roughnessMap: Object.freeze(["rough", THREE.NoColorSpace]),
});

const COMPRESSED_FILES = Object.freeze({ diff: "diff.ktx2", nor: "nor.ktx2", rough: "rough_256.ktx2" });

const JPG_NORMALS = Object.freeze(["grass_004", "grass_006", "ground_102", "house_kit", "painted_concrete", "rubber_004", "tw_small_tile"]);
const plainFile = (id, kind) => (kind === "nor" && JPG_NORMALS.includes(id) ? "nor_444.jpg" : `${kind}.webp`);
const fileOf = (compressed, id, kind) => (compressed ? COMPRESSED_FILES[kind] : plainFile(id, kind));

function dressed(texture, anisotropy, colorSpace) {
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = anisotropy;
  texture.colorSpace = colorSpace;
  return texture;
}

const loaderModule = () => import("three/addons/loaders/KTX2Loader.js");

export const warmTextureLoader = () => (QUALITY.textures.compressed ? loaderModule() : null);

function compressedLoader(renderer) {
  return loaderModule().then(({ KTX2Loader }) => new KTX2Loader().setTranscoderPath(TRANSCODER_PATH).setWorkerLimit(TRANSCODERS).detectSupport(renderer));
}

function fill(holder, loaded, anisotropy, colorSpace) {
  const repeat = holder.repeat.clone();
  holder.copy(loaded);
  holder.repeat.copy(repeat);
  dressed(holder, anisotropy, colorSpace).needsUpdate = true;
}

const GREY = 128;
const CHANNELS = 4;
const failure = (url, error) => new Error(`材質下載失敗：${url}（${error?.message ?? error}）`);

function idleClosing(loader) {
  let busy = 0;
  let timer = 0;
  const ended = () => {
    busy -= 1;
    if (busy === 0) timer = setTimeout(() => loader.workerPool.dispose(), IDLE_MS);
  };
  return (url) => {
    busy += 1;
    clearTimeout(timer);
    return loader.loadAsync(url).finally(ended);
  };
}

function compressedSource(renderer, anisotropy) {
  const loading = compressedLoader(renderer).then(idleClosing);
  return (url, colorSpace) => {
    const texture = dressed(new THREE.CompressedTexture([], 1, 1), anisotropy, colorSpace);
    const fetchNow = () => loading
      .then((fetchPacked) => fetchPacked(url))
      .then((loaded) => fill(texture, loaded, anisotropy, colorSpace), (error) => { throw failure(url, error); });
    return { texture, fetchNow };
  };
}

function plainSource(anisotropy) {
  const loader = new THREE.ImageLoader();
  return (url, colorSpace) => {
    const texture = dressed(new THREE.Texture(), anisotropy, colorSpace);
    const fetchNow = () => loader.loadAsync(url).then((image) => { Object.assign(texture, { image, needsUpdate: true }); }, (error) => { throw failure(url, error); });
    return { texture, fetchNow };
  };
}

async function pixelsOf(url, width, height) {
  const response = await fetch(url);
  if (!response.ok) throw failure(url, response.status);
  const image = await createImageBitmap(await response.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width, height });
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0, width, height);
  image.close();
  return context.getImageData(0, 0, width, height).data;
}

function stackSource({ color, mask, size, layers, colorSpace = THREE.SRGBColorSpace }, anisotropy) {
  const data = new Uint8Array(size * size * layers * CHANNELS).fill(GREY);
  const texture = new THREE.DataArrayTexture(data, size, size, layers);
  Object.assign(texture, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, colorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy, needsUpdate: true });
  const tall = size * layers;
  const fetchNow = () => Promise.all([pixelsOf(color, size, tall), mask ? pixelsOf(mask, size, tall) : null]).then(([rgb, alpha]) => {
    for (let row = 0; row < tall; row += 1) {
      const layer = Math.floor(row / size);
      const target = (layer * size + (size - 1 - (row % size))) * size * CHANNELS;
      const from = row * size * CHANNELS;
      data.set(rgb.subarray(from, from + size * CHANNELS), target);
      if (alpha) for (let column = 0; column < size; column += 1) data[target + column * CHANNELS + CHANNELS - 1] = alpha[from + column * CHANNELS];
    }
    if (QUALITY.lean) texture.onUpdate = dropPixels;
    texture.needsUpdate = true;
  });
  return { texture, fetchNow };
}

function createQueue(waits) {
  const waiting = new Map();
  const started = [];
  let open = !waits;
  const begin = (fetchNow) => started.push(fetchNow());
  return Object.freeze({
    add({ texture, fetchNow }) {
      if (open) begin(fetchNow);
      else waiting.set(texture.source, fetchNow);
      return texture;
    },
    start(sources) {
      const wanted = [...waiting].filter(([source]) => sources.has(source));
      wanted.forEach(([source, fetchNow]) => {
        waiting.delete(source);
        begin(fetchNow);
      });
    },
    startAll() {
      open = true;
      this.start(new Set(waiting.keys()));
    },
    arrived: () => Promise.all(started),
  });
}

export function createTextureBank(anisotropy, renderer = null, { waits = false } = {}) {
  const compressed = QUALITY.textures.compressed && renderer !== null;
  const plain = plainSource(anisotropy);
  const packed = compressed ? compressedSource(renderer, anisotropy) : plain;
  const sourceOf = (url) => (url.endsWith(".ktx2") ? packed : plain);
  const kept = new Map();
  const queue = createQueue(waits);
  const keep = (key, make) => {
    if (!kept.has(key)) kept.set(key, make());
    return kept.get(key);
  };
  const load = (id, [kind, colorSpace]) => queue.add(packed(`${TEXTURE_DIR}/${id}_${fileOf(compressed, id, kind)}`, colorSpace));
  return Object.freeze({
    set: (id) => keep(id, () => Object.freeze(Object.fromEntries(Object.entries(SLOTS).map(([slot, kind]) => [slot, load(id, kind)])))),
    files: (urls) => Object.fromEntries(Object.entries(urls).map(([slot, url]) => [slot, keep(`${slot === "map" ? "map" : "data"}:${url}`, () => queue.add(sourceOf(url)(url, SLOTS[slot][1])))])),
    single: (url) => keep(url, () => Object.assign(queue.add(plain(url, THREE.SRGBColorSpace)), { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping })),
    tiled: (url) => keep(url, () => queue.add(plain(url, THREE.NoColorSpace))),
    stack: (spec) => keep(spec.color, () => queue.add(stackSource(spec, anisotropy))),
    start: (textures) => queue.start(new Set(textures.map(({ source: held }) => held))),
    startAll: queue.startAll.bind(queue),
    arrived: queue.arrived,
  });
}
