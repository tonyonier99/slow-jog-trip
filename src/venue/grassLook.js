import * as THREE from "three";
import { extendShader, injectAfter } from "../shaderInject.js";
import { FRAME_GLSL, frameUniforms, glsl, glslVec3 } from "./groundFrame.js";
import { GRASS_LOOK, GROUND_LOOK } from "./groundLookConfig.js";
import { NOISE_TEXTURE_GLSL, noiseUniform } from "./noiseTexture.js";
import { GRASS_PATH_GLSL, SOIL_COLOUR, SOIL_HEAD, WEEDS, pathUniforms } from "./grassWear.js";
import { GRASS_WEAR } from "./fieldWearConfig.js";

const FAR = 1e4;
const { dry, soil, edge, stripe, clover, patchwork, maxSpots, sheen } = GRASS_LOOK;
const SHEEN = `
reflectedLight.indirectSpecular *= ${glsl(sheen.indirect)};
reflectedLight.directSpecular *= ${glsl(sheen.direct)};`;

export const GRASS_GLSL = `${FRAME_GLSL}
uniform vec4 uGrassSpots[${maxSpots}];
uniform float uGrassDepth[${maxSpots}];
uniform vec4 uGrassShare;${GRASS_PATH_GLSL}
float grassDry(vec2 p) {
  float field = venueNoise(p / ${glsl(dry.meters)}) * 0.65 + venueNoise(p / ${glsl(dry.fineMeters)}) * 0.35;
  return smoothstep(${glsl(dry.from)}, ${glsl(dry.to)}, field) * uGrassShare.x;
}
float grassWear(vec2 p, vec2 uw) {
  float wear = 0.0;
  for (int index = 0; index < ${maxSpots}; index++) {
    vec2 reach = (uw - uGrassSpots[index].xy) / max(uGrassSpots[index].zw, vec2(0.001));
    wear = max(wear, (1.0 - smoothstep(0.3, 1.0, length(reach))) * uGrassDepth[index]);
  }
  float rim = venueRim(uw);
  float band = smoothstep(${glsl(edge.from)}, ${glsl(edge.from + 0.8)}, rim) * (1.0 - smoothstep(${glsl(edge.to - 0.3)}, ${glsl(edge.to)}, rim));
  wear = max(wear, band * ${glsl(edge.depth)} * uGrassShare.z);
  wear = max(wear, grassPathWear(p, uw));
  float broken = venueNoise(p / ${glsl(soil.breakMeters)}) * 0.6 + venueNoise(p / ${glsl(soil.breakMeters * 0.37)}) * 0.4;
  return clamp(wear * 1.6 - broken * ${glsl(soil.breakShare * 1.6)}, 0.0, 1.0);
}`;

const SHADE = `
{
  vec2 grassUW = venueLocal(vGround);
  float grassPatch = texNoise(vGround / ${glsl(patchwork.meters)}) * 0.6 + texNoise(vGround / ${glsl(patchwork.fineMeters)} + 13.0) * 0.4;
  diffuseColor.rgb *= mix(${glslVec3(patchwork.cool)}, ${glslVec3(patchwork.warm)}, smoothstep(0.2, 0.8, grassPatch));
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${glslVec3(dry.tint)}, grassDry(vGround));
  float grassTri = abs(fract(grassUW.x / ${glsl(stripe.width * 2)}) - 0.5) * 2.0;
  float grassSoft = max(${glsl(stripe.soft)}, fwidth(grassTri) * 1.5);
  float grassBand = smoothstep(0.5 - grassSoft, 0.5 + grassSoft, grassTri) * 2.0 - 1.0;
  vec2 grassView = normalize(vGround - cameraPosition.xz + vec2(0.0001));
  float grassFacing = dot(grassView, vec2(uVenueFrame.w, -uVenueFrame.z));
  float grassInside = 1.0 - smoothstep(-1.0, -0.2, venueRim(grassUW));
  diffuseColor.rgb *= 1.0 + ${glsl(stripe.depth)} * uGrassShare.y * grassBand * sign(grassFacing) * max(abs(grassFacing), 0.3) * grassInside;
  diffuseColor.rgb *= 1.0 - ${glsl(clover.depth)} * smoothstep(${glsl(clover.from)}, ${glsl(clover.to)}, venueNoise(vGround / ${glsl(clover.meters)}));
  vec3 grassSoil = mix(vec3(dot(diffuseColor.rgb, ${glslVec3(soil.luma)})) * ${glslVec3(soil.tint)} * (0.8 + 0.4 * venueNoise(vGround * 3.1)), ${SOIL_COLOUR}, ${glsl(GRASS_WEAR.soil.mix)});
  diffuseColor.rgb = mix(diffuseColor.rgb, grassSoil, grassWear(vGround, grassUW));
}${WEEDS}`;

export function grassUniforms(venueId, venue, track) {
  if (!Object.hasOwn(GROUND_LOOK, venueId)) throw new Error(`地面外觀沒有「${venueId}」這個場地的設定`);
  const look = GROUND_LOOK[venueId];
  const spots = Array.from({ length: maxSpots }, (_, index) => look.spots[index] ?? [FAR, FAR, 1, 1, 0]);
  const infieldHalf = venue.colors.dZone === null ? FAR : venue.infield.length / 2;
  return {
    ...frameUniforms(track),
    uGrassSpots: { value: spots.map(([u, w, ru, rw]) => new THREE.Vector4(u, w, ru, rw)) },
    uGrassDepth: { value: spots.map((item) => item[4]) },
    uGrassShare: { value: new THREE.Vector4(look.dryShare, look.stripeShare, look.edgeShare, infieldHalf) },
    ...pathUniforms(venueId),
  };
}

export function withGrassLook(material, uniforms) {
  return extendShader(material, "venue-grass-look", (shader) => {
    Object.assign(shader.uniforms, uniforms, { uNoiseTexture: noiseUniform });
    const shaded = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", `${GRASS_GLSL}${NOISE_TEXTURE_GLSL}${SOIL_HEAD}`), "#include <color_fragment>", SHADE);
    shader.fragmentShader = injectAfter(shaded, "#include <lights_fragment_end>", SHEEN);
  });
}
