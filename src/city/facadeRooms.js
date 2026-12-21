import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { FACADE_LOOK } from "./facadeLookConfig.js";

// 見 docs/技術規範.md 第 9 節第 104 條「遠看立面凹凸」：城市設了 facadeLook 時，用它蓋過共用的值；沒設照舊。
const { room: ROOM } = FACADE_LOOK;
const GLASS = { ...FACADE_LOOK.glass, ...(CITY.facadeLook?.glass ?? {}) };
const f = (value) => value.toFixed(3);
const vec3Of = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const listOf = (name, colors) => `const vec3 ${name}[${colors.length}] = vec3[${colors.length}](${colors.map(vec3Of).join(", ")});`;
const pickOf = (name, colors, roll) => `${name}[int(min(${roll} * ${colors.length}.0, ${f(colors.length - 1)}))]`;

export const ROOM_VERTEX_HEAD = "varying vec3 vRoomRay;";

export const ROOM_VERTEX_BODY = `
{
  vec3 roomNormal = normalize(mat3(modelMatrix) * objectNormal);
  vec3 roomAcross = vec3(roomNormal.z, 0.0, -roomNormal.x);
  vec3 roomSight = (modelMatrix * vec4(transformed, 1.0)).xyz - cameraPosition;
  vRoomRay = vec3(dot(roomSight, roomAcross), roomSight.y, -dot(roomSight, roomNormal));
}`;

export const ROOM_FRAGMENT_HEAD = `
#define ROOMS ${FACADE_LOOK.rooms ? 1 : 0}
varying vec3 vRoomRay;
vec3 facadeRoom = vec3(0.0);
float facadeMirror = 0.0;
float facadePane = 0.0;
float facadeAwake = 0.0;
float facadeTube = 0.0;
${listOf("ROOM_WALLS", ROOM.walls)}
${listOf("ROOM_FLOORS", ROOM.floors)}
${listOf("GLASS_CLEAR", GLASS.clear)}
${listOf("GLASS_COATED", GLASS.coated)}
vec3 roomExit(vec3 origin, vec3 ray, vec3 lo, vec3 hi) {
  vec3 safe = mix(vec3(0.0001), ray, step(0.0001, abs(ray)));
  vec3 reach = (mix(lo, hi, step(0.0, safe)) - origin) / safe;
  return origin + safe * min(min(reach.x, reach.y), reach.z);
}
vec3 roomTone(vec3 hit, vec3 lo, vec3 hi, float seed, out float tube) {
  vec3 wall = ${pickOf("ROOM_WALLS", ROOM.walls, "fhash(vec2(seed, 31.0))")};
  vec3 floorTone = ${pickOf("ROOM_FLOORS", ROOM.floors, "fhash(vec2(seed, 37.0))")};
  float back = step(hi.z - 0.02, hit.z);
  float down = (1.0 - back) * step(hit.y, lo.y + 0.02);
  float up = (1.0 - back) * step(hi.y - 0.02, hit.y);
  vec3 tone = mix(wall * ${f(ROOM.sideShade)}, wall, back);
  tone = mix(tone, floorTone * ${f(ROOM.floorShade)}, down);
  tone = mix(tone, vec3(${f(ROOM.ceilingTone)}), up);
  float tall = mix(${f(ROOM.furnitureHeight[0])}, ${f(ROOM.furnitureHeight[1])}, fhash(vec2(seed, 41.0)));
  float spot = mix(lo.x, hi.x, fhash(vec2(seed, 43.0)));
  float spread = mix(${f(ROOM.furnitureHalfWidth[0])}, ${f(ROOM.furnitureHalfWidth[1])}, fhash(vec2(seed, 47.0)));
  tone = mix(tone, ${vec3Of(ROOM.furnitureTone)}, back * step(hit.y - lo.y, tall) * step(abs(hit.x - spot), spread));
  tube = up * step(abs(fract(hit.z / ${f(ROOM.tubeEvery)}) - 0.5), ${f(ROOM.tubeHalf)});
  return tone * mix(1.0, ${f(ROOM.backFade)}, clamp(hit.z / hi.z, 0.0, 1.0));
}
`;

