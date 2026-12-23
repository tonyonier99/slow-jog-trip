import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { chainLinkMaterial } from "./chainLink.js";
import { GATE_APRON, GATE_BARS, GATE_LOOK } from "./campusGateConfig.js";
import { groundMaterials } from "./campusGroundsLooks.js";
import { noticeMaterial } from "./noticeBoard.js";
import { NOTICE_BOARD } from "./noticeBoardConfig.js";
import { CAMPUS_LINES } from "../city/campusScanConfig.js";
import { campusMapMaterial } from "./campusMap.js";
import { CAMPUS_MAP } from "./campusMapConfig.js";
import { withWeathering } from "./weathering.js";
import { extendShader, injectAfter } from "../shaderInject.js";
import { SURFACES, WEATHER, WEATHER_PROFILES } from "./weatherConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 35、37 條。
const SCREEN_DITHER = "fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))";
const FLAT_OFFSET =Object.freeze({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });

// 見 docs/技術規範.md 第 9 節第 178 條「塔身亮度」：glow 是不貼圖材質的自發光強度，沒設照舊。
const glowOf = (tint, glow) => (glow > 0 ? { emissive: tint, emissiveIntensity: glow } : {});

function baseOf(textures, { texture, tint, roughness, metalness, meters, gain = 1, flat = false, glow = 0 }) {
  if (!texture) return new THREE.MeshStandardMaterial({ color: tint, roughness, metalness, ...glowOf(tint, glow), ...(flat ? FLAT_OFFSET : {}) });
  const relief = WEATHER.relief[texture] ?? 1;
  const color = new THREE.Color(tint).multiplyScalar(gain);
  const material = new THREE.MeshStandardMaterial({ ...textures.set(texture), color, roughness, metalness, normalScale: new THREE.Vector2(relief, relief), ...(flat ? FLAT_OFFSET : {}) });
  material.userData.meters = meters;
  return material;
}

function weathered(textures, material, name) {
  if (!name) return material;
  const surface = SURFACES[name] ?? null;
  return withWeathering(material, name, WEATHER_PROFILES[name], { bump: QUALITY.id !== "low", surface, maps: surface ? textures.set(surface.texture) : null });
}

function nearFaded(material, near) {
  if (!near) return material;
  const [from, to] = near;
  return extendShader(material, `near-fade-${from}-${to}`, (shader) => {
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <clipping_planes_fragment>", `if (smoothstep(${from.toFixed(3)}, ${to.toFixed(3)}, length(vViewPosition)) < ${SCREEN_DITHER}) discard;`);
  });
}

// corner：場館有第 225 條的街角店面才給，沒給就不畫那張招牌圖集。
export function createGateMaterials(textures, notices = false, corner = false) {
  const makeLook = (look) => nearFaded(weathered(textures, baseOf(textures, look), look.weather), look.near);
  const looks = Object.entries(GATE_LOOK).map(([key, look]) => [key, makeLook(look)]);
  const notice = notices ? [[NOTICE_BOARD.material, noticeMaterial()]] : [];
  const map = CAMPUS_LINES ? [[CAMPUS_MAP.material, campusMapMaterial()]] : [];
  return Object.fromEntries([...looks, ...map, ["bars", chainLinkMaterial(GATE_BARS.color, GATE_BARS, "campus-gate-bars")], ...Object.entries(groundMaterials(makeLook, corner ? textures : null)), ...notice]);
}

export function apronMaterial(textures) {
  const { texture, tint, gain, roughness } = GATE_APRON;
  const color = new THREE.Color(tint).multiplyScalar(gain);
  return new THREE.MeshStandardMaterial({ ...textures.set(texture), color, roughness, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
}
