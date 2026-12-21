import * as THREE from "three";
import { LANDMARK_LOOK, LANDMARK_SIGNS as SIGNS, LANDMARK_TEXT as TEXT } from "./landmarkConfig.js";
import { GOTHIC_LOOK } from "./landmarkGothicConfig.js";
import { MINNAN_LOOK } from "./landmarkMinnanConfig.js";
import { SIGN_PREFIX } from "./landmarkParts.js";
import { lanternMap, plaqueMap } from "./landmarkText.js";
import { CITY } from "./cityConfig.js";
import { withSurfaceGrime } from "./hillWeather.js";

// CITY.landmarkLook 見 docs/技術規範.md 第 9 節第 84 條（只有設定的地點會蓋掉同名外觀）。
const LOOK = Object.freeze({ ...LANDMARK_LOOK, ...GOTHIC_LOOK, ...MINNAN_LOOK, ...(CITY.landmarkLook ?? {}) });

function plain({ tint, roughness, metalness = 0, glow = 0 }) {
  return new THREE.MeshStandardMaterial({ color: tint, roughness, metalness, emissive: glow > 0 ? tint : 0x000000, emissiveIntensity: glow });
}

// three.js r163 起 envMapIntensity 只作用在材質自己的 envMap，用 scene.environment 時不理它，所以改在著色器把環境漫射光乘上 env。
function withEnvBoost(material, env) {
  if (env === 1) return material;
  const before = material.onBeforeCompile;
  const key = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace("#include <lights_fragment_maps>", `#include <lights_fragment_maps>\niblIrradiance *= ${env.toFixed(3)};`);
  };
  material.customProgramCacheKey = () => `${key}-env-${env}`;
  return material;
}

// env：只提高這種材質吃到的環境漫射光（出簷陰影下的牆），沒設照舊（見 docs/技術規範.md 第 9 節第 137 條）。
function textured(textures, { texture, tint, meters, grime, env = 1 }) {
  const plainLook = new THREE.MeshStandardMaterial({ ...textures.set(texture), color: tint });
  const material = withEnvBoost(grime ? withSurfaceGrime(plainLook, grime, textures.set(grime.grain.texture).map) : plainLook, env);
  material.userData.meters = meters;
  return material;
}

function signMaterial(key) {
  const sign = JSON.parse(key.slice(SIGN_PREFIX.length));
  const paint = { ...sign, ...SIGNS[sign.tone] };
  const lit = sign.kind === "lantern";
  const map = lit ? lanternMap(paint) : plaqueMap(paint);
  return new THREE.MeshStandardMaterial({ map, roughness: TEXT.roughness, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: lit ? TEXT.glow : 0 });
}

export function createLandmarkMaterials(textures, pieces) {
  const shared = Object.entries(LOOK).map(([key, look]) => [key, look.texture ? textured(textures, look) : plain(look)]);
  const signs = [...new Set(pieces.map((item) => item.material).filter((key) => key.startsWith(SIGN_PREFIX)))].map((key) => [key, signMaterial(key)]);
  return Object.fromEntries([...shared, ...signs]);
}
