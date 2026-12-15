import * as THREE from "three";
import { injectAfter } from "../shaderInject.js";
import { LANDMARK_SKINS, SKIN_KEYS } from "./landmarkSkinConfig.js";

const f = (value) => value.toFixed(3);
const linear = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const { weather: W } = LANDMARK_SKINS;

const VERTEX_HEAD = "varying vec3 vSkinPos;\nvarying vec3 vSkinNormal;";
const VERTEX_BODY = "vSkinPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvSkinNormal = normalize(mat3(modelMatrix) * objectNormal);";

const HEAD = `
varying vec3 vSkinPos;
varying vec3 vSkinNormal;
float skinMetal = 1.0;
float skinPane = 0.0;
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
`;

function glassBody(look) {
  return `
{
  vec2 face = skinFace();
  vec2 cellId = floor(face / vec2(${f(look.cell[0])}, ${f(look.cell[1])})) + floor(vSkinNormal.xz * 3.0) * 17.0;
  vec2 inCell = fract(face / vec2(${f(look.cell[0])}, ${f(look.cell[1])}));
  skinPane = skinHash(cellId);
  float coated = step(${f(1 - look.coatedShare)}, skinHash(cellId + 3.7));
  diffuseColor.rgb = mix(${linear(look.clear)}, ${linear(look.coated)}, coated);
  float blind = step(${f(1 - look.blinds)}, skinHash(cellId + 11.0));
  float blindHere = blind * step(1.0 - mix(0.3, 1.0, skinHash(cellId + 13.0)), inCell.y);
  float curtain = step(${f(1 - look.curtains)}, skinHash(cellId + 17.0)) * (1.0 - blind);
  float curtainHere = curtain * max(step(inCell.x, 0.3), step(0.7, inCell.x));
  skinMetal = 1.0 - max(blindHere, curtainHere);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${linear(look.curtainTone)} * (0.75 + 0.25 * step(0.5, fract(inCell.y * ${f(look.slats)}))), blindHere);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${linear(look.curtainTone)} * (0.85 + 0.15 * sin(inCell.x * 60.0)), curtainHere);
  skinRoom = vec3(1.0, 0.95, 0.86) * ${f(look.room)} * skinMetal * mix(0.3, 1.0, skinHash(cellId + 23.0)) * (1.0 - 0.6 * coated);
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

const WEATHER = `
{
  vec2 face = skinFace();
  float upright = 1.0 - step(0.5, abs(normalize(vSkinNormal).y));
  float runs = smoothstep(0.5, 0.88, skinNoise(vec2(face.x * ${f(W.streakScale)}, face.y * ${f(W.streakStretch)})));
  diffuseColor.rgb *= 1.0 - ${f(W.streak)} * runs * upright;
  diffuseColor.rgb *= 1.0 - ${f(W.base)} * (1.0 - smoothstep(0.0, ${f(W.baseReach)}, vSkinPos.y)) * upright;
  diffuseColor.rgb *= 1.0 + ${f(W.patch)} * (skinNoise(face * ${f(W.patchScale)}) - 0.5) * 2.0;
}
`;

function hooked(material, key, fragmentParts) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    shader.fragmentShader = fragmentParts.reduce((source, [anchor, code]) => injectAfter(source, anchor, code), injectAfter(shader.fragmentShader, "#include <common>", HEAD));
  };
  material.customProgramCacheKey = () => `landmark-skin-${key}`;
  return material;
}

function glassSkin(look, key) {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: look.roughness[0], metalness: 1 });
  return hooked(material, key, [
    ["#include <color_fragment>", glassBody(look)],
    ["#include <roughnessmap_fragment>", `roughnessFactor = mix(0.85, mix(${f(look.roughness[0])}, ${f(look.roughness[1])}, skinPane), skinMetal);`],
    ["#include <metalnessmap_fragment>", "metalnessFactor = skinMetal;"],
    ["#include <normal_fragment_maps>", glassNormal(look)],
    ["#include <emissivemap_fragment>", "totalEmissiveRadiance += skinRoom;"],
  ]);
}

function tileSkin(textures, { texture, tint, meters, gain }, key) {
  const material = new THREE.MeshStandardMaterial({ ...textures.set(texture), color: new THREE.Color(tint).multiplyScalar(gain) });
  material.userData.meters = meters;
  return hooked(material, key, [["#include <color_fragment>", WEATHER]]);
}

export function landmarkSkins(textures) {
  return [
    [SKIN_KEYS.brick, tileSkin(textures, LANDMARK_SKINS.brick, "brick")],
    [SKIN_KEYS.cream, tileSkin(textures, LANDMARK_SKINS.cream, "cream")],
    [SKIN_KEYS.window, glassSkin(LANDMARK_SKINS.window, "window")],
    [SKIN_KEYS.curtain, glassSkin(LANDMARK_SKINS.curtain, "curtain")],
    [SKIN_KEYS.shopfront, glassSkin(LANDMARK_SKINS.shopfront, "shopfront")],
  ];
}
