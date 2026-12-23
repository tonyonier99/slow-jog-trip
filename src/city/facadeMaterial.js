import * as THREE from "three";
import { injectAfter as after, injectBefore as before } from "../shaderInject.js";
import { CITY, FACADE } from "./cityConfig.js";
import { districtTextures } from "./districts/index.js";
import { GLASS_METAL, GLASS_MIRROR, GLASS_MIRROR_KEY, GLASS_NORMAL, GLASS_PICK, GLASS_ROUGH, ROOM_FRAGMENT_HEAD, ROOM_LOOK, ROOM_VERTEX_BODY, ROOM_VERTEX_HEAD, roomGlow } from "./facadeRooms.js";
import { FACADE_LOOK } from "./facadeLookConfig.js";
import { CLAD_FLAT, CLAD_HEAD, CLAD_KEEP, CLAD_KEY, CLAD_TRIM, CLAD_WALL } from "./houseClad.js";
import { nearFinished, nearHeaded, nearUniform } from "./nearSurface.js";
import { METAL_HEAD, METAL_NEAR, metalPatch, metalUniforms } from "./metalScan.js";
import { METAL_SCANNED } from "./metalScanConfig.js";
import { NEAR } from "./nearSurfaceConfig.js";
import { FACADE_NIGHT, FACADE_SPILL } from "./facadeNight.js";
import { SILL_DRIPS, TRIM_WEATHER, WALL_PATCH } from "./facadeWeather.js";
import { GRILLE } from "./facadeGrille.js";
import { houseWearOf } from "./houseWear.js";
import { RECESS_GLASS, RECESS_HEAD, RECESS_SHADE, RECESS_SHIFT, RECESS_SLAB, recessGlow } from "./facadeRecess.js";
import { VARY_ALBEDO, VARY_BAND, VARY_BASE, VARY_FILL, VARY_FRAME, VARY_KEY, VARY_LUMA_OF, VARY_MIRROR, VARY_PANE } from "./facadeVary.js";
import { GROUND_FRAGMENT_HEAD, GROUND_GATE, GROUND_KEY, GROUND_PAINT, GROUND_VERTEX_BODY, GROUND_VERTEX_HEAD } from "./groundShader.js";
import { AGE_SILL, houseAgeOf } from "./houseAge.js";
import { BRIGHT_FRAGMENT_HEAD, BRIGHT_KEEP, BRIGHT_KEY, BRIGHT_VERTEX_BODY, BRIGHT_VERTEX_HEAD } from "./facadeBright.js";
import { ROOF_LOOK, ROW_GLOW, ROW_GROUND, ROW_HEAD, ROW_HOME, ROW_KEY, ROW_SHUTTER, ROW_SHUTTER_TONE, ROW_SIGN, ROW_UNIT, ROW_WALL, ROW_WINDOW } from "./facadeRows.js";

const glslColor = (hex) => `vec3(${new THREE.Color(hex).toArray().map((part) => part.toFixed(3)).join(", ")})`;
const SHOP_TONES = FACADE.shopTones.map(glslColor);
const [KNEE, CAP] = VARY_ALBEDO ?? [FACADE.albedoKnee, FACADE.albedoCap];

const NEAR_WALLS = Boolean(CITY.houseClad) && NEAR.on;
const VERTEX_HEAD = `
uniform float uTile;
attribute vec3 aFacade;
attribute float aSeed;
attribute vec3 aWindow;
varying vec3 vWindow;
varying vec2 vWall;
varying vec3 vFacade;
varying float vSeed;
${ROOM_VERTEX_HEAD}
${GROUND_VERTEX_HEAD}
${BRIGHT_VERTEX_HEAD}
`;

const VERTEX_TILE = `
vMapUv *= uTile;
vNormalMapUv *= uTile;
vRoughnessMapUv *= uTile;
`;

const VERTEX_BODY = `
vWall = uv;
vFacade = aFacade;
vSeed = aSeed;
vWindow = aWindow;
${ROOM_VERTEX_BODY}
${GROUND_VERTEX_BODY}
${BRIGHT_VERTEX_BODY}
`;