export const GLASS_PICK = `
float frosted = step(0.62, pick) * (1.0 - shop);
float coated = step(${f(1 - GLASS.coatedShare)}, fhash(vec2(vSeed, 12.0)));
float paneSeed = fhash(vec2(bayId * 3.1 + vSeed, storeyId * 1.7 + 5.0));
vec3 clearTone = mix(${pickOf("GLASS_CLEAR", GLASS.clear, "paneSeed")}, ${pickOf("GLASS_COATED", GLASS.coated, "fhash(vec2(vSeed, 13.0))")}, coated);
vec3 glass = mix(clearTone, vec3(0.62, 0.6, 0.55), frosted * 0.8);
`;

export const ROOM_LOOK = `
facadePane = paneSeed;
facadeMirror = pane * homeWindow * (1.0 - frosted) * (1.0 - cover * 0.9) * (1.0 - mullion);
#if ROOMS == 1
{
  float bayWidth = vFacade.x / bays;
  float floorAt = storeyId * ${f(CITY.levelHeight)};
  vec3 lo = vec3((bayId + left) * bayWidth - ${f(ROOM.spill)}, floorAt, 0.0);
  vec3 hi = vec3((bayId + right) * bayWidth + ${f(ROOM.spill)}, floorAt + max(${f(ROOM.ceiling)}, high * ${f(CITY.levelHeight)} + 0.05), ${f(ROOM.depth)});
  vec3 hit = roomExit(vec3(vWall.x, vWall.y, 0.0), vRoomRay, lo, hi);
  float tube = 0.0;
  vec3 room = roomTone(hit, lo, hi, bayId * 13.0 + storeyId * 7.0 + vSeed, tube);
  facadeRoom = room * facadeMirror * mix(1.0, ${f(GLASS.coatedRoom)}, coated);
  facadeTube = tube;
}
#endif
`;

// 見 docs/技術規範.md 第 9 節第 148 條「走廊玻璃」：城市設了 glassMirror 才改；沒設時兩段字串跟原本一字不差。
const TUNE = CITY.glassMirror;
export const GLASS_MIRROR = TUNE ? `facadeMirror *= ${f(TUNE.mirror)};` : "";
export const GLASS_MIRROR_KEY = TUNE ? `-mirror${f(TUNE.mirror)}-${f(TUNE.metal)}` : "";
const GLASS_BASE_METAL = TUNE ? f(TUNE.metal) : "0.55";

export const GLASS_ROUGH =`roughnessFactor = mix(roughnessFactor, mix(${f(GLASS.roughness[0])}, ${f(GLASS.roughness[1])}, facadePane), facadeGlass);`;

export const GLASS_METAL = `metalnessFactor = mix(mix(metalnessFactor, ${GLASS_BASE_METAL}, facadeGlass), 1.0, facadeMirror);`;

export const GLASS_NORMAL = `
normal = normalize(mix(normal, nonPerturbedNormal, facadeGlass));
#if ROOMS == 1
{
  vec3 worldFace = (vec4(nonPerturbedNormal, 0.0) * viewMatrix).xyz;
  vec2 lean = (vec2(fhash(vec2(facadePane, 3.0)), fhash(vec2(facadePane, 9.0))) - 0.5) * ${f(GLASS.tilt * 2)};
  vec3 tilted = (viewMatrix * vec4(vec3(worldFace.z, 0.0, -worldFace.x) * lean.x + vec3(0.0, lean.y, 0.0), 0.0)).xyz;
  normal = normalize(normal + tilted * facadeMirror);
}
#endif
`;

export function roomGlow(warm, glow) {
  return `
#if ROOMS == 1
{
  float roomShown = step(0.0001, dot(facadeRoom, vec3(1.0)));
  float awakeNight = uNight * facadeAwake;
  totalEmissiveRadiance += facadeRoom * (${f(ROOM.dayLight)} * (1.0 - uNight) + awakeNight * ${f(ROOM.nightLight)} * ${warm} * (1.0 + facadeTube * ${f(ROOM.tubeGlow)}));
  totalEmissiveRadiance += facadeLit * (1.0 - roomShown) * uNight * ${warm} * ${glow};
}
#else
totalEmissiveRadiance += facadeLit * uNight * ${warm} * ${glow};
#endif
`;
}
