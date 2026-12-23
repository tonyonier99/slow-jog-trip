import { extendShader, injectAfter } from "../shaderInject.js";

const f = (value) => value.toFixed(4);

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
