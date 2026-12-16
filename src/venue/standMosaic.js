import * as THREE from "three";
import { MOSAIC } from "./edgeConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 54 條。
const vec3 = (hex) => new THREE.Color(hex);
const glslType = (value) => (value instanceof THREE.Color ? "vec3" : value instanceof THREE.Vector2 ? "vec2" : "float");

const MOSAIC_GLSL = `
float mosaicHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float mosaicNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mosaicHash(i), mosaicHash(i + vec2(1.0, 0.0)), u.x), mix(mosaicHash(i + vec2(0.0, 1.0)), mosaicHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
vec3 mosaicColour(vec2 uv) {
  vec2 cell = floor(uv / uTile);
  vec2 centre = (cell + 0.5) * uTile;
  float across = dot(centre - uBandOrigin, uBandNormal) + (mosaicNoise(centre * uWobbleScale) - 0.5) * uWobble;
  float inBand = step(abs(across), uBandHalf);
  float lane = inBand * step(0.5, fract(across / uLaneEvery + 0.5)) * step(abs(across), uBandHalf - uLaneEvery * 0.5);
  float blotch = mosaicNoise(centre * uPatchScale);
  vec3 field = mix(uGreen, uGreenDeep, smoothstep(0.35, 0.75, blotch));
  vec3 band = mix(uPale, uGrey, lane);
  vec3 base = mix(field, band, inBand);
  vec2 spread = fwidth(uv / uTile);
  float near = 1.0 - smoothstep(0.2, 0.6, max(spread.x, spread.y));
  float jitter = (mosaicHash(cell) - 0.5) * uJitter * mix(0.35, 1.0, near);
  vec2 inCell = fract(uv / uTile);
  float joint = mix(1.0, step(uJoint, inCell.x) * step(uJoint, inCell.y), near);
  vec3 grout = mix(base, uGrout, mix(uJoint * 2.0, 1.0, near));
  return mix(grout, base * (1.0 + jitter), joint);
}
`;

export function mosaicMaterial() {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: MOSAIC.roughness });
  const uniforms = {
    uTile: { value: MOSAIC.tile },
    uJoint: { value: MOSAIC.joint },
    uJitter: { value: MOSAIC.jitter },
    uBandOrigin: { value: new THREE.Vector2(...MOSAIC.band.origin) },
    uBandNormal: { value: new THREE.Vector2(...MOSAIC.band.normal).normalize() },
    uBandHalf: { value: MOSAIC.band.half },
    uLaneEvery: { value: MOSAIC.band.laneEvery },
    uWobble: { value: MOSAIC.band.wobble },
    uWobbleScale: { value: MOSAIC.band.wobbleScale },
    uPatchScale: { value: MOSAIC.patchScale },
    uGreen: { value: vec3(MOSAIC.colors.green) },
    uGreenDeep: { value: vec3(MOSAIC.colors.greenDeep) },
    uPale: { value: vec3(MOSAIC.colors.pale) },
    uGrey: { value: vec3(MOSAIC.colors.grey) },
    uGrout: { value: vec3(MOSAIC.colors.grout) },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const declarations = Object.entries(uniforms).map(([name, { value }]) => `uniform ${glslType(value)} ${name};`).join("\n");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${declarations}\n${MOSAIC_GLSL}`)
      .replace("vec4 diffuseColor = vec4( diffuse, opacity );", "vec4 diffuseColor = vec4( diffuse * mosaicColour(vUv), opacity );");
  };
  material.defines = { USE_UV: "" };
  material.customProgramCacheKey = () => "stand-mosaic";
  return material;
}
