import * as THREE from "three";
import { injectAfter } from "../shaderInject.js";
import { FACADE_NIGHT } from "../city/facadeNight.js";
import { LANDMARK_SKINS, SKIN_KEYS } from "./landmarkSkinConfig.js";
import { CITY } from "../city/cityConfig.js";
import { CAMPUS_LINES, CAMPUS_SCANNED } from "../city/campusScanConfig.js";
import { LINE_GLSL, glazed } from "../city/nearSurface.js";

const f = (value) => value.toFixed(3);
const linear = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const { night: NIGHT, glassTrim: TRIM } = LANDMARK_SKINS;

// 見 docs/技術規範.md 第 9 節第 110 條「人言大樓遠看」：城市設了 landmarkGlass 時窗格的反光與明暗每格不同、遠處多數格反光收掉；沒設不產生程式碼。
const GV = CITY.landmarkGlass;
const glassVary = () => (GV ? `
  float skinVary = skinHash(cellId + 41.0);
  float skinFar = smoothstep(${f(GV.far[0])}, ${f(GV.far[1])}, length(vSkinPos - cameraPosition));
  skinMetal *= mix(${f(GV.mirror)}, 1.0, skinHash(cellId + 43.0)) * mix(1.0, mix(${f(GV.farMirror)}, 1.0, step(${f(GV.split)}, skinVary)), skinFar);
  diffuseColor.rgb *= mix(${f(GV.dark[0])}, ${f(GV.dark[1])}, skinVary);` : "");

const VERTEX_HEAD = "varying vec3 vSkinPos;\nvarying vec3 vSkinNormal;\nvarying vec2 vSkinUv;";
const VERTEX_BODY = "vSkinPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvSkinNormal = normalize(mat3(modelMatrix) * objectNormal);\nvSkinUv = uv;";

const HEAD = `
uniform float uNight;
varying vec3 vSkinPos;
varying vec3 vSkinNormal;
varying vec2 vSkinUv;
float skinMetal = 1.0;
float skinPane = 0.0;
float skinLit = 0.0;
vec3 skinRoom = vec3(0.0);
float skinHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float skinNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(skinHash(cell), skinHash(cell + vec2(1.0, 0.0)), blend.x), mix(skinHash(cell + vec2(0.0, 1.0)), skinHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}
vec2 skinFace() {
  vec3 n = normalize(vSkinNormal);
  return abs(n.x) > abs(n.z) ? vec2(vSkinPos.z, vSkinPos.y) : vec2(vSkinPos.x, vSkinPos.y);
}
${CAMPUS_SCANNED ? "" : LINE_GLSL}`;

const WORLD_CELL = (look) => `
vec2 face = skinFace();
vec2 cellId = floor(face / vec2(${f(look.cell[0])}, ${f(look.cell[1])})) + floor(vSkinNormal.xz * 3.0) * 17.0;
vec2 inCell = fract(face / vec2(${f(look.cell[0])}, ${f(look.cell[1])}));
`;

const PANE_CELL = `
vec2 cellId = vec2(floor(vSkinUv.x), floor(vSkinNormal.x * 3.0 + vSkinNormal.z * 7.0));
vec2 inCell = fract(vSkinUv);
`;

function paneFrame({ frame }) {
  return `
{
  float side = max(step(inCell.x, ${f(frame.side)}), step(1.0 - ${f(frame.side)}, inCell.x));
  float rail = max(step(inCell.y, ${f(frame.top)}), step(1.0 - ${f(frame.top)}, inCell.y));
  float bars = max(step(abs(inCell.x - 0.5), ${f(frame.mullion)}), step(abs(inCell.y - ${f(frame.transom)}), ${f(frame.mullion)}));
  float framed = max(max(side, rail), bars);
  skinMetal *= 1.0 - framed;
  skinRoom *= 1.0 - framed;
  diffuseColor.rgb = mix(diffuseColor.rgb, ${linear(frame.color)} * (1.0 - ${f(frame.headShade)} * step(1.0 - ${f(frame.top)}, inCell.y)), framed);
}
`;
}

// 見 docs/技術規範.md 第 9 節第 175 條「第三輪：北面」：bands 沒設不產生程式碼。
const bandsOf = ({ bands = [] }) => bands.map(({ from, to, color, metal }) => `
  {
    float banded = step(${f(from)}, inCell.y) * step(inCell.y, ${f(to)});
    diffuseColor.rgb = mix(diffuseColor.rgb, ${linear(color)}, banded);
    skinMetal = mix(skinMetal, ${f(metal)}, banded);
  }`).join("");

