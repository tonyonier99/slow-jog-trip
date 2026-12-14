import { extendShader, injectAfter, injectInstead } from "../shaderInject.js";
import { GROUND_NOISE } from "./cityConfig.js";

const glsl = (value) => value.toFixed(3);

const FUNCTIONS = `#include <common>
varying vec2 vGround;
float groundHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float groundNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(groundHash(cell), groundHash(cell + vec2(1.0, 0.0)), blend.x), mix(groundHash(cell + vec2(0.0, 1.0)), groundHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}`;

const SHADE = `#include <color_fragment>
  float groundNear = 1.0 - smoothstep(${glsl(GROUND_NOISE.grainFadeNear)}, ${glsl(GROUND_NOISE.grainFadeFar)}, length(vViewPosition));
  float groundPatch = groundNoise(vGround / ${glsl(GROUND_NOISE.patchMeters)}) * 0.65 + groundNoise(vGround / ${glsl(GROUND_NOISE.patchMeters * 0.31)}) * 0.35;
  diffuseColor.rgb *= 1.0 + ${glsl(GROUND_NOISE.patchDepth)} * (groundPatch - 0.5) * 2.0;
  diffuseColor.rgb *= 1.0 + ${glsl(GROUND_NOISE.grainDepth)} * (groundNoise(vGround / ${glsl(GROUND_NOISE.grainMeters)}) - 0.5) * 2.0 * groundNear;
  diffuseColor.rgb *= 1.0 - ${glsl(GROUND_NOISE.stainDepth)} * smoothstep(0.55, 0.85, groundNoise(vGround / ${glsl(GROUND_NOISE.stainMeters)} + 17.0));`;

export function withGroundNoise(material) {
  return extendShader(material, "ground-noise", (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying vec2 vGround;"), "#include <begin_vertex>", "vGround = (modelMatrix * vec4(position, 1.0)).xz;");
    shader.fragmentShader = injectInstead(injectInstead(shader.fragmentShader, "#include <common>", FUNCTIONS), "#include <color_fragment>", SHADE);
  });
}
