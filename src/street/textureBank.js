import * as THREE from "three";
import { QUALITY } from "../quality.js";

const TEXTURE_DIR = `assets/textures/${QUALITY.textures.folder}`;
const TRANSCODER_PATH = "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/libs/basis/";
const SLOTS = Object.freeze({
  map: Object.freeze(["diff", THREE.SRGBColorSpace]),
  normalMap: Object.freeze(["nor", THREE.NoColorSpace]),
  roughnessMap: Object.freeze(["rough", THREE.NoColorSpace]),
});

// 流暢版的粗糙度圖用 256 的（第 9 節第 223 條）。
const COMPRESSED_FILES = Object.freeze({ diff: "diff.ktx2", nor: "nor.ktx2", rough: "rough_256.ktx2" });

// 這些法線圖太細碎，轉 WebP 會糊掉，讀色度不減半的 jpg；由 tools/make_web_textures.py 核對（第 9 節第 223 條）。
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
  return loaderModule().then(({ KTX2Loader }) => new KTX2Loader().setTranscoderPath(TRANSCODER_PATH).detectSupport(renderer));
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

function compressedSource(renderer, anisotropy) {
  const loading = compressedLoader(renderer);
  return (url, colorSpace) => {
    const texture = dressed(new THREE.CompressedTexture([], 1, 1), anisotropy, colorSpace);
    const fetchNow = () => loading
      .then((loader) => loader.loadAsync(url))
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

// 直條圖集（由上往下 layers 格）讀成貼圖疊；每格上下翻轉，讓 v 往上。color 可為 null（資料圖），mask 進第四個通道。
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
    texture.needsUpdate = true;
  });
  return { texture, fetchNow };
}

// 每張貼圖先登記、開始下載的時機分開管：waits 為真時要等 start 點名（場景用得到的）或 startAll（其餘的）。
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

// 規則見 docs/技術規範.md 第 9 節第 223 條；waits：等場景蓋好才知道要先抓哪些。
export function createTextureBank(anisotropy, renderer = null, { waits = false } = {}) {
  const compressed = QUALITY.textures.compressed && renderer !== null;
  const plain = plainSource(anisotropy);
  const source = compressed ? compressedSource(renderer, anisotropy) : plain;
  const kept = new Map();
  const queue = createQueue(waits);
  const keep = (key, make) => {
    if (!kept.has(key)) kept.set(key, make());
    return kept.get(key);
  };
  const load = (id, [kind, colorSpace]) => queue.add(source(`${TEXTURE_DIR}/${id}_${fileOf(compressed, id, kind)}`, colorSpace));
  return Object.freeze({
    set: (id) => keep(id, () => Object.freeze(Object.fromEntries(Object.entries(SLOTS).map(([slot, kind]) => [slot, load(id, kind)])))),
    // 指定網址的一組（map、normalMap、roughnessMap）；副檔名跟著畫質：精緻 jpg／webp，流暢 ktx2。
    files: (urls) => Object.fromEntries(Object.entries(urls).map(([slot, url]) => [slot, keep(`${slot === "map" ? "map" : "data"}:${url}`, () => queue.add(source(url, SLOTS[slot][1])))])),
    // 單張圖（圖集）：不重複鋪、照原圖方向。
    single: (url) => keep(url, () => Object.assign(queue.add(plain(url, THREE.SRGBColorSpace)), { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping })),
    // 資料圖（不是顏色）、重複鋪。
    tiled: (url) => keep(url, () => queue.add(plain(url, THREE.NoColorSpace))),
    stack: (spec) => keep(spec.color, () => queue.add(stackSource(spec, anisotropy))),
    start: (textures) => queue.start(new Set(textures.map(({ source: held }) => held))),
    startAll: queue.startAll.bind(queue),
    arrived: queue.arrived,
  });
}