function glassBody(look, cell, key) {
  return `
{
  ${cell}
  skinPane = skinHash(cellId);
  float coated = step(${f(1 - look.coatedShare)}, skinHash(cellId + 3.7));
  diffuseColor.rgb = mix(${linear(look.clear)}, ${linear(look.coated)}, coated);
  float blind = step(${f(1 - look.blinds)}, skinHash(cellId + 11.0));
  float blindHere = blind * step(1.0 - mix(0.3, 1.0, skinHash(cellId + 13.0)), inCell.y);
  float curtain = step(${f(1 - look.curtains)}, skinHash(cellId + 17.0)) * (1.0 - blind);
  float curtainHere = curtain * max(step(inCell.x, 0.3), step(0.7, inCell.x));
  skinMetal = 1.0 - max(blindHere, curtainHere);
${GV?.keys.includes(key) ? glassVary() : ""}
  diffuseColor.rgb = mix(diffuseColor.rgb, ${linear(look.curtainTone)} * (0.75 + 0.25 * step(0.5, fract(inCell.y * ${f(look.slats)}))), blindHere);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${linear(look.curtainTone)} * (0.85 + 0.15 * sin(inCell.x * 60.0)), curtainHere);
  skinLit = step(${f(1 - NIGHT.share)}, skinHash(floor(cellId / vec2(${f(look.litGroup[0])}, ${f(look.litGroup[1])})) + 29.0)) * ${f(look.litGlow)};
  skinRoom = vec3(1.0, 0.95, 0.86) * (${f(look.room)} * (1.0 - uNight) + uNight * skinLit * ${f(NIGHT.glow)}) * mix(0.3, 1.0, skinHash(cellId + 23.0)) * (1.0 - 0.6 * coated * (1.0 - uNight)) * mix(1.0, ${f(TRIM.coveredNight)}, max(blindHere, curtainHere) * uNight);
  ${bandsOf(look)}
  ${look.frame ? paneFrame(look) : ""}
}
`;
}

function glassNormal(look) {
  return `
{
  vec3 n = normalize(vSkinNormal);
  vec2 lean = (vec2(skinPane, skinHash(vec2(skinPane, 9.0))) - 0.5) * ${f(look.tilt * 2)};
  normal = normalize(normal + (viewMatrix * vec4(vec3(n.z, 0.0, -n.x) * lean.x + vec3(0.0, lean.y, 0.0), 0.0)).xyz * skinMetal);
}
`;
}

function dripsOf({ every, sill, reach, depth, columns }) {
  return `
{
  float below = ${f(sill)} - mod(vSkinPos.y, ${f(every)});
  float drip = smoothstep(0.45, 0.85, skinNoise(vec2(skinFace().x * ${f(columns)}, floor(vSkinPos.y / ${f(every)}) * 3.7)));
  diffuseColor.rgb *= 1.0 - ${f(depth)} * drip * step(0.0, below) * exp(-below / ${f(reach)}) * (1.0 - step(0.5, abs(normalize(vSkinNormal).y)));
}
`;
}

function weatherOf(W) {
  const clump = W.clump ? `runs *= smoothstep(${f(W.clump.from)}, ${f(W.clump.to)}, skinNoise(vec2(face.x * ${f(W.clump.scale)}, face.y * ${f(W.clump.scale * W.clump.stretch)}) + 31.0));` : "";
  const moss = W.moss ? `diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${linear(W.moss.tint)}, ${f(W.moss.share)} * runs * upright);` : "";
  return `
{
  vec2 face = skinFace();
  float upright = 1.0 - step(0.5, abs(normalize(vSkinNormal).y));
  float runs = smoothstep(0.5, 0.88, skinNoise(vec2(face.x * ${f(W.streakScale)}, face.y * ${f(W.streakStretch)})));
  ${clump}
  ${moss}
  ${W.under ? `diffuseColor.rgb *= mix(1.0, ${f(W.under)}, step(0.5, -normalize(vSkinNormal).y));` : ""}
  diffuseColor.rgb *= 1.0 - ${f(W.streak)} * runs * upright;
  diffuseColor.rgb *= 1.0 - ${f(W.base)} * (1.0 - smoothstep(0.0, ${f(W.baseReach)}, vSkinPos.y)) * upright;
  diffuseColor.rgb *= 1.0 + ${f(W.patch)} * (skinNoise(face * ${f(W.patchScale)}) - 0.5) * 2.0;
}
${[W.drips ?? []].flat().map(dripsOf).join("")}`;
}

// 見 docs/技術規範.md 第 9 節第 216 條「人言大樓」：tile 是牆面磁磚、every 是樓層高，seams 是每隔幾公尺一道分割縫。
function scannedWall({ tile: { size, joint, grout, tone, offset }, every, seams }) {
  return `
if (abs(normalize(vSkinNormal).y) < 0.5) {
  vec2 face = skinFace();
  diffuseColor.rgb = nearTiles(diffuseColor.rgb, face, vec2(${size.map(f).join(", ")}), ${f(joint)}, ${f(grout)}, ${f(tone)}, ${f(offset)});
  vec2 seamAt = abs(fract(face / vec2(${f(seams.wide)}, ${f(every)}) + vec2(0.5, 0.5)) - 0.5) * vec2(${f(seams.wide)}, ${f(every)});
  diffuseColor.rgb *= mix(1.0, ${f(seams.shade)}, nearLines(seamAt, vec2(${f(seams.wide)}, ${f(every)}), ${f(seams.width)}, nearFoot(face)));
  diffuseColor.rgb = nearWorn(diffuseColor.rgb, face, face.y, ${f(every)} - mod(face.y, ${f(every)}));
  ${glazed(size, joint, offset, "face")}
}`;
}

