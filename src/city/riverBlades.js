import * as THREE from "three";
import { injectAfter, injectInstead } from "../shaderInject.js";
import { bladeField } from "../venue/bladeField.js";
import { AREAS } from "./cityConfig.js";
import { GRASS_NOISE_GLSL } from "./grassVariety.js";
import { GRASS_VARIETY as G } from "./qijiaochuanLook.js";
import { GRASS_MASK, RIVER_BLADES as B } from "./riverGrassConfig.js";
import { bareShapes, createGrassMask, siteBare } from "./riverGrassMask.js";

const f = (value) => Number(value).toFixed(4);
const v3 = (list) => `vec3(${list.map(f).join(", ")})`;
const MASK_SIDE = (B.range + GRASS_MASK.step) * 2;

const VERTEX_HEAD = `attribute vec2 bladeCell;
uniform sampler2D uGrassMask;
uniform vec2 uGrassCentre;
varying vec3 vBladeShade;
varying vec2 vBladeUv;
varying vec4 vBladeDry;
${GRASS_NOISE_GLSL}
vec3 bladeHue(vec2 p) {
  float hue = grassNoise(p / ${f(G.hue.meters)}) * 0.7 + grassNoise(p / ${f(G.hue.meters * 0.37)} + 9.0) * 0.3;
  return mix(${v3(G.hue.cool)}, ${v3(G.hue.warm)}, smoothstep(0.25, 0.75, hue));
}
float bladeDryAt(vec2 p) {
  return smoothstep(${f(G.dry.from)}, ${f(G.dry.to)}, grassNoise(p / ${f(G.dry.meters)} + 31.0) * 0.75 + grassNoise(p / ${f(G.dry.meters * 0.3)}) * 0.25);
}
float bladeBald(vec2 p) {
  return smoothstep(${f(G.bald.from)}, ${f(G.bald.to)}, grassNoise(p / ${f(G.bald.meters)} + 57.0) * 0.6 + grassNoise(p / ${f(G.bald.fine)} + 3.0) * 0.4);
}`;

const VERTEX_BODY = `vec3 transformed;
{
  vec2 cell = floor(cameraPosition.xz / ${f(B.cell)}) + bladeCell;
  vec2 seed = cell + vec2(position.z * 7.13, position.z * 3.71);
  vec2 root = (cell + vec2(grassHash(seed), grassHash(seed + 11.1))) * ${f(B.cell)};
  float fade = 1.0 - smoothstep(${f(B.fadeFrom)}, ${f(B.range)}, length(root - cameraPosition.xz));
  float grown = smoothstep(0.5, 0.95, textureLod(uGrassMask, (root - uGrassCentre) / ${f(MASK_SIDE)} + 0.5, 0.0).r) * (1.0 - bladeBald(root));
  float clump = 0.4 + 0.6 * smoothstep(0.2, 0.7, grassNoise(root / ${f(B.clumpMeters)}));
  float high = mix(${f(B.height[0])}, ${f(B.height[1])}, grassHash(seed + 23.7)) * fade * grown * clump;
  float turn = grassHash(seed + 37.3) * 6.2831853;
  vec2 dir = vec2(cos(turn), sin(turn));
  float wide = mix(${f(B.width[0])}, ${f(B.width[1])}, grassHash(seed + 51.9)) * step(0.004, high);
  float up = position.y;
  vec2 spot = root + vec2(-dir.y, dir.x) * position.x * wide * 0.5 + dir * ${f(B.lean)} * high * up * up;
  transformed = vec3(spot.x, ${f(B.lift)} + high * up, spot.y);
  float tip = mix(${f(B.tip[0])}, ${f(B.tip[1])}, grassHash(seed + 67.1));
  vBladeShade = bladeHue(root) * mix(${f(B.root)}, tip, up);
  vBladeDry = vec4(${v3(G.dry.color)}, bladeDryAt(root) * 0.6);
  vBladeUv = root / uBladeTile;
}`;

const FRAGMENT_HEAD = `uniform sampler2D uBladeMap;
varying vec3 vBladeShade;
varying vec2 vBladeUv;
varying vec4 vBladeDry;`;

const FRAGMENT_SHADE = `diffuseColor.rgb *= textureLod(uBladeMap, vBladeUv, ${f(B.mipLevel)}).rgb;
diffuseColor.rgb = mix(diffuseColor.rgb, vBladeDry.rgb, vBladeDry.a) * vBladeShade;`;

function bladeMaterial(uniforms) {
  const material = new THREE.MeshStandardMaterial({ color: AREAS[B.kind].tint, roughness: B.roughness, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const head = injectAfter(shader.vertexShader, "#include <common>", `uniform float uBladeTile;\n${VERTEX_HEAD}`);
    const normal = injectInstead(head, "#include <beginnormal_vertex>", "vec3 objectNormal = vec3(0.0, 1.0, 0.0);");
    shader.vertexShader = injectInstead(normal, "#include <begin_vertex>", VERTEX_BODY);
    const fragment = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <color_fragment>", FRAGMENT_SHADE);
    shader.fragmentShader = injectAfter(fragment, "#include <normal_fragment_begin>", "normal = normalize( vNormal );");
  };
  material.customProgramCacheKey = () => "river-grass-blades";
  return material;
}

const sources = new Map();
const painted = { version: 0 };

export function plantGrass(plan, promenade) {
  if (!B.on) return () => undefined;
  const key = Symbol("grass");
  sources.set(key, bareShapes(plan, promenade));
  painted.version += 1;
  return () => {
    sources.delete(key);
    painted.version += 1;
  };
}

function maskFollower(mask, centre) {
  let version = -1;
  return ({ position: { x, z } }) => {
    const moved = Math.max(Math.abs(x - centre.x), Math.abs(z - centre.y)) > GRASS_MASK.step / 2;
    if (!moved && version === painted.version) return true;
    version = painted.version;
    centre.set(x, z);
    mask.paint([x, z], [...sources.values()].flat());
    return true;
  };
}

export function buildRiverBlades(plan, textures) {
  if (!B.on) return new THREE.Group();
  plantGrass(plan, null);
  sources.set("site", siteBare());
  const mask = createGrassMask(MASK_SIDE);
  const centre = new THREE.Vector2(Infinity, Infinity);
  const { texture, tile } = AREAS[B.kind];
  const uniforms = { uGrassMask: { value: mask.texture }, uGrassCentre: { value: centre }, uBladeMap: { value: textures.set(texture).map }, uBladeTile: { value: tile } };
  return bladeField(B, bladeMaterial(uniforms), maskFollower(mask, centre));
}