const FRAGMENT_HEAD = `
#define FACADE_STYLE ${CITY.facadeStyle}
#define PAINTED_TIMBER ${districtTextures().length > 0 ? 0 : 1}
#define SILL ${FACADE.sillShare.toFixed(2)}
uniform float uNight;
uniform float uSpill;
varying vec3 vWindow;
varying vec2 vWall;
varying vec3 vFacade;
varying float vSeed;
${BRIGHT_FRAGMENT_HEAD}
float facadeGlass = 0.0;
float facadeLit = 0.0;
const vec3 SHOP_TONES[${SHOP_TONES.length}] = vec3[${SHOP_TONES.length}](${SHOP_TONES.join(", ")});
float fhash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(fhash(cell), fhash(cell + vec2(1.0, 0.0)), blend.x), mix(fhash(cell + vec2(0.0, 1.0)), fhash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}
${NEAR_WALLS ? METAL_HEAD : ""}
float inside(float v, float lo, float hi) { return step(lo, v) * step(v, hi); }
${ROOM_FRAGMENT_HEAD}
${CLAD_HEAD}
${ROW_HEAD}
${GROUND_FRAGMENT_HEAD}
`;

// 見 docs/技術規範.md 第 9 節第 145 條「白牆直條紋」。
export const WALL_STREAK = "0.2 * smoothstep(0.58, 0.9, streak)";
const FRAGMENT_COLOR = `${VARY_BASE}
${CLAD_TRIM}
if (vFacade.x > 0.0) {
  float bays = floor(vFacade.x / ${FACADE.bay.toFixed(2)});
  ${ROW_UNIT}
  ${CLAD_WALL}
  float storey = vWall.y / ${CITY.levelHeight.toFixed(2)};
  float storeyId = floor(storey);
  float ly = fract(storey);
  float grimeBase = smoothstep(0.0, 1.8, vWall.y + (vnoise(vec2(vWall.x * 0.7 + vSeed, 3.0)) - 0.5) * 1.4);
  diffuseColor.rgb *= mix(0.6, 1.0, grimeBase);
  float streak = vnoise(vec2(vWall.x * 4.5 + vSeed * 3.0, vWall.y * 0.22));
  diffuseColor.rgb *= 1.0 - ${WALL_STREAK};
  diffuseColor.rgb *= 0.88 + 0.22 * vnoise(vWall.xy * 0.3 + vSeed);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.82, 0.9, 0.8), 0.5 * smoothstep(0.62, 0.95, vnoise(vWall.xy * vec2(0.5, 0.9) + vSeed * 7.0)) * (1.0 - grimeBase * 0.6));
  ${WALL_PATCH}
  ${ROW_WALL}
  if (bays >= 1.0 && storeyId < vFacade.z ${GROUND_GATE}) {
    float bx = vWall.x / (vFacade.x / bays);
    float bayId = floor(bx);
    float lx = fract(bx);
    float pick = fhash(vec2(bayId + vSeed * 7.0, storeyId + vSeed * 3.0));
    float wide = vWindow.x;
    float tall = vWindow.y;
    ${ROW_WINDOW}
    vec3 frame = mix(vec3(0.16), vec3(0.78), mod(vWindow.z, 2.0));
    float ground = step(storeyId, 0.5);
    float shop = ground * step(0.5, vFacade.y);
    float left = mix(0.5 - wide / 2.0, 0.05, shop);
    float right = mix(0.5 + wide / 2.0, 0.95, shop);
    float low = mix(SILL, 0.03, shop);
    float high = mix(SILL + tall, 0.72, shop);
    float door = ground * (1.0 - shop) * step(pick, 0.3);
    left = mix(left, 0.32, door); right = mix(right, 0.68, door); low = mix(low, 0.0, door); high = mix(high, 0.66, door);
    ${ROW_GROUND}
    float opening = inside(lx, left, right) * inside(ly, low, high);
    facadeOpening = opening;
    ${RECESS_SHIFT}
    #if FACADE_STYLE == 2
    vec3 shopTone = SHOP_TONES[int(fhash(vec2(vSeed, 8.0)) * ${SHOP_TONES.length}.0)];
    frame = mix(frame, shopTone * ${FACADE.shopTrim.toFixed(2)}, shop);
    diffuseColor.rgb = mix(diffuseColor.rgb, shopTone * (0.9 + 0.1 * step(0.04, fract(lx * 4.0))), shop * step(ly, ${FACADE.shopTop.toFixed(2)}) * (1.0 - opening));
    #endif
    float pane = opening * inside(gx, left + 0.035, right - 0.035) * inside(gy, low + 0.03, high - 0.03);
    ${VARY_PANE}
    float shutter = shop * step(pick, 0.3);
    ${ROW_SHUTTER}
    ${GLASS_PICK}
    vec3 shutterColor = ${glslColor(FACADE.shutterTone)} * (0.8 + 0.2 * step(0.5, fract(ly * 24.0)));
    ${ROW_SHUTTER_TONE}
    ${NEAR_WALLS && METAL_SCANNED ? `if (shutter * pane > 0.5) {${metalPatch("shutterColor", "(shutterColor / (0.8 + 0.2 * step(0.5, fract(ly * 24.0))))", "shutter", "door", "vWall")}
    }` : ""}
    vec3 doorColor = mix(vec3(0.2, 0.16, 0.13), vec3(0.3, 0.33, 0.36), step(0.5, fhash(vec2(vSeed, 4.0))));
    vec2 paneAt = vec2((gx - left) / (right - left), (gy - low) / (high - low));
    float shelfRow = floor(paneAt.y * 5.0);
    vec2 shelfAt = vec2(fract(paneAt.x * 13.0), fract(paneAt.y * 5.0));
    float stock = fhash(vec2(floor(paneAt.x * 13.0) + bayId * 9.0 + vSeed, shelfRow + storeyId));
    vec3 goods = mix(vec3(0.55, 0.5, 0.44), 0.45 + 0.3 * cos(6.2831 * (stock + vec3(0.0, 0.33, 0.67))), 0.3);
    vec3 backWall = mix(vec3(0.5, 0.45, 0.38), vec3(0.38, 0.42, 0.46), fhash(vec2(bayId + vSeed, 5.0)));
    vec3 interior = mix(backWall * 0.7, goods, inside(shelfAt.x, 0.15, 0.85) * inside(shelfAt.y, 0.08, 0.2 + 0.5 * stock) * step(0.2, stock));
    interior = mix(interior, vec3(0.12, 0.1, 0.09), step(0.9, shelfAt.y));
    interior = mix(interior, vec3(0.95, 0.92, 0.82), inside(paneAt.y, 0.9, 0.97));
    interior *= mix(0.55, 1.0, smoothstep(0.0, 0.25, paneAt.y));
    glass = mix(glass, interior * 0.42, shop * 0.6);
    vec3 fill = mix(glass, shutterColor, shutter);
    fill = mix(fill, doorColor, door);
    fill *= mix(1.0, 0.45, smoothstep(high - 0.09, high - 0.03, gy));
    ${RECESS_GLASS}
    float upper = (1.0 - ground);
    #if FACADE_STYLE == 2 && PAINTED_TIMBER == 1
    float timber = upper * step(fhash(vec2(vSeed, 6.0)), 0.45);
    float beams = max(max(step(lx, 0.035), step(0.965, lx)), max(step(ly, 0.05), step(abs(fract(lx * 2.0 + ly * 1.4) - 0.5), 0.03) * step(ly, low - 0.02)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.13, 0.09), timber * beams);
    #endif
    #if FACADE_STYLE == 1
    ${GRILLE}
    #endif
    float homeWindow = (1.0 - shop) * (1.0 - door);
    ${ROW_HOME}
    float drawn = fhash(vec2(bayId + vSeed * 11.0, storeyId * 5.0 + 2.0));
    float fold = 0.8 + 0.2 * sin(paneAt.x * 70.0 + pick * 20.0);
    vec3 curtain = mix(vec3(0.8, 0.78, 0.72), vec3(0.58, 0.64, 0.68), fhash(vec2(bayId * 3.0 + vSeed, storeyId))) * fold;
    float cover = homeWindow * max(step(paneAt.x, drawn * 0.5), step(1.0 - drawn * 0.5 * step(0.4, pick), paneAt.x));
    fill = mix(fill, curtain * 0.5, cover * 0.9);
    fill *= 1.0 - 0.5 * homeWindow * smoothstep(0.1, 0.0, paneAt.x);
    ${VARY_FILL}
    float mullion = homeWindow * max(step(abs(paneAt.x - 0.5), 0.02), step(abs(paneAt.y - 0.64), 0.016) * step(0.5, pick));
    fill = mix(fill, frame, mullion);
    ${ROOM_LOOK}
    ${VARY_MIRROR}
    ${GLASS_MIRROR}
    float sill = upper * inside(lx, left - 0.03, right + 0.03) * inside(ly, low - 0.035, low);
    float sillShade = upper * inside(lx, left - 0.03, right + 0.03) * inside(ly, low - 0.1, low - 0.035);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.73, 0.7), sill);
    diffuseColor.rgb *= 1.0 - 0.22 * sillShade;
    ${SILL_DRIPS}
    ${AGE_SILL}
    ${RECESS_SLAB}
    ${VARY_BAND}
    ${ROW_SIGN}
    vec3 wallTone = diffuseColor.rgb;
    diffuseColor.rgb = mix(diffuseColor.rgb, frame, opening);
    ${VARY_FRAME}
    ${RECESS_SHADE}
    diffuseColor.rgb = mix(diffuseColor.rgb, fill, pane);
    diffuseColor.rgb *= mix(1.0, 0.55, shop * inside(ly, 0.75, 0.99));
    diffuseColor.rgb *= mix(1.0, 0.8, (1.0 - ground) * inside(ly, 0.0, 0.035));
    facadeGlass = pane * (1.0 - shutter) * (1.0 - door) * (1.0 - 0.7 * cover) * (1.0 - mullion);
    float awake = mix(step(0.58, fhash(vec2(bayId + vSeed * 5.0, storeyId * 3.0 + 9.0))), step(0.25, pick), shop);
    facadeLit = facadeGlass * awake;
    facadeAwake = awake;
  }
  ${GROUND_PAINT}
}
${ROOF_LOOK}
${TRIM_WEATHER}
{
  float wallLuma = dot(${VARY_LUMA_OF}, vec3(0.2126, 0.7152, 0.0722));
  float kept = ${KNEE.toFixed(3)} + ${(CAP - KNEE).toFixed(3)} * (1.0 - exp(-max(wallLuma - ${KNEE.toFixed(3)}, 0.0) / ${(CAP - KNEE).toFixed(3)}));
  ${CLAD_KEEP}
  ${BRIGHT_KEEP}
  diffuseColor.rgb *= min(1.0, kept / max(wallLuma, 0.0001));
}
`;

