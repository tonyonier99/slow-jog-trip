import { extendShader, injectAfter } from "../shaderInject.js";

// 規則見 docs/技術規範.md 第 9 節第 130 條「草地修剪紋」：割草機來回留下的深淺條紋，只調既有草地貼圖的明暗，不另畫圖。
// 用 grassVariety.js 的 vGrassXZ，所以只能接在有 variety 的草地後面。
const f = (value) => value.toFixed(4);

const body = ({ width, shade, angle, fade }) => `
{
  float mowAlong = dot(vGrassXZ, vec2(${f(Math.cos(angle))}, ${f(Math.sin(angle))})) / ${f(width)};
  float mowBand = smoothstep(0.42, 0.58, abs(fract(mowAlong) - 0.5) * 2.0);
  float mowFar = 1.0 - smoothstep(${f(fade[0])}, ${f(fade[1])}, length(vViewPosition));
  diffuseColor.rgb *= 1.0 + (mowBand - 0.5) * ${f(shade * 2)} * mowFar;
}
`;

export function withMowStripes(material, mow) {
  if (!mow) return material;
  return extendShader(material, "grass-mow", (shader) => {
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <color_fragment>", body(mow));
  });
}
