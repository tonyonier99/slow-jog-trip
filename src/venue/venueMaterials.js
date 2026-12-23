import * as THREE from "three";
import { plaqueMap } from "../city/landmarkText.js";
import { muralMaterial } from "./standMural.js";
import { mosaicMaterial } from "./standMosaic.js";
import { seatMosaicMaterial } from "./seatMosaic.js";
import { ROAD_MOSAIC, ROAD_WALL, ROAD_WALL_LOOKS } from "./roadWallConfig.js";
import { DIGITS, digitsMaterial } from "./scoreDigits.js";
import { chainLinkMaterial } from "./chainLink.js";
import { landmarkSkins } from "./landmarkSkins.js";
import { FENCE, FENCE_LOOK, FLAG, NETTING, PALM, STANDS, VENUE_LOOK } from "./venueKitConfig.js";
import { withWeathering } from "./weathering.js";
import { SURFACES, WEATHER, WEATHER_PROFILES } from "./weatherConfig.js";
import { QUALITY } from "../quality.js";
import { CITY } from "../city/cityConfig.js";
import { withGrain } from "../city/nearSurface.js";
import { NEAR } from "../city/nearSurfaceConfig.js";
import { withRoomPane } from "../city/roomGlass.js";
import { VENUES } from "./venueConfig.js";
import { FCU_BALUSTERS, FCU_STAND, FCU_STAND_LOOKS } from "./fcuStandConfig.js";
import { sandWear } from "./sandLook.js";
import { castWearFor, seatMarks } from "./standWear.js";
import { NET_WEAR, SEAT_MARKS } from "./fieldWearConfig.js";

const SAND_KEY = "sand";
const LETTER_CUT = 0.5;
const LETTER_METAL = 0.55;
const LETTER_ROUGH = 0.32;
const MATTE_ROUGH = 0.9;

export const TITLE = "title:";
export const LETTERING = "lettering:";
export const letteringKey = (sign) => `${LETTERING}${JSON.stringify(sign)}`;
export const PAINT = "paint:";
export const MESH = "mesh:";
export const WIRE = "wire:";
export const RUBBERY = "rubber:";
const COLOR_BASE = 16;

function plain({ tint, roughness, metalness, glow = 0, aimedGlow = 1 }) {
  return new THREE.MeshStandardMaterial({ color: tint, roughness, metalness, emissive: glow > 0 ? tint : 0x000000, emissiveIntensity: glow, userData: { aimedGlow } });
}

function textured(textures, { texture, tint, meters, gain = 1 }) {
  const relief = WEATHER.relief[texture] ?? 1;
  const material = new THREE.MeshStandardMaterial({ ...textures.set(texture), color: new THREE.Color(tint).multiplyScalar(gain), normalScale: new THREE.Vector2(relief, relief) });
  material.userData.meters = meters;
  return material;
}

const see = (color, opacity) => new THREE.MeshStandardMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, roughness: 1 });

function letteringMaterial(sign) {
  const map = plaqueMap({ ...sign, upright: sign.upright ?? false, frame: false });
  const cut = sign.ground === null;
  const shiny = cut && !sign.matte;
  return new THREE.MeshStandardMaterial({ map, roughness: shiny ? LETTER_ROUGH : sign.matte ? MATTE_ROUGH : 0.6, metalness: shiny ? LETTER_METAL : 0, alphaTest: cut ? LETTER_CUT : 0 });
}

function special(key) {
  if (key.startsWith(LETTERING)) return letteringMaterial(JSON.parse(key.slice(LETTERING.length)));
  if (key.startsWith(TITLE)) return new THREE.MeshStandardMaterial({ map: plaqueMap({ text: key.slice(TITLE.length), ...STANDS.title, upright: false }), roughness: 0.7 });
  if (key.startsWith(PAINT)) return plain({ tint: Number.parseInt(key.slice(PAINT.length), COLOR_BASE), roughness: 0.85, metalness: 0 });
  if (key.startsWith(RUBBERY)) return plain({ tint: Number.parseInt(key.slice(RUBBERY.length), COLOR_BASE), roughness: WEATHER.rubberRoughness, metalness: 0 });
  if (key.startsWith(MESH)) return see(Number.parseInt(key.slice(MESH.length), COLOR_BASE), FENCE.opacity);
  if (key.startsWith(DIGITS)) return digitsMaterial(key);
  if (key.startsWith(WIRE)) return chainLinkMaterial(Number.parseInt(key.slice(WIRE.length), COLOR_BASE));
  return null;
}

export const paintKey = (color) => `${PAINT}${color.toString(COLOR_BASE)}`;
export const rubberKey = (color) => `${RUBBERY}${color.toString(COLOR_BASE)}`;
export const meshKey = (color) => `${MESH}${color.toString(COLOR_BASE)}`;
export const wireKey = (color) => `${WIRE}${color.toString(COLOR_BASE)}`;

