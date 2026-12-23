// 規則見 docs/技術規範.md 第 4 節第 17 條。
import { CITY } from "./cityConfig.js";
import { FACADE_LOOK } from "./facadeLookConfig.js";
import { HOUSE_CLAD } from "./houseCladConfig.js";

// 見 docs/技術規範.md 第 9 節第 104 條「遠看立面凹凸」：城市設了 facadeLook 時，用它蓋過共用的值；沒設照舊。
const BASE = FACADE_LOOK.recess;
const MINE = CITY.facadeLook?.recess ?? {};
const R = { ...BASE, ...MINE, slab: { ...BASE.slab, ...(MINE.slab ?? {}) }, spill: { ...BASE.spill, ...(MINE.spill ?? {}) } };
const f = (value) => value.toFixed(3);
const LEVEL = f(CITY.levelHeight);
// 見 docs/技術規範.md 第 9 節第 149 條「近看灰白格」：設了 recess.near 時，凹窗視差與壁柱明暗在這段距離內淡掉；沒設照舊。
const NEAR = R.near ? `float recessNear = smoothstep(${f(R.near[0])}, ${f(R.near[1])}, length(vRoomRay));\nrecessDepth *= recessNear;` : "";
// 磁磚立面的窗只退進牆面十幾公分，也沒有算出來的壁柱線（第 211 條）。
const PLAIN = `(1.0 - ${f(1 - HOUSE_CLAD.relief)} * cladOn)`;
const nearOf = (term) => (R.near ? `${term} * recessNear * ${PLAIN}` : `${term} * ${PLAIN}`);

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
${NEAR}
recessDepth *= 1.0 - ${f(1 - HOUSE_CLAD.recess)} * cladOn;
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

const reliefOf = (relief) => (relief ? `
  float pierAt = fract(lx + ${f(relief.pier)});
  diffuseColor.rgb *= 1.0 + ${nearOf(f(relief.pierLift))} * (1.0 - opening) * step(pierAt, ${f(relief.pier * 2)});
  diffuseColor.rgb *= 1.0 - ${nearOf(f(relief.pierShade))} * (1.0 - opening) * inside(pierAt, ${f(relief.pier * 2)}, ${f(relief.pier * 2 + relief.pierEdge)});
  float haloX = max(max(left - lx, lx - right), 0.0) * bayMeters;
  float haloY = max(max(low - ly, ly - high), 0.0) * ${LEVEL};
  diffuseColor.rgb *= 1.0 - ${nearOf(f(relief.haloDepth))} * (1.0 - opening) * exp(-length(vec2(haloX, haloY)) / ${f(relief.haloReach)});
  fill *= ${f(relief.glassDim)} * (1.0 - ${f(relief.headDepth)} * smoothstep(low + (high - low) * ${f(1 - relief.head)}, high, gy));` : "");

export const RECESS_SLAB = `
#if RECESS == 1
{${reliefOf(R.relief)}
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
totalEmissiveRadiance += uSpill * facadeAwake * facadeSpill * diffuseColor.rgb * warmLight * ${f(R.spill.strength)};
#endif
}
`;
