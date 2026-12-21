import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { chainLinkMaterial } from "./chainLink.js";
import { GATE_APRON, GATE_BARS, GATE_LOOK } from "./campusGateConfig.js";
import { groundMaterials } from "./campusGroundsLooks.js";
import { noticeMaterial } from "./noticeBoard.js";
import { NOTICE_BOARD } from "./noticeBoardConfig.js";
import { withWeathering } from "./weathering.js";
import { SURFACES, WEATHER, WEATHER_PROFILES } from "./weatherConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 35、37 條。
const FLAT_OFFSET = Object.freeze({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });

function baseOf(textures, { texture, tint, roughness, metalness, meters, gain = 1, flat = false }) {
  if (!texture) return new THREE.MeshStandardMaterial({ color: tint, roughness, metalness });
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

export function createGateMaterials(textures, notices = false) {
  const makeLook = (look) => weathered(textures, baseOf(textures, look), look.weather);
  const looks = Object.entries(GATE_LOOK).map(([key, look]) => [key, makeLook(look)]);
  const notice = notices ? [[NOTICE_BOARD.material, noticeMaterial()]] : [];
  return Object.fromEntries([...looks, ["bars", chainLinkMaterial(GATE_BARS.color, GATE_BARS, "campus-gate-bars")], ...Object.entries(groundMaterials(makeLook)), ...notice]);
}

export function apronMaterial(textures) {
  const { texture, tint, gain, roughness } = GATE_APRON;
  const color = new THREE.Color(tint).multiplyScalar(gain);
  return new THREE.MeshStandardMaterial({ ...textures.set(texture), color, roughness, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
}