// 見 docs/技術規範.md 第 9 節第 154 條「球門網」：CITY.netLooks 逐種蓋過網的樣子，沒設照舊。
const netted = (name) => chainLinkMaterial(NETTING[name].color, { ...NETTING[name], ...(NET_WEAR[name] ?? {}), ...(CITY.netLooks?.[name] ?? {}) }, `venue-net-${name}`);
const NETTED = Object.freeze({ net: "goal", cageNet: "cage", railBars: "rail", ladderRungs: "rungs", gridRail: "grid" });

export function quietNets(group) {
  group.children.filter((mesh) => mesh.material.transparent).forEach((mesh) => {
    mesh.castShadow = false;
  });
  return group;
}

const SEAT_COLORS = [...Object.values(VENUES).flatMap((venue) => (venue.arcs ?? []).map((arc) => arc.color)), ...STANDS.county.bands];
const SEAT_KEYS = new Set(SEAT_COLORS.map((color) => paintKey(color)));
const CLOTH_KEYS = new Set(Object.values(FENCE_LOOK).filter((look) => typeof look === "object" && look.cloth).map((look) => paintKey(look.cloth)));

function profileOf(key) {
  if (Object.hasOwn(WEATHER.looks, key)) return WEATHER.looks[key];
  if (CLOTH_KEYS.has(key)) return WEATHER.cloth;
  if (SEAT_KEYS.has(key)) return WEATHER.seat;
  if (key.startsWith(RUBBERY)) return WEATHER.rubber;
  return key.startsWith(PAINT) ? WEATHER.paint : null;
}

function wearOf(key, name, meters) {
  if (key === SAND_KEY) return sandWear(meters);
  if (name === WEATHER.seat) return SEAT_MARKS.skip.includes(key) ? null : seatMarks(meters);
  return castWearFor(key);
}

function weatheredWith(textures) {
  return ([key, material]) => {
    const name = profileOf(key);
    if (!name) return [key, material];
    const surface = SURFACES[name] ?? null;
    const options = {
      bump: QUALITY.id !== "low",
      surface,
      maps: surface ? textures.set(surface.texture) : null,
      seatUv: name === WEATHER.seat ? material.userData.meters ?? 1 : null,
      cloth: name === WEATHER.cloth,
      brush: name === WEATHER.brush,
      wear: wearOf(key, name, material.userData.meters ?? 1),
    };
    return [key, withWeathering(material, name, WEATHER_PROFILES[name], options)];
  };
}

// 見 docs/技術規範.md 第 9 節第 210 條：水泥、粉刷、磚疊近看細顆粒；玻璃看得到實拍房間。
const nearLook = (textures) => ([key, material]) => {
  if (!NEAR.on || material.transparent) return [key, material];
  if (NEAR.venue.glazed.includes(key)) return [key, withRoomPane(material, textures)];
  return [key, NEAR.venue.grained.includes(key) ? withGrain(material, textures) : material];
};

// 規則見 docs/技術規範.md 第 9 節第 141 條：193 縣道牆的材質只在零件用到時才建（其他場地不載入這些貼圖）。
function roadWallMaterials(textures, used) {
  const looks = Object.entries(ROAD_WALL_LOOKS).filter(([key]) => used.has(key)).map(([key, look]) => [key, look.texture ? Object.assign(textured(textures, look), { roughness: look.roughness }, look.flat ? { normalMap: null, roughnessMap: null } : {}) : plain(look)]);
  return used.has(ROAD_WALL.mosaic.material) ? [...looks, [ROAD_WALL.mosaic.material, seatMosaicMaterial(ROAD_MOSAIC)]] : looks;
}

// 見 docs/技術規範.md 第 9 節第 198 條「看台材質」：只在零件用到時才建。
function fcuStandMaterials(textures, used, weathered) {
  if (!used.has(FCU_STAND.looks.balusters)) return [];
  const steps = Object.entries(FCU_STAND_LOOKS).map(([key, look]) => weathered([key, textured(textures, look)]));
  return [...steps, [FCU_STAND.looks.balusters, chainLinkMaterial(FCU_BALUSTERS.color, FCU_BALUSTERS, FCU_STAND.looks.balusters)]];
}

export function createVenueMaterials(textures, pieces) {
  const weathered = weatheredWith(textures);
  const used = new Set(pieces.map((item) => item.material));
  const shared = [...Object.entries(VENUE_LOOK).map(([key, look]) => weathered([key, look.texture ? textured(textures, look) : plain(look)])), ...roadWallMaterials(textures, used), ...fcuStandMaterials(textures, used, weathered)];
  const extra = [...used].map((key) => [key, special(key)]).filter(([, material]) => material).map(weathered);
  const frond = new THREE.MeshStandardMaterial({ color: PALM.crown.color, roughness: 0.75, side: THREE.DoubleSide });
  const flagMap = new THREE.TextureLoader().load(FLAG.url);
  flagMap.colorSpace = THREE.SRGBColorSpace;
  const flag = new THREE.MeshStandardMaterial({ map: flagMap, roughness: 0.85 });
  return Object.fromEntries([...shared, ...Object.entries(NETTED).map(([key, name]) => [key, netted(name)]), ["frond", frond], ["flag", flag], ["mural", muralMaterial()], ["mosaic", mosaicMaterial()], ...landmarkSkins(textures), ...extra].map(nearLook(textures)));
}
