// 規則見 docs/技術規範.md 第 9 節第 67、69 條。
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { CITY } from "./cityConfig.js";
import { HOUSE_KIT } from "./houseKitConfig.js";
import { injectAfter, injectInstead } from "../shaderInject.js";
import { FACADE_NIGHT } from "./facadeNight.js";

async function fetchLayout() {
  const response = await fetch(`${HOUSE_KIT.folder}/${HOUSE_KIT.layout}`);
  if (!response.ok) throw new Error(`房子零件圖集說明下載失敗（${response.status}）`);
  const layout = await response.json().catch(() => {
    throw new Error("房子零件圖集說明讀不出來（不是合法的 JSON）");
  });
  if (!layout?.tiles || !Array.isArray(layout.models) || !Number.isFinite(layout.pad) || !Number.isFinite(layout.atlas) || !Number.isFinite(layout.width)) throw new Error("房子零件圖集說明缺少格子、尺寸或模型清單");
  return layout;
}

function modelOf(mesh) {
  const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
  geometry.applyMatrix4(mesh.matrixWorld);
  const uv = Float32Array.from(geometry.getAttribute("uv").array);
  // glTF 的 UV 原點在左上，Blender 與本專案的貼圖（載入時上下翻）在左下，要翻回來。
  for (let at = 1; at < uv.length; at += 2) uv[at] = 1 - uv[at];
  return Object.freeze({ position: geometry.getAttribute("position").array, normal: geometry.getAttribute("normal").array, uv });
}

function tilesOf(layout) {
  return Object.freeze(Object.fromEntries(Object.entries(layout.tiles).map(([name, { rect, meters }]) => [name, Object.freeze({ rect: Object.freeze(rect), meters })])));
}

export async function loadHouseKit() {
  if (!CITY.houseKit) return null;
  const [layout, gltf] = await Promise.all([fetchLayout(), new GLTFLoader().loadAsync(`${HOUSE_KIT.folder}/${HOUSE_KIT.models}`)]);
  gltf.scene.updateMatrixWorld(true);
  const models = {};
  gltf.scene.traverse((node) => {
    if (node.isMesh) models[node.name] = modelOf(node);
  });
  const missing = layout.models.filter((name) => !models[name]);
  if (missing.length > 0) throw new Error(`房子零件模型缺少：${missing.join("、")}`);
  return Object.freeze({ layout, tiles: tilesOf(layout), models: Object.freeze(models) });
}

const SAMPLE_HEAD = (cap, glow) => `
varying vec4 vKitTile;
uniform sampler2D kitSigns;
uniform float uNight;
bool kitSigned() { return vKitTile.z < 0.0; }
vec4 kitSample(sampler2D atlas, vec2 uv) {
  bool tiled = vKitTile.z > 0.0;
  vec2 span = tiled ? vec2(vKitTile.z, abs(vKitTile.w)) : vec2(1.0);
  vec2 dx = dFdx(uv) * span;
  vec2 dy = dFdy(uv) * span;
  float widest = max(length(dx), length(dy));
  float keep = widest > ${cap} ? ${cap} / widest : 1.0;
  vec2 at = tiled ? vKitTile.xy + fract(uv) * span : uv;
  return textureGrad(atlas, at, dx * keep, dy * keep);
}
vec4 kitMap(sampler2D atlas, vec2 uv) {
  if (!kitSigned()) return kitSample(atlas, uv);
  return texture(kitSigns, vKitTile.xy + clamp(uv, 0.0, 1.0) * vec2(-vKitTile.z, abs(vKitTile.w)));
}
vec4 kitPlain(sampler2D atlas, vec2 uv, vec4 sign) {
  return kitSigned() ? sign : kitSample(atlas, uv);
}
float kitGlow() { return vKitTile.w < 0.0 ? uNight * ${glow} : 0.0; }
`;

const SAMPLED = Object.freeze([
  ["map_fragment", "texture2D( map, vMapUv )", "kitMap( map, vMapUv )"],
  ["normal_fragment_maps", "texture2D( normalMap, vNormalMapUv )", "kitPlain( normalMap, vNormalMapUv, vec4(0.5, 0.5, 1.0, 1.0) )"],
  ["roughnessmap_fragment", "texture2D( roughnessMap, vRoughnessMapUv )", `kitPlain( roughnessMap, vRoughnessMapUv, vec4(1.0, ${HOUSE_KIT.signSurface.rough.toFixed(2)}, 0.0, 1.0) )`],
  ["metalnessmap_fragment", "texture2D( metalnessMap, vMetalnessMapUv )", "kitPlain( metalnessMap, vMetalnessMapUv, vec4(1.0, 1.0, 0.0, 1.0) )"],
]);

function resampled(chunk, from, to) {
  const source = THREE.ShaderChunk[chunk];
  if (!source.includes(from)) throw new Error(`著色程式片段 ${chunk} 找不到 ${from}（three.js 版本可能改了）`);
  return source.split(from).join(to);
}

const ALPHA_FROM_PACKED = "\ndiffuseColor.a *= kitPlain( roughnessMap, vRoughnessMapUv, vec4(1.0) ).r;";
const GLOW = "\ntotalEmissiveRadiance += diffuseColor.rgb * kitGlow();";

function patchShader(shader, cap, signs) {
  shader.uniforms.kitSigns = { value: signs };
  shader.uniforms.uNight = FACADE_NIGHT;
  shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "attribute vec4 kitTile;\nvarying vec4 vKitTile;"), "#include <begin_vertex>", "vKitTile = kitTile;");
  let fragment = injectAfter(shader.fragmentShader, "#include <common>", SAMPLE_HEAD(cap, HOUSE_KIT.signSurface.glow.toFixed(2)));
  SAMPLED.forEach(([chunk, from, to]) => {
    fragment = injectInstead(fragment, `#include <${chunk}>`, resampled(chunk, from, to));
  });
  fragment = injectAfter(fragment, "#include <emissivemap_fragment>", GLOW);
  shader.fragmentShader = injectAfter(fragment, "#include <alphamap_fragment>", ALPHA_FROM_PACKED);
}

export function createHouseMaterial(textures, house, signs) {
  const set = textures.set(HOUSE_KIT.texture);
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, map: set.map, normalMap: set.normalMap, roughnessMap: set.roughnessMap, metalnessMap: set.roughnessMap, roughness: 1, metalness: 1, alphaTest: HOUSE_KIT.alphaCut });
  const cap = (house.layout.pad / Math.max(house.layout.atlas, house.layout.width) / 2).toFixed(6);
  material.onBeforeCompile = (shader) => patchShader(shader, cap, signs);
  material.customProgramCacheKey = () => "house-kit";
  return material;
}
