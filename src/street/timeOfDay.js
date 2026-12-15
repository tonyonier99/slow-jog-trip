import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

const DAY_SKY = "assets/sky/kloofendal_48d_partly_cloudy_puresky.hdr";
const LOW_SUN_SKY = "assets/sky/kloppenheim_06_puresky_2k.hdr";
const DAWN_SKY = "assets/sky/kiara_1_dawn_2k.hdr";

export const TIMES = Object.freeze({
  morning: Object.freeze({ sky: DAWN_SKY, background: 0.6, environment: 1.25, exposure: 1.02, sunColor: 0xffb48c, sunIntensity: 2.5, sunOffset: Object.freeze([21, 6, 34]), fogColor: 0xcdb7c4, haze: 0.6, emissive: 1.6, lamps: 20, windows: 0.25 }),
  day: Object.freeze({ sky: DAY_SKY, background: 1, environment: 1.3, exposure: 1.1, sunColor: 0xfff0d6, sunIntensity: 10, sunOffset: Object.freeze([31, 40, 21]), fogColor: 0xc9d6e2, haze: 1, emissive: 1, lamps: 0, windows: 0 }),
  night: Object.freeze({ sky: LOW_SUN_SKY, background: 0.02, environment: 0.09, exposure: 1.3, sunColor: 0x8fa6d6, sunIntensity: 0.22, sunOffset: Object.freeze([-18, 42, 26]), fogColor: 0x080c16, haze: 1, emissive: 7, lamps: 260, windows: 1 }),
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

function withGroundAndNoSunDisc(halfFloats, width, height, ground) {
  const cap = THREE.DataUtils.toHalfFloat(SUN_DISC_CAP);
  const groundHalf = ground.map((value) => THREE.DataUtils.toHalfFloat(value));
  const rowShare = Array.from({ length: height }, (_, row) => groundShare(row, height));
  return halfFloats.map((value, index) => {
    const channel = index % CHANNELS;
    if (channel === ALPHA) return value;
    const share = rowShare[Math.floor(index / CHANNELS / width)];
    const capped = value > cap ? cap : value;
    if (share <= 0) return capped;
    if (share >= 1) return groundHalf[channel];
    const sky = THREE.DataUtils.fromHalfFloat(capped);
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

function loadSky(url) {
  if (!skies.has(url)) {
    skies.set(
      url,
      loader.loadAsync(url).then(
        (texture) => {
          texture.mapping = THREE.EquirectangularReflectionMapping;
          texture.image = { ...texture.image, data: withGroundAndNoSunDisc(texture.image.data, texture.image.width, texture.image.height, GROUNDS[url]) };
          return texture;
        },
        (error) => {
          skies.delete(url);
          throw new Error(`天空圖下載失敗：${error?.message ?? url}`);
        },
      ),
    );
  }
  return skies.get(url);
}

function scaleEmissive(scene, factor) {
  scene.traverse((node) => {
    const material = node.material;
    if (!material?.emissive || material.emissive.getHex() === 0) return;
    material.userData.emissiveBase ??= material.emissiveIntensity;
    material.emissiveIntensity = material.userData.emissiveBase * factor;
  });
}

export async function applyTime({ scene, renderer, sun, lamps }, timeId) {
  const time = TIMES[timeId];
  latestRequest += 1;
  const request = latestRequest;
  const sky = await loadSky(time.sky);
  if (request !== latestRequest) return null;
  scene.background = sky;
  scene.environment = sky;
  scene.backgroundIntensity = time.background;
  scene.environmentIntensity = time.environment;
  scene.fog.color.setHex(time.fogColor);
  setHaze(scene.fog, time.haze);
  renderer.toneMappingExposure = time.exposure;
  sun.color.setHex(time.sunColor);
  sun.intensity = time.sunIntensity;
  lamps.setIntensity(time.lamps);
  scaleEmissive(scene, time.emissive);
  return time.sunOffset;
}