function stripesOf({ red, light, every, lightShare, soft }) {
  return `
{
  float band = fract(vSkinPos.y / ${f(every)});
  float lightBand = smoothstep(0.0, ${f(soft)}, band) * (1.0 - smoothstep(${f(lightShare)}, ${f(lightShare + soft)}, band));
  diffuseColor.rgb *= mix(${linear(red)}, ${linear(light)}, lightBand);
}
`;
}

// 流暢版的人言牆面：沒有掃描貼圖，只畫磚縫、分割縫、牆腳髒污。
function plainWall({ tile: { size, joint, grout }, every, seams, lite }) {
  return `
if (abs(normalize(vSkinNormal).y) < 0.5) {
  vec2 face = skinFace();
  vec2 size = vec2(${size.map(f).join(", ")});
  vec2 room = vec2(${f(seams.wide)}, ${f(every)});
  vec2 inTile = fract(face / size) * size;
  vec2 seamAt = abs(fract(face / room + 0.5) - 0.5) * room;
  diffuseColor.rgb *= mix(1.0, ${f(grout)}, nearLines(min(inTile, size - inTile), size, ${f(joint)}, nearFoot(face)));
  diffuseColor.rgb *= mix(1.0, ${f(seams.shade)}, nearLines(seamAt, room, ${f(seams.width)}, nearFoot(face)));
  diffuseColor.rgb *= 1.0 + ${f(lite.patch)} * (skinNoise(face * vec2(0.5, 0.22)) - 0.5);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${linear(lite.dirt)}, 1.0 - smoothstep(0.0, ${f(lite.reach)}, face.y + skinNoise(face * 2.7) * ${f(lite.reach)}));
}`;
}

const wallOf = ({ scan, weather }) => {
  if (CAMPUS_SCANNED && scan) return scannedWall(scan);
  return CAMPUS_LINES && scan ? plainWall(scan) : weatherOf(weather);
};

function hooked(material, key, fragmentParts) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = FACADE_NIGHT;
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    shader.fragmentShader = fragmentParts.reduce((source, [anchor, code]) => injectAfter(source, anchor, code), injectAfter(shader.fragmentShader, "#include <common>", HEAD));
  };
  material.customProgramCacheKey = () => `landmark-skin-${key}${GV?.keys.includes(key) ? "-vary" : ""}`;
  return material;
}

function glassSkin(look, key, cell) {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: look.roughness[0], metalness: 1 });
  return hooked(material, key, [
    ["#include <color_fragment>", glassBody(look, cell, key)],
    ["#include <roughnessmap_fragment>", `roughnessFactor = mix(${f(TRIM.frameRoughness)}, mix(${f(look.roughness[0])}, ${f(look.roughness[1])}, skinPane), skinMetal);`],
    ["#include <metalnessmap_fragment>", "metalnessFactor = skinMetal;"],
    ["#include <normal_fragment_maps>", glassNormal(look)],
    ["#include <emissivemap_fragment>", "totalEmissiveRadiance += skinRoom;"],
  ]);
}

function tileSkin(textures, { texture, tint, meters, gain, weather, stripes, scan }, key) {
  const material = new THREE.MeshStandardMaterial({ ...textures.set(texture), color: new THREE.Color(CAMPUS_LINES && scan ? scan.tint : tint).multiplyScalar(gain) });
  material.userData.meters = meters;
  return hooked(material, key, [["#include <color_fragment>", `${stripes ? stripesOf(stripes) : ""}${wallOf({ scan, weather })}`]]);
}

export function landmarkSkins(textures) {
  const S = LANDMARK_SKINS;
  return [
    [SKIN_KEYS.brick, tileSkin(textures, S.brick, "brick")],
    [SKIN_KEYS.podium, tileSkin(textures, S.podium, "podium")],
    [SKIN_KEYS.cream, tileSkin(textures, S.cream, "cream")],
    [SKIN_KEYS.stained, tileSkin(textures, S.stained, "stained")],
    [SKIN_KEYS.window, glassSkin(S.window, "window", WORLD_CELL(S.window))],
    [SKIN_KEYS.pane, glassSkin(S.pane, "pane", PANE_CELL)],
    [SKIN_KEYS.curtain, glassSkin(S.curtain, "curtain", WORLD_CELL(S.curtain))],
    [SKIN_KEYS.shopfront, glassSkin(S.shopfront, "shopfront", WORLD_CELL(S.shopfront))],
    [SKIN_KEYS.lobby, glassSkin(S.lobby, "lobby", PANE_CELL)],
    [SKIN_KEYS.tall, glassSkin(S.tall, "tall", PANE_CELL)],
  ];
}
