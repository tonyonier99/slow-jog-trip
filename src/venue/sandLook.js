import { glsl, glslVec3 } from "./groundFrame.js";
import { SAND_BED } from "./fieldWearConfig.js";
import { KIT } from "./venueKitConfig.js";

// 出處：docs/技術規範.md 第 9 節第 38 條（沙坑）。
const [LENGTH, WIDTH] = KIT.longJump.pit;
const { wet, rake, churn, prints, crust, pebbles, spill } = SAND_BED;
const [CELL_X, CELL_Z] = prints.cell;

const HEAD = `
vec4 sandRand(vec2 cell) { return texelFetch(uNoiseTexture, ivec2(mod(cell, 256.0)), 0); }
float sandEdgeAt(vec2 p) { return min(min(p.x, ${glsl(LENGTH)} - p.x), ${glsl(WIDTH / 2)} - abs(p.y)); }
float sandChurn(vec2 p) {
  float n = (texNoise(p / ${glsl(churn.noiseMeters)} + 3.0) - 0.5) * ${glsl(churn.jitter * 2)};
  float along = smoothstep(${glsl(churn.from)}, ${glsl(churn.from + churn.ramp)}, p.x + n) * (1.0 - smoothstep(${glsl(churn.to - churn.ramp)}, ${glsl(churn.to)}, p.x + n));
  return along * (1.0 - smoothstep(${glsl(churn.half * churn.core)}, ${glsl(churn.half)}, abs(p.y) + n));
}
float sandPath(vec2 p) {
  float lane = 1.0 - smoothstep(${glsl(prints.path.width * 0.5)}, ${glsl(prints.path.width)}, abs(p.x - ${glsl(churn.to - 1.2)} + p.y * ${glsl(prints.path.across)}));
  return lane * step(0.0, p.y);
}
float sandRake(vec2 p) {
  float stroke = floor(p.x / ${glsl(rake.stroke)});
  float skew = (sandRand(vec2(stroke, 91.0)).x - 0.5) * ${glsl(rake.skew)};
  float q = (p.y + (p.x - stroke * ${glsl(rake.stroke)}) * skew) / ${glsl(rake.pitch)};
  float near = 1.0 - smoothstep(${glsl(rake.fade[0])}, ${glsl(rake.fade[1])}, fwidth(q));
  return (0.5 + 0.5 * cos(q * 6.28318)) * near;
}
vec2 sandPrint(vec2 p, float share) {
  vec2 size = vec2(${glsl(CELL_X)}, ${glsl(CELL_Z)});
  vec2 cell = floor(p / size);
  vec4 r = sandRand(cell + vec2(17.0, 5.0));
  if (r.x > share) return vec2(0.0);
  vec2 centre = (cell + 0.5 + (r.yz - 0.5) * ${glsl(prints.jitter)}) * size;
  float turn = (r.w - 0.5) * ${glsl(prints.turn)} + (r.y > 0.5 ? 0.0 : 3.14159);
  vec2 d = p - centre;
  vec2 q = vec2(cos(turn) * d.x + sin(turn) * d.y, -sin(turn) * d.x + cos(turn) * d.y);
  float toe = length((q - vec2(${glsl(prints.toe)}, 0.0)) / vec2(${glsl(prints.length * 0.55)}, ${glsl(prints.width)}));
  float heel = length((q + vec2(${glsl(prints.heel)}, 0.0)) / vec2(${glsl(prints.length * 0.4)}, ${glsl(prints.width * 0.85)}));
  float shape = min(toe, heel);
  float dent = 1.0 - smoothstep(0.35, 1.0, shape);
  float lip = exp(-pow((shape - 1.1) / ${glsl(prints.lipWidth / prints.width)}, 2.0));
  return vec2(dent, lip);
}
float sandPrintShare(vec2 p) {
  return max(max(sandChurn(p) * ${glsl(prints.share.churn)}, sandPath(p) * ${glsl(prints.share.path)}), ${glsl(prints.share.rest)});
}`;