const WARM = "vec3(1.0, 0.8, 0.52)";
const FRAGMENT_GLOW = `${roomGlow(WARM, FACADE.windowGlow.toFixed(2))}\n${recessGlow(WARM)}\n${ROW_GLOW}`;

// CITY.facadeTile／facadePlinth／facadeTurn：個別地點改某種牆材的每格公尺數、牆腳深色帶（高度、顏色）、貼圖轉 90 度；沒設定照舊。見 docs/技術規範.md 第 9 節第 135 條。
function plinthOf(name) {
  const plinth = CITY.facadePlinth?.[name];
  if (!plinth) return { glsl: "", key: "" };
  const glsl = `if (vFacade.x > 0.0 && vWall.y < ${plinth.height.toFixed(3)}) diffuseColor.rgb = ${glslColor(plinth.color)} * (${(1 - plinth.mottle).toFixed(3)} + ${plinth.mottle.toFixed(3)} * vnoise(vWall.xy * 2.0 + vSeed));\n`;
  return { glsl, key: `-plinth-${plinth.height}-${plinth.color}` };
}

const TURN = "vMapUv = vMapUv.yx;\nvNormalMapUv = vNormalMapUv.yx;\nvRoughnessMapUv = vRoughnessMapUv.yx;\n";
const turnOf = (name) => (CITY.facadeTurn?.includes(name) ? { glsl: TURN, key: "-turn" } : { glsl: "", key: "" });

