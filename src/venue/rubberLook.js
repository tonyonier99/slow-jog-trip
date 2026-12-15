import * as THREE from "three";
import { extendShader, injectAfter } from "../shaderInject.js";
import { BOX_GLSL, FRAME_GLSL, frameUniforms, glsl, glslVec3 } from "./groundFrame.js";
import { RUBBER_LOOK } from "./groundLookConfig.js";
import { NOISE_TEXTURE_GLSL, noiseUniform } from "./noiseTexture.js";

const { worn, stride, patch, stain, dust, scuff, bendRadius } = RUBBER_LOOK;

const FUNCTIONS = `${FRAME_GLSL}${BOX_GLSL}${NOISE_TEXTURE_GLSL}
uniform vec2 uRubberLane;
float rubberWet;
float rubberDust;
float rubberAlong(vec2 uw) {
  float straightHalf = uVenueTrack.x;
  if (abs(uw.x) <= straightHalf) return uw.y < 0.0 ? uw.x + straightHalf : 5000.0 - uw.x;
  float side = sign(uw.x);
  vec2 away = vec2(side * (uw.x - side * straightHalf), uw.y);
  return 2000.0 * side + atan(away.y, away.x) * ${glsl(bendRadius)};
}`;

const SHADE = `
{
  vec2 rubberUW = venueLocal(vGround);
  float rubberOff = venueRim(rubberUW);
  float rubberOn = step(0.0, rubberOff) * step(rubberOff, uRubberLane.y) * step(0.5, uRubberLane.x);
  vec3 rubberBase = diffuseColor.rgb;
  float rubberBreak = venueNoise(vGround / ${glsl(worn.breakMeters)}) * 0.6 + venueNoise(vGround / ${glsl(worn.breakMeters * 0.3)}) * 0.4;
  float rubberInner = 1.0 - smoothstep(${glsl(worn.lanes[0])}, ${glsl(worn.lanes[1])}, rubberOff);
  float rubberLane = fract(rubberOff / max(uRubberLane.x, 0.001));
  float rubberStride = 1.0 - smoothstep(${glsl(stride.half)}, ${glsl(stride.half + stride.soft)}, abs(rubberLane - ${glsl(stride.centre)}));
  float rubberWorn = clamp(rubberInner * (0.5 + 0.5 * rubberBreak) * ${glsl(worn.depth)} + rubberStride * ${glsl(stride.depth)} * (0.4 + 0.6 * rubberBreak), 0.0, 1.0) * rubberOn;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${glslVec3(worn.tint)}, rubberWorn);
  vec2 rubberGrid = vec2(rubberAlong(rubberUW) / ${glsl(patch.along)}, rubberOff / max(uRubberLane.x, 0.001));
  vec2 rubberCell = floor(rubberGrid);
  float rubberPick = step(${glsl(1 - patch.share)}, venueHash(rubberCell + 7.0)) * rubberOn;
  vec2 rubberLow = vec2(${glsl(patch.inset)}) + vec2(venueHash(rubberCell + 3.0), 0.0) * 0.3;
  vec2 rubberHigh = vec2(1.0 - ${glsl(patch.inset)}) - vec2(venueHash(rubberCell + 5.0), 0.0) * 0.3;
  float rubberPatch = rubberPick * venueBox(fract(rubberGrid), rubberLow, rubberHigh);
  diffuseColor.rgb = mix(diffuseColor.rgb, rubberBase * ${glslVec3(patch.tint)}, rubberPatch);
  float rubberField = venueNoise(vGround / ${glsl(stain.meters)}) * 0.7 + venueNoise(vGround / ${glsl(stain.fineMeters)}) * 0.3;
  rubberWet = smoothstep(${glsl(stain.from)}, ${glsl(stain.to)}, rubberField) * (1.0 - rubberPatch);
  diffuseColor.rgb *= mix(1.0, ${glsl(stain.tint)}, rubberWet);
  float rubberSun = texNoise(vGround / ${glsl(dust.meters)} + 21.0) * 0.6 + texNoise(vGround / ${glsl(dust.fineMeters)} + 9.0) * 0.4;
  rubberDust = smoothstep(${glsl(dust.from)}, ${glsl(dust.to)}, rubberSun) * ${glsl(dust.depth)};
  float rubberGrey = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(rubberGrey) * ${glsl(dust.lift)} + ${glslVec3(dust.color)}, rubberDust);
  float rubberScuff = smoothstep(${glsl(scuff.from)}, ${glsl(scuff.to)}, texNoise(vGround / ${glsl(scuff.meters)} + 4.0));
  diffuseColor.rgb *= 1.0 - ${glsl(scuff.depth)} * rubberScuff;
}`;

const grainOf = (shade) => `diffuseColor.rgb = diffuse * ${glslVec3(shade)} * mix(1.0, dot(sampledDiffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) / ${glsl(RUBBER_LOOK.meanLuma)}, ${glsl(RUBBER_LOOK.detail)});`;

const ROUGH = `roughnessFactor = min(1.0, roughnessFactor * mix(1.0, ${glsl(stain.roughness)}, rubberWet) + rubberDust * ${glsl(dust.roughness)});`;

export function withRubberLook(material, track, { lanes, shade = RUBBER_LOOK.shade }) {
  const uniforms = { ...frameUniforms(track), uRubberLane: { value: new THREE.Vector2(lanes ? track.laneWidth : 0, track.width) }, uNoiseTexture: noiseUniform };
  return extendShader(material, `venue-rubber-look-${shade.join(",")}`, (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const head = injectAfter(shader.fragmentShader, "#include <common>", FUNCTIONS);
    const grained = injectAfter(head, "#include <map_fragment>", grainOf(shade));
    shader.fragmentShader = injectAfter(injectAfter(grained, "#include <color_fragment>", SHADE), "#include <roughnessmap_fragment>", ROUGH);
  });
}
