import * as THREE from "three";
import { glsl, glslVec3 } from "./groundFrame.js";
import { GRASS_WEAR } from "./fieldWearConfig.js";

// 出處：docs/技術規範.md 第 9 節第 38 條（草地：踩出來的小路、跑道邊的雜草、禿處露出真的泥土貼圖）。
const { maxPaths, pathRagged, weeds, soil, flattened, kerbBald } = GRASS_WEAR;
const NOWHERE = 1e4;

export const GRASS_PATH_GLSL = `
uniform vec4 uGrassPaths[${maxPaths}];
uniform float uGrassPathWidth[${maxPaths}];
uniform float uGrassPathDepth[${maxPaths}];
float grassPathWear(vec2 p, vec2 uw) {
  float worn = 0.0;
  float ragged = (venueNoise(p / ${glsl(pathRagged.meters)}) - 0.5) * ${glsl(pathRagged.share)};
  for (int index = 0; index < ${maxPaths}; index++) {
    vec2 from = uGrassPaths[index].xy;
    vec2 span = uGrassPaths[index].zw - from;
    float t = clamp(dot(uw - from, span) / max(dot(span, span), 0.0001), 0.0, 1.0);
    float off = length(uw - from - span * t) / max(uGrassPathWidth[index] * 0.5, 0.001) + ragged;
    worn = max(worn, (1.0 - smoothstep(0.35, 1.0, off)) * uGrassPathDepth[index]);
  }
  return worn;
}`;

export function pathUniforms(venueId) {
  const paths = GRASS_WEAR.paths[venueId] ?? [];
  const slots = Array.from({ length: maxPaths }, (_, index) => paths[index] ?? null);
  return {
    uGrassPaths: { value: slots.map((item) => (item ? new THREE.Vector4(...item.from, ...item.to) : new THREE.Vector4(NOWHERE, NOWHERE, NOWHERE, NOWHERE))) },
    uGrassPathWidth: { value: slots.map((item) => item?.width ?? 1) },
    uGrassPathDepth: { value: slots.map((item) => item?.depth ?? 0) },
  };
}

export function soilUniforms(textures, venueId) {
  if (!Object.hasOwn(GRASS_WEAR.tints, venueId)) throw new Error(`草地泥土沒有「${venueId}」這個場地的顏色（GRASS_WEAR.tints）`);
  const tint = GRASS_WEAR.tints[venueId];
  return { uSoilMap: { value: textures.set(soil.texture).map }, uSoilTint: { value: new THREE.Vector3(...tint) }, uSoilKerb: { value: kerbBald.depth[venueId] ?? 0 } };
}

export const SOIL_HEAD = "\nuniform sampler2D uSoilMap;\nuniform vec3 uSoilTint;\nuniform float uSoilKerb;";

export const SOIL_COLOUR = `texture2D(uSoilMap, vGround / ${glsl(soil.tile)}).rgb * uSoilTint`;

export const WEEDS = `
{
  vec2 weedUW = venueLocal(vGround);
  float weedRim = venueRim(weedUW);
  float weedZone = smoothstep(${glsl(weeds.from)}, ${glsl(weeds.from + 0.5)}, weedRim) * (1.0 - smoothstep(${glsl(weeds.to - 0.2)}, ${glsl(weeds.to)}, weedRim));
  float weedClump = smoothstep(${glsl(weeds.threshold[0])}, ${glsl(weeds.threshold[1])}, texNoise(vGround / ${glsl(weeds.meters)} + 61.0) * 0.7 + texNoise(vGround / ${glsl(weeds.fine)} + 5.0) * 0.3) * weedZone;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${glslVec3(weeds.tint)} * ${glsl(weeds.dark)}, weedClump);
  float weedFlower = smoothstep(${glsl(weeds.flowers.from)}, ${glsl(weeds.flowers.to)}, texNoise(vGround / ${glsl(weeds.flowers.meters)} + 17.0)) * weedClump;
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glslVec3(weeds.flowers.color)} * 0.6, weedFlower);
  float kerbRag = (texNoise(vGround / ${glsl(kerbBald.meters)} + 3.0) - 0.5) * ${glsl(kerbBald.ragged)} + (texNoise(vGround / ${glsl(kerbBald.fine)}) - 0.5) * ${glsl(kerbBald.ragged * 0.5)};
  float kerbBare = smoothstep(${glsl(-kerbBald.width)}, ${glsl(-kerbBald.width * 0.4)}, weedRim + kerbRag) * step(weedRim, 0.05) * uSoilKerb;
  diffuseColor.rgb = mix(diffuseColor.rgb, ${SOIL_COLOUR}, kerbBare);
  float weedPath = grassPathWear(vGround, weedUW);
  diffuseColor.rgb *= mix(vec3(1.0), ${glslVec3(flattened.tint)} * ${glsl(flattened.lift)}, smoothstep(0.0, 0.4, weedPath) * (1.0 - smoothstep(0.4, 0.8, weedPath)));
}`;
