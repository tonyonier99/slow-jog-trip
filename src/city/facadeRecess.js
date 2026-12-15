// 規則見 docs/技術規範.md 第 4 節第 17 條。
import { CITY } from "./cityConfig.js";
import { FACADE_LOOK } from "./facadeLookConfig.js";

const { recess: R } = FACADE_LOOK;
const f = (value) => value.toFixed(3);
const LEVEL = f(CITY.levelHeight);

export const RECESS_HEAD = `
#define RECESS ${R.on ? 1 : 0}
float facadeSpill = 0.0;
float facadeSunShadow(vec2 at, float depth, vec4 rect, float bayWidth) {
  float shade = 0.0;
  #if RECESS == 1 && NUM_DIR_LIGHTS > 0
  vec3 faceW = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz);
  vec3 sunW = (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz;
  vec3 sunF = vec3(dot(sunW, vec3(faceW.z, 0.0, -faceW.x)), sunW.y, dot(sunW, faceW));
  if (sunF.z > 0.02) {
    vec2 out2 = at + sunF.xy / sunF.z * depth / vec2(bayWidth, ${LEVEL});
    shade = 1.0 - inside(out2.x, rect.x, rect.y) * inside(out2.y, rect.z, rect.w);
  }
  #endif
  return shade;
}
`;

export const RECESS_SHIFT = `
float gx = lx;
float gy = ly;
float recessDepth = mix(mix(${f(R.home)}, ${f(R.shop)}, shop), ${f(R.door)}, door);
float bayMeters = vFacade.x / bays;
#if RECESS == 1
if (vRoomRay.z > 0.001) {
  gx += vRoomRay.x / vRoomRay.z * recessDepth / bayMeters;
  gy += vRoomRay.y / vRoomRay.z * recessDepth / ${LEVEL};
}
#endif
float seenInside = inside(gx, left, right) * inside(gy, low, high);
float reveal = opening * (1.0 - seenInside);
float revealShade = mix(mix(${f(R.side)}, ${f(R.soffit)}, step(high, gy)), ${f(R.sill)}, step(gy, low));
float recessShadow = facadeSunShadow(vec2(gx, gy), recessDepth, vec4(left, right, low, high), bayMeters);
#if RECESS == 1
{
  float outX = max(max(left - lx, lx - right), 0.0) * bayMeters;
  float outY = max(max(low - ly, ly - high), 0.0) * ${LEVEL};
  facadeSpill = (1.0 - opening) * exp(-length(vec2(outX, outY)) / ${f(R.spill.reach)});
}
#endif
`;

export const RECESS_SLAB = `
#if RECESS == 1
{
  float slabUpper = (1.0 - ground) * step(storeyId, vFacade.z - 0.5);
  diffuseColor.rgb *= mix(1.0, ${f(R.slab.lift)}, slabUpper * step(ly, ${f(R.slab.share)}));
  float underSlab = step(storeyId + 1.5, vFacade.z) * smoothstep(1.0 - ${f(R.slab.shadow)}, 1.0, ly);
  diffuseColor.rgb *= 1.0 - ${f(R.slab.shadowDepth)} * underSlab;
}
#endif
`;

export const RECESS_GLASS = `fill *= 1.0 - ${f(R.glassShadow)} * recessShadow;`;

export const RECESS_SHADE = `
diffuseColor.rgb = mix(diffuseColor.rgb, wallTone * revealShade * (1.0 - ${f(R.sunShadow)} * recessShadow), reveal);
`;

export const recessGlow = (warm) => `
{
  vec3 warmLight = ${warm};
#if RECESS == 1
totalEmissiveRadiance += uNight * facadeAwake * facadeSpill * diffuseColor.rgb * warmLight * ${f(R.spill.strength)};
#endif
}
`;
