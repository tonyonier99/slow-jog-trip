import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { loadPacked } from "../packedFile.js";
import { smallerPath } from "../quality.js";
import { POST, SKY } from "./streetConfig.js";

const DAY_SKY = smallerPath("assets/sky/kloofendal_48d_partly_cloudy_puresky.hdr", "sky");
const LOW_SUN_SKY = smallerPath("assets/sky/kloppenheim_06_puresky_2k.hdr", "sky");
const DAWN_SKY = smallerPath("assets/sky/kiara_1_dawn_2k.hdr", "sky");

const CITY_GLOW = Object.freeze({ color: Object.freeze([0.9, 0.72, 0.52]), strength: 1.2, fade: 0.08, knee: 1.2 });

export const TIMES = Object.freeze({
  morning: Object.freeze({ sky: DAWN_SKY, background: 0.6, environment: 1.25, exposure: 1.02, sunColor: 0xffb48c, sunIntensity: 2.5, sunShadow: true, sunOffset: Object.freeze([21, 6, 34]), fogColor: 0xcdb7c4, haze: 0.6, emissive: 1.6, look: POST.looks.soft, lamps: 20, lampLook: "round", windows: 0.25, windowSpill: 0.25 }),
  day: Object.freeze({ sky: DAY_SKY, background: 2.2, vivid: 1.8, environment: 2.1, fill: 0.79, exposure: 0.82, sunColor: 0xfff0d6, sunIntensity: 9.7, sunShadow: true, sunOffset: Object.freeze([31, 40, 21]), fogColor: 0xc9d6e2, haze: 1, emissive: 1, look: POST.looks.clearDay, lamps: 0, lampLook: "round", windows: 0, windowSpill: 0 }),
  night: Object.freeze({ sky: LOW_SUN_SKY, cityGlow: CITY_GLOW, background: 0.02, environment: 0.08, exposure: 1.3, sunColor: 0x8fa6d6, sunIntensity: 0.6, sunShadow: false, sunOffset: Object.freeze([-18, 42, 26]), fogColor: 0x0b0d14, haze: 1, emissive: 7, look: POST.looks.soft, lamps: 260, lampLook: "aimed", windows: 1, windowSpill: 0.12 }),
});

const SUN_DISC_CAP = 12;
const CHANNELS = 4;
const ALPHA = 3;
const loader = new HDRLoader();

const GROUNDS = Object.freeze({
  [DAY_SKY]: Object.freeze([0.42, 0.4, 0.37]),
  [LOW_SUN_SKY]: Object.freeze([0.4, 0.35, 0.3]),
  [DAWN_SKY]: Object.freeze([0.2, 0.17, 0.19]),
});
const GROUND_FADE = Object.freeze([0.51, 0.56]);

function groundShare(row, height) {
  const [from, to] = GROUND_FADE.map((share) => share * height);
  return THREE.MathUtils.smoothstep(row, from, to);
}

const HORIZON_ROW = 0.5;

function glowRows(height, glow) {
  if (!glow) return null;
  return Array.from({ length: height }, (_, row) => {
    const rise = Math.max(0, HORIZON_ROW * height - row) / height;
    const weight = glow.strength * Math.exp(-rise / glow.fade);
    return glow.color.map((channel) => channel * weight);
  });
}

function lifted(half, add, knee) {
  const sky = THREE.DataUtils.fromHalfFloat(half);
  return THREE.DataUtils.toHalfFloat(sky / (1 + sky / knee) + add);
}

function preparedSky(halfFloats, width, height, ground, glow) {
  const cap = THREE.DataUtils.toHalfFloat(SUN_DISC_CAP);
  const groundHalf = ground.map((value) => THREE.DataUtils.toHalfFloat(value));
  const rowShare = Array.from({ length: height }, (_, row) => groundShare(row, height));
  const lift = glowRows(height, glow);
  return halfFloats.map((value, index) => {
    const channel = index % CHANNELS;
    if (channel === ALPHA) return value;
    const row = Math.floor(index / CHANNELS / width);
    const share = rowShare[row];
    const capped = value > cap ? cap : value;
    if (share >= 1) return groundHalf[channel];
    const glowed = lift ? lifted(capped, lift[row][channel], glow.knee) : capped;
    if (share <= 0) return glowed;
    const sky = THREE.DataUtils.fromHalfFloat(glowed);
    return THREE.DataUtils.toHalfFloat(sky + (ground[channel] - sky) * share);
  });
}
const LUMA = Object.freeze([0.2126, 0.7152, 0.0722]);
const FILL_STEP = 2;

const greyOf = (red, green, blue) => red * LUMA[0] + green * LUMA[1] + blue * LUMA[2];

