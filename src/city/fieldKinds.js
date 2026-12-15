// 規則見 docs/技術規範.md 第 9 節第 46 條（農地分類：翻土、菜畦、作物、雜草、休耕、收割後稻茬）。
import { extendShader, injectAfter, injectBefore } from "../shaderInject.js";
import { FIELDS } from "./cityConfig.js";
import { FIELD_KINDS as K, FIELD_LOOK as L } from "./qijiaochuanLook.js";

const f = (value) => value.toFixed(4);
const v3 = (list) => `vec3(${list.map(f).join(", ")})`;

const VERTEX_HEAD = "attribute float fieldKind;\nvarying float vFieldKind;";
const FRAGMENT_HEAD = `
varying float vFieldKind;
float kindHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float kindNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(kindHash(cell), kindHash(cell + vec2(1.0, 0.0)), blend.x), mix(kindHash(cell + vec2(0.0, 1.0)), kindHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}
`;

const near = `(1.0 - smoothstep(${f(L.fade[0])}, ${f(L.fade[1])}, distance(vField, cameraPosition.xz)))`;
const is = (kind) => `abs(vFieldKind - ${f(K[kind])}) < 0.5`;

const BODY = `
{
  vec2 rowDir = length(vFieldRow.xy) > 0.001 ? normalize(vFieldRow.xy) : vec2(1.0, 0.0);
  float rowSpace = max(vFieldRow.z, 0.3);
  float rowCoord = dot(vField, rowDir) / rowSpace;
  float rowAt = fract(rowCoord);
  float detail = ${near} * (1.0 - smoothstep(0.12, 0.35, fwidth(rowCoord)));
  float mottle = kindNoise(vField / 7.0) * 0.6 + kindNoise(vField / 2.3 + 5.0) * 0.4;
  float clod = 1.0 + ${f(L.clod.depth)} * (kindNoise(vField / ${f(L.clod.meters)}) - 0.5) * 2.0 * detail;
  vec3 soil = mix(${v3(L.soil)}, ${v3(L.darkSoil)}, smoothstep(0.3, 0.8, mottle)) * mix(vec3(1.0), vColor.rgb / max(dot(vColor.rgb, vec3(0.3333)), 0.001), 0.35);
  float ridge = 0.5 + 0.5 * sin(rowCoord * 6.2831853);
  float furrowShade = mix(1.0, mix(${f(1 - L.furrow.depth)}, 1.06, ridge), detail);
  if (${is("tilled")}) diffuseColor.rgb = soil * clod * furrowShade;
  if (${is("beds")}) {
    float onBed = mix(${f(L.bed.share)}, step(rowAt, ${f(L.bed.share)}), detail);
    float cover = smoothstep(${f(L.bed.cover[0])}, ${f(L.bed.cover[1])}, kindNoise(vField * 2.6) * 0.7 + kindNoise(vField / 3.0) * 0.3);
    vec3 crop = ${v3(L.crop)} * (0.75 + 0.5 * kindNoise(vField * 5.0));
    vec3 bed = mix(soil * clod, crop, cover * onBed);
    diffuseColor.rgb = mix(bed, soil * 0.7, (1.0 - onBed) * detail);
  }
  if (${is("crop")}) diffuseColor.rgb *= mix(1.0, mix(0.72, 1.08, ridge), detail) * (0.9 + 0.2 * kindNoise(vField * 1.7));
  if (${is("weeds")}) diffuseColor.rgb *= 0.82 + 0.36 * kindNoise(vField * 1.3) * (0.6 + 0.4 * detail);
  if (${is("fallow")}) {
    vec3 straw = mix(${v3(L.straw)} * 0.55, diffuseColor.rgb, 0.5);
    diffuseColor.rgb = mix(soil * clod, straw, smoothstep(0.35, 0.7, kindNoise(vField * 0.9) * 0.6 + mottle * 0.4));
  }
  if (${is("stubble")}) {
    float stubbleRow = smoothstep(0.35, 0.5, abs(fract(dot(vField, rowDir) / ${f(FIELDS.rowSpacing)}) - 0.5));
    vec3 straw = ${v3(L.straw)} * (0.85 + 0.3 * mottle);
    diffuseColor.rgb = mix(straw, straw * 0.72, stubbleRow * detail) * clod;
  }
}
`;

export function withFieldKinds(material) {
  const kinded = extendShader(material, "field-kinds", (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", "vFieldKind = fieldKind;");
    shader.fragmentShader = injectBefore(injectAfter(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <roughnessmap_fragment>", BODY);
  });
  return Object.assign(kinded, { polygonOffsetFactor: L.offset, polygonOffsetUnits: L.offset });
}
