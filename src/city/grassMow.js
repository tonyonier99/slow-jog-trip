import { extendShader, injectAfter } from "../shaderInject.js";

// 規則見 docs/技術規範.md 第 9 節第 130 條「草地修剪紋」：割草機來回留下的深淺條紋，只調既有草地貼圖的明暗，不另畫圖。
// 用 grassVariety.js 的 vGrassXZ，所以只能接在有 variety 的草地後面。
const f = (value) => value.toFixed(4);

// 見 docs/技術規範.md 第 9 節第 199 條「草地顏色」：worn 有設時加踩踏與枯黃的斑塊；沒設照舊。
const wornCode = ({ meters, fine, from, to, tone, share }) => `
{
  float wornField = grassNoise(vGrassXZ / ${f(meters)} + 71.0) * 0.6 + grassNoise(vGrassXZ / ${f(fine)} + 5.0) * 0.4;
  diffuseColor.rgb *= mix(vec3(1.0), vec3(${tone.map(f).join(", ")}), smoothstep(${f(from)}, ${f(to)}, wornField) * ${f(share)});
}
`;

const body = ({ width, shade, angle, fade, worn }) => `
{
  float mowAlong = dot(vGrassXZ, vec2(${f(Math.cos(angle))}, ${f(Math.sin(angle))})) / ${f(width)};
  float mowBand = smoothstep(0.42, 0.58, abs(fract(mowAlong) - 0.5) * 2.0);
  float mowFar = 1.0 - smoothstep(${f(fade[0])}, ${f(fade[1])}, length(vViewPosition));
  diffuseColor.rgb *= 1.0 + (mowBand - 0.5) * ${f(shade * 2)} * mowFar;
}
${worn ? wornCode(worn) : ""}`;

export function withMowStripes(material, mow) {
  if (!mow) return material;
  return extendShader(material, "grass-mow", (shader) => {
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <color_fragment>", body(mow));
  });
}