// 見 docs/技術規範.md 第 9 節第 211 條：磁磚縫的凹凸與釉面反光。
const NEAR_PLACED = "nearUv = vWall;\nnearShare = 1.0 - max(facadeGlass, facadeOpening);" + METAL_NEAR;
const nearWall = (fragment) => (NEAR_WALLS ? nearFinished(nearHeaded(before(fragment, "#include <roughnessmap_fragment>", NEAR_PLACED))) : fragment);

function wallMaterial(textures, name, night, rooms) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, ...textures.set(name) });
  const tile = { value: 1 / (CITY.facadeTile?.[name] ?? FACADE.tileMeters[name] ?? FACADE.textureTile) };
  const plinth = plinthOf(name);
  const turn = turnOf(name);
  material.color.setScalar(CITY.facadeGain?.[name] ?? FACADE.gain[name] ?? 1);
  const wear = houseWearOf(name);
  const age = houseAgeOf(name);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = night;
    shader.uniforms.uRooms = { value: rooms };
    shader.uniforms.uSpill = FACADE_SPILL;
    shader.uniforms.uTile = tile;
    const vertex = after(after(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <uv_vertex>", VERTEX_TILE + turn.glsl);
    shader.vertexShader = after(vertex, "#include <begin_vertex>", VERTEX_BODY);
    let fragment = after(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD);
    fragment = after(fragment, "#include <clipping_planes_pars_fragment>", RECESS_HEAD);
    fragment = after(fragment, "#include <color_fragment>", plinth.glsl + FRAGMENT_COLOR + wear.glsl + age.glsl);
    fragment = after(fragment, "#include <roughnessmap_fragment>", GLASS_ROUGH);
    fragment = after(fragment, "#include <metalnessmap_fragment>", GLASS_METAL);
    fragment = after(fragment, "#include <normal_fragment_maps>", CLAD_FLAT + GLASS_NORMAL);
    shader.fragmentShader = nearWall(after(fragment, "#include <emissivemap_fragment>", FRAGMENT_GLOW));
    if (NEAR_WALLS) {
      shader.uniforms.uNearGrain = nearUniform(textures);
      metalUniforms(shader, textures);
    }
  };
  material.customProgramCacheKey = () => `city-facade-${CITY.facadeStyle}-recess-${ROW_KEY}${wear.key}${GROUND_KEY}${age.key}${VARY_KEY}${CLAD_KEY}${BRIGHT_KEY}${plinth.key}${turn.key}${GLASS_MIRROR_KEY}`;
  return material;
}

export function createFacadeMaterials(textures) {
  const night = FACADE_NIGHT;
  const rooms = FACADE_LOOK.rooms ? textures.single(FACADE_LOOK.photo.url) : null;
  const lookWalls = (CITY.looks ?? []).flatMap((look) => [look.wall, ...(look.walls ?? [])]).filter(Boolean);
  const names = [...new Set([...CITY.wallTextures, ...districtTextures(), ...lookWalls])];
  const materials = Object.fromEntries(names.map((name) => [name, wallMaterial(textures, name, night, rooms)]));
  return {
    materials,
    setNight: (level, spill) => {
      night.value = level;
      FACADE_SPILL.value = spill;
    },
  };
}