function vividRows(halfFloats, width, height, vivid) {
  const { fromHalfFloat, toHalfFloat } = THREE.DataUtils;
  const out = halfFloats.slice();
  const last = Math.ceil(height * GROUND_FADE[1]) * width * CHANNELS;
  for (let from = 0; from < last; from += CHANNELS) {
    const red = fromHalfFloat(halfFloats[from]);
    const green = fromHalfFloat(halfFloats[from + 1]);
    const blue = fromHalfFloat(halfFloats[from + 2]);
    const grey = greyOf(red, green, blue);
    out[from] = toHalfFloat(Math.max(0, grey + (red - grey) * vivid));
    out[from + 1] = toHalfFloat(Math.max(0, grey + (green - grey) * vivid));
    out[from + 2] = toHalfFloat(Math.max(0, grey + (blue - grey) * vivid));
  }
  return out;
}

function fillPixels(halfFloats, width, height, fill) {
  const { fromHalfFloat, toHalfFloat } = THREE.DataUtils;
  const across = width / FILL_STEP;
  const down = height / FILL_STEP;
  const out = new Uint16Array(across * down * CHANNELS);
  for (let index = 0; index < across * down; index += 1) {
    const from = (Math.floor(index / across) * FILL_STEP * width + (index % across) * FILL_STEP) * CHANNELS;
    const to = index * CHANNELS;
    const red = fromHalfFloat(halfFloats[from]);
    const green = fromHalfFloat(halfFloats[from + 1]);
    const blue = fromHalfFloat(halfFloats[from + 2]);
    const grey = greyOf(red, green, blue);
    out[to] = toHalfFloat(red + (grey - red) * fill);
    out[to + 1] = toHalfFloat(green + (grey - green) * fill);
    out[to + 2] = toHalfFloat(blue + (grey - blue) * fill);
    out[to + ALPHA] = halfFloats[from + ALPHA];
  }
  return { data: out, width: across, height: down };
}

function fillTexture(sky, fill) {
  const texture = sky.clone();
  texture.source = new THREE.Source(fillPixels(sky.image.data, sky.image.width, sky.image.height, fill));
  texture.needsUpdate = true;
  return texture;
}

const fills = new Map();

function fillOf(sky, fill) {
  if (!fill) return sky;
  const key = `${sky.uuid}#${fill}`;
  if (!fills.has(key)) fills.set(key, fillTexture(sky, fill));
  return fills.get(key);
}

function skyPixels({ data, width, height }, ground, glow, vivid) {
  return preparedSky(vivid ? vividRows(data, width, height, vivid) : data, width, height, ground, glow);
}

const skies = new Map();
const clearFog = new WeakMap();

function setHaze(fog, haze) {
  if (!clearFog.has(fog)) clearFog.set(fog, [fog.near, fog.far]);
  const [near, far] = clearFog.get(fog);
  fog.near = near * haze;
  fog.far = far * haze;
}
let latestRequest = 0;

function loadSky({ sky: url, cityGlow: glow, vivid }) {
  const key = [url, glow ? "glow" : "", vivid ?? ""].join("#");
  if (!skies.has(key)) {
    skies.set(
      key,
      loadPacked(loader, url).then(
        (texture) => {
          texture.mapping = THREE.EquirectangularReflectionMapping;
          texture.image = { ...texture.image, data: skyPixels(texture.image, GROUNDS[url], glow, vivid) };
          return texture;
        },
        (error) => {
          skies.delete(key);
          throw new Error(`天空圖下載失敗：${error?.message ?? url}`);
        },
      ),
    );
  }
  return skies.get(key);
}

function scaleEmissive(scene, factor, lampLook) {
  scene.traverse((node) => {
    const material = node.material;
    if (!material?.emissive || material.emissive.getHex() === 0) return;
    material.userData.emissiveBase ??= material.emissiveIntensity;
    const boost = lampLook === "aimed" ? (material.userData.aimedGlow ?? 1) : 1;
    material.emissiveIntensity = material.userData.emissiveBase * factor * boost;
  });
}

const timeFor = (timeId, tune) => ({ ...TIMES[timeId], ...(tune?.[timeId] ?? {}) });

export function skyOf(timeId, tune) {
  return loadSky(timeFor(timeId, tune));
}

export async function applyTime({ scene, renderer, sun, lamps, tune, composer }, timeId) {
  const time = timeFor(timeId, tune);
  latestRequest += 1;
  const request = latestRequest;
  const sky = await loadSky(time);
  if (request !== latestRequest) return null;
  scene.background = sky;
  scene.environment = fillOf(sky, time.fill);
  scene.backgroundIntensity = time.background;
  scene.environmentIntensity = time.environment;
  scene.fog.color.setHex(time.fogColor);
  setHaze(scene.fog, time.haze);
  renderer.toneMappingExposure = time.exposure;
  composer.setLook(time.look);
  sun.color.setHex(time.sunColor);
  sun.intensity = time.sunIntensity;
  sun.castShadow = SKY.shadows && time.sunShadow;
  lamps.setIntensity(time.lamps, time.lampLook);
  scaleEmissive(scene, time.emissive, time.lampLook);
  return time.sunOffset;
}
