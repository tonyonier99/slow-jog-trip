import * as THREE from "three";
import { MOSAIC, STAND_BACK } from "./edgeConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 54、57 條。
const glslType = (value) => (value instanceof THREE.Color ? "vec3" : value instanceof THREE.Vector2 ? "vec2" : value instanceof THREE.Vector4 ? "vec4" : "float");

const MOSAIC_GLSL = `
float mosaicHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float mosaicNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mosaicHash(i), mosaicHash(i + vec2(1.0, 0.0)), u.x), mix(mosaicHash(i + vec2(0.0, 1.0)), mosaicHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float mosaicSide(vec2 p, vec4 line) {
  vec2 a = line.xy;
  vec2 d = normalize(line.zw - line.xy);
  return d.x * (p.y - a.y) - d.y * (p.x - a.x);
}
vec3 mosaicField(vec2 n, vec2 centre) {
  float wobble = (mosaicNoise(centre * uEdgeScale) - 0.5) * uEdgeWobble;
  float aboveSky = step(0.0, mosaicSide(n, uSkyLine) + wobble);
  float leftOfBand = step(0.0, mosaicSide(n, uBandTop) + wobble);
  float leftOfLow = step(0.0, mosaicSide(n, uBandLow) + wobble);
  float belowSand = step(mosaicSide(n, uSandLine) + wobble, 0.0);
  float blotch = mosaicNoise(centre * uPatchScale);
  vec3 sky = mix(uSky, uSkyPale, smoothstep(0.3, 0.8, blotch));
  vec3 field = mix(uField, uFieldDeep, smoothstep(0.35, 0.75, blotch));
  float across = mosaicSide(n, uBandTop) / max(mosaicSide(uBandLow.xy, uBandTop), 0.001);
  float laneWobble = (mosaicNoise(centre * uLaneScale) - 0.5) * uLaneWobble;
  float lane = step(abs(fract(across * uLaneCount + laneWobble) - 0.5), uLaneWidth * uLaneCount);
  vec3 band = mix(uBand, uLane, lane);
  vec3 left = mix(uHill, sky, aboveSky);
  vec3 right = mix(field, uSand, belowSand);
  return leftOfBand > 0.5 ? left : (leftOfLow > 0.5 ? band : right);
}
vec3 mosaicColour(vec2 uv) {
  vec2 cell = floor(uv / uTile);
  vec2 centre = (cell + 0.5) * uTile;
  vec3 base = mosaicField(centre / uSize, centre);
  vec2 spread = fwidth(uv / uTile);
  float near = 1.0 - smoothstep(0.2, 0.6, max(spread.x, spread.y));
  float jitter = (mosaicHash(cell) - 0.5) * uJitter * mix(0.35, 1.0, near);
  vec2 inCell = fract(uv / uTile);
  float joint = mix(1.0, step(uJoint, inCell.x) * step(uJoint, inCell.y), near);
  vec3 grout = mix(base, uGrout, mix(uJoint * 2.0, 1.0, near));
  return mix(grout, base * (1.0 + jitter), joint);
}
`;

function muralSize() {
  const { block, mural } = STAND_BACK;
  return new THREE.Vector2(block - (mural.inset + mural.frame) * 2, mural.high - mural.low);
}

const lineOf = (points) => new THREE.Vector4(...points);

function mosaicUniforms() {
  const { colors, lines, lanes, edgeWobble } = MOSAIC;
  const colour = (hex) => ({ value: new THREE.Color(hex) });
  return {
    uTile: { value: MOSAIC.tile },
    uJoint: { value: MOSAIC.joint },
    uJitter: { value: MOSAIC.jitter },
    uPatchScale: { value: MOSAIC.patchScale },
    uSize: { value: muralSize() },
    uSkyLine: { value: lineOf(lines.sky) },
    uBandTop: { value: lineOf(lines.bandTop) },
    uBandLow: { value: lineOf(lines.bandLow) },
    uSandLine: { value: lineOf(lines.sand) },
    uLaneCount: { value: lanes.count },
    uLaneWidth: { value: lanes.width },
    uLaneWobble: { value: lanes.wobble },
    uLaneScale: { value: lanes.wobbleScale },
    uEdgeWobble: { value: edgeWobble.amount },
    uEdgeScale: { value: edgeWobble.scale },
    uSky: colour(colors.sky),
    uSkyPale: colour(colors.skyPale),
    uHill: colour(colors.hill),
    uField: colour(colors.field),
    uFieldDeep: colour(colors.fieldDeep),
    uBand: colour(colors.band),
    uLane: colour(colors.lane),
    uSand: colour(colors.sand),
    uGrout: colour(colors.grout),
  };
}

export function mosaicMaterial() {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: MOSAIC.roughness });
  const uniforms = mosaicUniforms();
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const declarations = Object.entries(uniforms).map(([name, { value }]) => `uniform ${glslType(value)} ${name};`).join("\n");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${declarations}\n${MOSAIC_GLSL}`)
      .replace("vec4 diffuseColor = vec4( diffuse, opacity );", "vec4 diffuseColor = vec4( diffuse * mosaicColour(vUv), opacity );");
  };
  material.defines = { USE_UV: "" };
  material.customProgramCacheKey = () => "stand-mosaic-2";
  return material;
}
