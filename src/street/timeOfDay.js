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
  day: Object.freeze({ sky: DAY_SKY, background: 1.6, environment: 1.3, exposure: 0.8, sunColor: 0xfff0d6, sunIntensity: 10, sunShadow: true, sunOffset: Object.freeze([31, 40, 21]), fogColor: 0xc9d6e2, haze: 1, emissive: 1, look: POST.looks.clearDay, lamps: 0, lampLook: "round", windows: 0, windowSpill: 0 }),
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
const skies = new Map();
const clearFog = new WeakMap();

function setHaze(fog, haze) {
  if (!clearFog.has(fog)) clearFog.set(fog, [fog.near, fog.far]);
  const [near, far] = clearFog.get(fog);
  fog.near = near * haze;
  fog.far = far * haze;
}
let latestRequest = 0;

function loadSky(url, glow) {
  const key = glow ? `${url}#glow` : url;
  if (!skies.has(key)) {
    skies.set(
      key,
      loadPacked(loader, url).then(
        (texture) => {
          texture.mapping = THREE.EquirectangularReflectionMapping;
          texture.image = { ...texture.image, data: preparedSky(texture.image.data, texture.image.width, texture.image.height, GROUNDS[url], glow) };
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
  const { sky, cityGlow } = timeFor(timeId, tune);
  return loadSky(sky, cityGlow);
}

export async function applyTime({ scene, renderer, sun, lamps, tune, composer }, timeId) {
  const time = timeFor(timeId, tune);
  latestRequest += 1;
  const request = latestRequest;
  const sky = await loadSky(time.sky, time.cityGlow);
  if (request !== latestRequest) return null;
  scene.background = sky;
  scene.environment = sky;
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
