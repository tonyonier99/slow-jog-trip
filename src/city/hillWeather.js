import * as THREE from "three";
import { STONE_CELL_PARS, stoneCellsGlsl } from "./stoneCells.js";

const f = (value) => value.toFixed(4);
export const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;

export const WEATHER_PARS = `
float hwHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hwNoise(vec2 p) { vec2 i = floor(p); vec2 u = fract(p); u = u * u * (3.0 - 2.0 * u);
  return mix(mix(hwHash(i), hwHash(i + vec2(1.0, 0.0)), u.x), mix(hwHash(i + vec2(0.0, 1.0)), hwHash(i + vec2(1.0, 1.0)), u.x), u.y); }
float hwLuma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 hwBump(vec3 pos, vec3 n, float h, float facing) {
  vec3 dx = dFdx(pos); vec3 dy = dFdy(pos);
  vec3 r1 = cross(dy, n); vec3 r2 = cross(n, dx);
  float det = dot(dx, r1) * facing;
  vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return normalize(abs(det) * n - grad);
}
float hwRelief = 0.0;
`;

export function grimeGlsl(spec, { along, up, fromTop, target, height = up }) {
  const { streak: S, splash: P, moss: M, blot: B } = spec;
  return `
{
  float hwCol = hwNoise(vec2(${along} * ${f(S.columns)}, ${height} * ${f(S.stretch)})) * 0.75 + hwNoise(vec2(${along} * ${f(S.columns * 3.1)}, 3.0)) * 0.25;
  float hwRun = smoothstep(${f(S.from)}, ${f(S.to)}, hwCol) * exp(-max(${fromTop}, 0.0) / ${f(S.reach)}) * smoothstep(0.25, 0.6, hwNoise(vec2(${along} * ${f(S.patch)}, 7.0)));
  ${target} = mix(${target}, ${target} * ${v3(S.color)}, hwRun * ${f(S.depth)});
  float hwSplash = 1.0 - smoothstep(0.0, ${f(P.height)}, ${up} + (hwNoise(vec2(${along} * 2.3, 1.0)) - 0.5) * ${f(P.rag)});
  ${target} = mix(${target}, ${target} * ${v3(P.color)}, hwSplash * ${f(P.depth)});
  float hwMossZone = max(1.0 - smoothstep(0.0, ${f(M.foot)}, ${up}), 1.0 - smoothstep(0.0, ${f(M.top)}, max(${fromTop}, 0.0)));
  float hwMoss = smoothstep(${f(M.from)}, ${f(M.to)}, hwNoise(vec2(${along}, ${height}) * ${f(M.scale)}) * 0.7 + hwNoise(vec2(${along}, ${height}) * ${f(M.scale * 4.0)}) * 0.3) * hwMossZone;
  ${target} = mix(${target}, ${v3(M.color)} * (0.75 + 0.5 * hwNoise(vec2(${along}, ${height}) * 9.0)), hwMoss * ${f(M.depth)});
  ${target} *= mix(${f(B.range[0])}, ${f(B.range[1])}, hwNoise(vec2(${along}, ${height}) * ${f(B.scale)} + 17.0));
}`;
}

export const bumpGlsl = (spec) => `
normal = hwBump(-vViewPosition, normal, hwRelief * ${f(spec.depth)} * (1.0 - smoothstep(${f(spec.fade[0])}, ${f(spec.fade[1])}, length(vViewPosition))), faceDirection);`;

const surfaceStones = ({ stones }) => (stones ? stoneCellsGlsl(stones, { spot: "mix(vec2(dot(vHwPos.xz, normalize(vec2(-vHwNormal.z, vHwNormal.x) + 0.0001)), vHwPos.y), vHwPos.xz, step(0.7, an.y))", target: "hwTone", relief: "hwRelief" }) : "");

const SURFACE_VERTEX = "vec4 hwWorld = modelMatrix * vec4(transformed, 1.0);\nvHwPos = hwWorld.xyz;\nvHwNormal = normalize(mat3(modelMatrix) * objectNormal);";
const UPRIGHT = Object.freeze({ attribute: "hwUp", vertexHead: "attribute float hwUp;\nvarying float vHwUp;", vertex: "vHwUp = hwUp;", fragmentHead: "varying float vHwUp;" });

export function withUpright(geometry, upright) {
  const count = geometry.getAttribute("position").count;
  geometry.setAttribute(UPRIGHT.attribute, new THREE.BufferAttribute(new Float32Array(count).fill(upright ? 1 : 0), 1));
  return geometry;
}

const sideUv = (spec, uv) => (spec.grain.upright ? `mix(${uv}, (${uv}).yx, step(0.5, vHwUp))` : uv);

function surfaceBody(spec) {
  const grain = spec.grain;
  return `
{
  vec3 an = abs(normalize(vHwNormal));
  vec3 tri = an / max(an.x + an.y + an.z, 0.001);
  vec3 grainTex = texture2D(hwGrain, ${sideUv(spec, "vHwPos.zy")} / ${f(grain.tile)}).rgb * tri.x + texture2D(hwGrain, vHwPos.xz / ${f(grain.tile)}).rgb * tri.y + texture2D(hwGrain, ${sideUv(spec, "vHwPos.xy")} / ${f(grain.tile)}).rgb * tri.z;
  float grainLuma = hwLuma(grainTex) / ${f(grain.mean)};
  vec3 hwTone = diffuseColor.rgb * mix(1.0, grainLuma, ${f(grain.depth)});
  hwRelief = grainLuma * ${f(grain.relief)};${surfaceStones(spec)}
  float hwAlong = vHwPos.x * (1.0 - an.x) + vHwPos.z * an.x;
  ${grimeGlsl(spec.weather, { along: "hwAlong", up: f(spec.zoneless), height: "vHwPos.y", fromTop: f(spec.zoneless), target: "hwTone" })}
  hwTone = mix(hwTone, ${v3(spec.weather.moss.color)}, smoothstep(0.6, 0.85, hwNoise(vHwPos.xz * 1.7)) * smoothstep(0.7, 0.95, an.y) * ${f(spec.topMoss)});
  diffuseColor.rgb = hwTone;
}`;
}

export function withSurfaceGrime(material, spec, grainMap) {
  const copy = material.clone();
  copy.onBeforeCompile = (shader) => {
    shader.uniforms.hwGrain = { value: grainMap };
    const up = spec.grain.upright ? UPRIGHT : { vertexHead: "", vertex: "", fragmentHead: "" };
    shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vHwPos;\nvarying vec3 vHwNormal;\n${up.vertexHead}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${SURFACE_VERTEX}\n${up.vertex}`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vHwPos;\nvarying vec3 vHwNormal;\n${up.fragmentHead}\nuniform sampler2D hwGrain;\n${WEATHER_PARS}${spec.stones ? STONE_CELL_PARS : ""}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${surfaceBody(spec)}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${bumpGlsl(spec.bump)}`);
  };
  copy.customProgramCacheKey = () => `hill-surface-grime-${spec.key}`;
  return copy;
}
