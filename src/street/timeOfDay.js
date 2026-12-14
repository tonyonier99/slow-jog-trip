import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

const DAY_SKY = "assets/sky/kloofendal_48d_partly_cloudy_puresky.hdr";
const LOW_SUN_SKY = "assets/sky/kloppenheim_06_puresky_2k.hdr";

export const TIMES = Object.freeze({
  morning: Object.freeze({ sky: LOW_SUN_SKY, background: 1, environment: 1.5, exposure: 0.95, sunColor: 0xffc48a, sunIntensity: 3.4, sunOffset: Object.freeze([34, 17, 20]), fogColor: 0xe8d2bb, emissive: 1.3, lamps: 0, windows: 0.12 }),
  day: Object.freeze({ sky: DAY_SKY, background: 1, environment: 2.8, exposure: 0.95, sunColor: 0xfff0d6, sunIntensity: 8, sunOffset: Object.freeze([31, 40, 21]), fogColor: 0xc9d6e2, emissive: 1, lamps: 0, windows: 0 }),
  night: Object.freeze({ sky: LOW_SUN_SKY, background: 0.025, environment: 0.22, exposure: 1.25, sunColor: 0x8fa6d6, sunIntensity: 0.3, sunOffset: Object.freeze([-18, 42, 26]), fogColor: 0x0b101c, emissive: 7, lamps: 260, windows: 1 }),
});

const SUN_DISC_CAP = 12;
const CHANNELS = 4;
const ALPHA = 3;
const loader = new HDRLoader();

function withoutSunDisc(halfFloats) {
  const cap = THREE.DataUtils.toHalfFloat(SUN_DISC_CAP);
  return halfFloats.map((value, index) => (index % CHANNELS !== ALPHA && value > cap ? cap : value));
}
const skies = new Map();
let latestRequest = 0;

function loadSky(url) {
  if (!skies.has(url)) {
    skies.set(
      url,
      loader.loadAsync(url).then(
        (texture) => {
          texture.mapping = THREE.EquirectangularReflectionMapping;
          texture.image = { ...texture.image, data: withoutSunDisc(texture.image.data) };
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
  renderer.toneMappingExposure = time.exposure;
  sun.color.setHex(time.sunColor);
  sun.intensity = time.sunIntensity;
  lamps.setIntensity(time.lamps);
  scaleEmissive(scene, time.emissive);
  return time.sunOffset;
}
