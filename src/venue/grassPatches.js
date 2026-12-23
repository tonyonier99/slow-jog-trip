import * as THREE from "three";
import { extendShader, injectAfter, injectInstead } from "../shaderInject.js";
import { GRASS_PATCH } from "./grassPatchConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 220 條「椰子樹腳的草」：草邊參差、外圍露一圈土，沒有框。
const f = (value) => value.toFixed(3);
const CORNERS = Object.freeze([[-1, -1], [1, -1], [1, 1], [-1, 1]]);
const FACES = Object.freeze([0, 2, 1, 0, 3, 2]);

function cornersOf({ x, z, yaw }, { half, wide }) {
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  return CORNERS.map(([a, b]) => [a * half, b * wide]).map(([along, across]) => ({ along, across, at: [x + along * cos + across * sin, z - along * sin + across * cos] }));
}

function patchGeometry(spots, shape, meters) {
  const quads = spots.map((spot) => cornersOf(spot, shape));
  const list = (read) => new Float32Array(quads.flatMap((quad, index) => quad.flatMap((corner) => read(corner, index))));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(list(({ at: [x, z] }) => [x, shape.lift, z]), 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(list(() => [0, 1, 0]), 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(list(({ at: [x, z] }) => [x / meters, z / meters]), 2));
  geometry.setAttribute("tuft", new THREE.BufferAttribute(list(({ along, across }, index) => [along, across, index]), 3));
  geometry.setIndex(quads.flatMap((_, index) => FACES.map((corner) => index * CORNERS.length + corner)));
  return geometry;
}

const COMMON = `#include <common>
varying vec3 vTuft;
float tuftHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float tuftNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(tuftHash(cell), tuftHash(cell + vec2(1.0, 0.0)), blend.x), mix(tuftHash(cell + vec2(0.0, 1.0)), tuftHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}`;

function patchShade({ half, wide }) {
  const { broad, fine, ragged, soil, soilBand, soft, patchy } = GRASS_PATCH;
  const [r, g, b] = new THREE.Color(soil).toArray().map(f);
  return `#include <map_fragment>
  vec2 tuftAt = vTuft.xy + vTuft.z * vec2(17.3, 9.1);
  vec2 tuftEdge = vec2(${f(half)}, ${f(wide)}) - abs(vTuft.xy);
  float tuftIn = min(tuftEdge.x, tuftEdge.y) - ${f(ragged)} * (tuftNoise(tuftAt / ${f(broad)}) * 0.65 + tuftNoise(tuftAt / ${f(fine)}) * 0.35);
  float tuftBare = smoothstep(${f(patchy[0])}, ${f(patchy[1])}, tuftNoise(tuftAt / ${f(broad * 0.8)} + 31.0));
  float tuftGrown = smoothstep(0.0, ${f(soilBand)}, tuftIn - ${f(soilBand)} * tuftNoise(tuftAt / ${f(fine * 0.6)})) * (1.0 - tuftBare);
  diffuseColor.rgb = mix(vec3(${r}, ${g}, ${b}) * (0.8 + 0.4 * tuftNoise(tuftAt / 0.03)), diffuseColor.rgb, tuftGrown);
  diffuseColor.a *= smoothstep(0.0, ${f(soft)}, tuftIn);`;
}

const grown = (material, shape) => extendShader(material, `grass-patch-${shape.half}-${shape.wide}`, (shader) => {
  shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "attribute vec3 tuft;\nvarying vec3 vTuft;"), "#include <begin_vertex>", "vTuft = tuft;");
  shader.fragmentShader = injectInstead(injectInstead(shader.fragmentShader, "#include <common>", COMMON), "#include <map_fragment>", patchShade(shape));
});

export function buildGrassPatches(spots, shape, textures) {
  if (spots.length === 0) return [];
  const { texture, tint, meters, roughness } = GRASS_PATCH.grass;
  const { map, normalMap } = textures.set(texture);
  const plain = new THREE.MeshStandardMaterial({ map, normalMap, color: tint, roughness, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new THREE.Mesh(patchGeometry(spots, shape, meters), grown(plain, shape));
  mesh.receiveShadow = true;
  return [mesh];
}