const COLOUR = `
{
  vec2 sandAt = vWeatherUv * uSandMeters;
  float sandEdge = sandEdgeAt(sandAt);
  float sandOut = -sandEdge;
  if (sandOut > 0.0) {
    float sandKeep = (1.0 - smoothstep(0.0, ${glsl(spill.reach)}, sandOut)) * (0.6 + 0.4 * sandChurn(vec2(sandAt.x, sign(sandAt.y) * 0.6)));
    if (texNoise(sandAt / ${glsl(spill.coarse)}) * ${glsl(1 - spill.fineShare)} + texNoise(sandAt / ${glsl(spill.meters)}) * ${glsl(spill.fineShare)} < 1.0 - sandKeep) discard;
    diffuseColor.rgb *= ${glslVec3(spill.tint)};
  }
  float sandStir = sandChurn(sandAt);
  float sandNear = 1.0 - smoothstep(${glsl(prints.fade[0])}, ${glsl(prints.fade[1])}, length(fwidth(sandAt / ${glsl(CELL_X)})));
  vec2 sandFoot = sandPrint(sandAt, sandPrintShare(sandAt)) * sandNear;
  float sandWet = (1.0 - smoothstep(0.0, ${glsl(wet.reach)}, max(sandEdge, 0.0))) * (0.55 + 0.45 * texNoise(sandAt / ${glsl(wet.noiseMeters)} + 7.0));
  sandWet = max(sandWet, sandFoot.x * ${glsl(wet.under)});
  diffuseColor.rgb *= mix(vec3(1.0), ${glslVec3(wet.tint)}, sandWet);
  diffuseColor.rgb *= mix(vec3(1.0), ${glslVec3(prints.inside)}, sandFoot.x);
  diffuseColor.rgb *= mix(vec3(1.0), ${glslVec3(prints.rim)}, sandFoot.y);
  diffuseColor.rgb *= 1.0 - ${glsl(rake.shade)} * (1.0 - sandRake(sandAt)) * (1.0 - sandStir) * step(0.0, sandEdge);
  diffuseColor.rgb *= mix(vec3(1.0), ${glslVec3(churn.tint)} * (1.0 + ${glsl(churn.shade)} * (texNoise(sandAt / ${glsl(churn.lumpMeters * 3)}) - 0.5) * 2.0), sandStir);
  float sandCrust = smoothstep(${glsl(crust.from)}, ${glsl(crust.to)}, texNoise(sandAt / ${glsl(crust.meters)} + 23.0)) * (1.0 - sandStir) * (1.0 - sandWet);
  diffuseColor.rgb *= mix(1.0, ${glsl(crust.lift)}, sandCrust);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glslVec3(pebbles.tint)} * (0.7 + 0.6 * texNoise(sandAt * 90.0)), smoothstep(${glsl(pebbles.from)}, ${glsl(pebbles.to)}, texNoise(sandAt / ${glsl(pebbles.meters)} + 41.0)));
  weatherWorn = sandWet;
}`;

const HEIGHT = `
{
  vec2 sandAt = vWeatherUv * uSandMeters;
  float sandInside = step(0.0, sandEdgeAt(sandAt));
  float sandStir = sandChurn(sandAt);
  vec2 sandFoot = sandPrint(sandAt, sandPrintShare(sandAt));
  weatherHeight += sandInside * ((sandRake(sandAt) - 0.5) * ${glsl(rake.depth)} * (1.0 - sandStir) + (texNoise(sandAt / ${glsl(churn.lumpMeters)}) - 0.5) * ${glsl(churn.lumpDepth)} * sandStir);
  weatherHeight += (-sandFoot.x * ${glsl(prints.depth)} + sandFoot.y * ${glsl(prints.lip)}) * weatherNear;
}`;

const ROUGH = `
roughnessFactor = clamp(roughnessFactor - ${glsl(wet.rough)} * weatherWorn, 0.05, 1.0);`;

export const sandWear = (meters) => Object.freeze({ id: "sandbed", uv: true, uniforms: { uSandMeters: { value: meters } }, head: `\nuniform float uSandMeters;${HEAD}`, colour: COLOUR, height: HEIGHT, rough: ROUGH });
