// 規則見 docs/技術規範.md 第 9 節第 59 條（立體遠山的林相、空氣透視、山腰雲帶）。
import * as THREE from "three";
import { injectAfter as after, injectInstead as instead } from "../shaderInject.js";
import { TERRAIN } from "./terrainConfig.js";
import { CITY } from "./cityConfig.js";

const f = (value) => value.toFixed(4);
const { ring, look, canopy, clouds } = TERRAIN;
// 規則見 docs/技術規範.md 第 9 節第 109 條（CITY.terrainHaze 蓋過遠山的空氣色與濃度，沒設照舊）。
const haze = { ...TERRAIN.haze, ...(CITY.terrainHaze ?? {}) };
const linear = (hex) => new THREE.Color(hex);

const VERTEX_HEAD = `
uniform float uGround;
varying vec3 vReal;
varying float vFar;
varying float vUp;`;

const VERTEX_PROJECT = `
vec3 transformed;
{
  vec2 rel = position.xz - cameraPosition.xz;
  float dist = max(length(rel), 1.0);
  float squeezed = dist < ${f(ring.from)} ? ${f(ring.near)} * dist / ${f(ring.from)} : ${f(ring.near)} + ${f(ring.far - ring.near)} * min(1.0, log(dist / ${f(ring.from)}) / ${f(Math.log(ring.to / ring.from))});
  float drop = ${(1 - TERRAIN.refraction) / (2 * TERRAIN.earthRadius)} * dist * dist;
  float rise = (position.y - drop - uGround - cameraPosition.y) / dist;
  transformed = vec3(cameraPosition.x + rel.x / dist * squeezed, cameraPosition.y + rise * squeezed, cameraPosition.z + rel.y / dist * squeezed);
  vReal = position;
  vFar = dist;
  vUp = normal.y;
}`;

const FRAGMENT_HEAD = `
uniform float uGround;
uniform vec3 uForest;
uniform vec3 uForestDeep;
uniform vec3 uRock;
uniform vec3 uAlpine;
uniform vec3 uTint;
uniform sampler2D uRelief;
uniform vec4 uReliefFrame;
varying vec3 vReal;
varying float vFar;
varying float vUp;
float hillHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hillNoise(vec2 p) {
  vec2 cell = floor(p); vec2 t = fract(p); t = t * t * (3.0 - 2.0 * t);
  return mix(mix(hillHash(cell), hillHash(cell + vec2(1.0, 0.0)), t.x), mix(hillHash(cell + vec2(0.0, 1.0)), hillHash(cell + vec2(1.0, 1.0)), t.x), t.y);
}`;

const FRAGMENT_NORMAL = "normal = normalize(mat3(viewMatrix) * reliefUp);";

const FRAGMENT_COLOR = `
vec2 reliefPacked = texture2D(uRelief, (vReal.xz - uReliefFrame.xy) / uReliefFrame.zw).rg * 2.0 - 1.0;
vec3 reliefUp = normalize(vec3(reliefPacked.x * ${f(look.relief)}, sqrt(max(1.0 - dot(reliefPacked, reliefPacked), 0.0025)), reliefPacked.y * ${f(look.relief)}));
{
  vec3 ground = mix(uForest, uForestDeep, hillNoise(vReal.xz / ${f(look.patchMeters)}));
  ground = mix(ground, uRock, 1.0 - smoothstep(${f(look.steep[1])}, ${f(look.steep[0])}, reliefUp.y));
  ground = mix(ground, uAlpine, smoothstep(${f(look.alpineFrom[0])}, ${f(look.alpineFrom[1])}, vReal.y));
  vec2 crowns = vReal.xz / ${f(canopy.meters[0])};
  float grain = ${f(canopy.mix[0])} * hillNoise(crowns) + ${f(canopy.mix[1])} * hillNoise(vReal.xz / ${f(canopy.meters[1])} + 7.3);
  float sharp = 1.0 - smoothstep(${f(canopy.fade[0])}, ${f(canopy.fade[1])}, length(fwidth(crowns)));
  diffuseColor.rgb = ground * ${f(look.tone)} * (1.0 + ${f(canopy.depth)} * (grain - 0.5) * 2.0 * sharp);
}`;

const FRAGMENT_AIR = `
{
  float lum = dot(fogColor, vec3(0.333));
  vec3 air = mix(fogColor, uTint * lum * ${f(haze.dim)} / max(dot(uTint, vec3(0.333)), 0.001), ${f(haze.tintShare)});
  float thick = ${f(haze.most)} * (1.0 - exp(-vFar / ${f(haze.meters)}));
  thick = clamp(thick + ${f(haze.foot)} * (1.0 - smoothstep(0.0, ${f(haze.footRise)}, vReal.y - uGround)), 0.0, 1.0);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, air, thick);
  float band = smoothstep(${f(clouds.from)}, ${f(clouds.mid)}, vReal.y) * (1.0 - smoothstep(${f(clouds.mid)}, ${f(clouds.to)}, vReal.y));
  vec2 puff = vReal.xz / ${f(clouds.meters)};
  float cover = ${f(clouds.mix[0])} * hillNoise(puff) + ${f(clouds.mix[1])} * hillNoise(puff * ${f(clouds.fine)} + 3.1);
  float cloud = band * smoothstep(${f(clouds.cover - clouds.soft)}, ${f(clouds.cover + clouds.soft)}, cover) * ${f(clouds.amount)};
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * ${f(clouds.gain)}, cloud);
}`;

export function terrainMaterial(relief, field) {
  const material = new THREE.MeshStandardMaterial({ roughness: 1, depthWrite: false, envMapIntensity: look.sky });
  const ground = { value: 0 };
  material.userData.ground = ground;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uGround: ground,
      uForest: { value: linear(look.forest) },
      uForestDeep: { value: linear(look.forestDeep) },
      uRock: { value: linear(look.rock) },
      uAlpine: { value: linear(look.alpine) },
      uTint: { value: linear(haze.tint) },
      uRelief: { value: relief },
      uReliefFrame: { value: new THREE.Vector4(field.west, field.north, (field.columns - 1) * field.cell, (field.rows - 1) * field.cell) },
    });
    shader.vertexShader = instead(after(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_PROJECT);
    const fragment = after(after(after(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <normal_fragment_maps>", FRAGMENT_NORMAL), "#include <color_fragment>", FRAGMENT_COLOR);
    shader.fragmentShader = instead(fragment, "#include <fog_fragment>", FRAGMENT_AIR);
  };
  material.customProgramCacheKey = () => "terrain-ring";
  return material;
}
