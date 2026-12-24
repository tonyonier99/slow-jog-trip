import { COS, ORIGIN, SIN } from "../city/minquanFrame.js";
import { extendShader, injectAfter } from "../shaderInject.js";

const f = (value) => value.toFixed(4);

const bodyOf = ({ cell, every, wide, dark, each, joint, seam, fade }) => `
{
  vec2 fromStart = vWeaveAt - vec2(${f(ORIGIN[0])}, ${f(ORIGIN[1])});
  vec2 weaveUv = vec2(dot(fromStart, vec2(${f(SIN)}, ${f(-COS)})), dot(fromStart, vec2(${f(COS)}, ${f(SIN)}))) / ${f(cell)};
  vec2 weaveCell = floor(weaveUv);
  vec2 weaveIn = abs(fract(weaveUv) - 0.5) * 2.0;
  float weaveNear = 1.0 - smoothstep(${f(fade[0])}, ${f(fade[1])}, length(vViewPosition));
  float weaveDark = 1.0 - step(${f(wide)}, mod(weaveCell.x + weaveCell.y, ${f(every)}));
  float weaveEach = fract(sin(dot(weaveCell, vec2(12.9898, 78.233))) * 43758.5453);
  diffuseColor.rgb *= mix(1.0, ${f(dark)}, weaveDark) * mix(${f(each[0])}, ${f(each[1])}, weaveEach);
  diffuseColor.rgb *= 1.0 - ${f(seam)} * weaveNear * smoothstep(${f(1 - joint)}, 1.0, max(weaveIn.x, weaveIn.y));
}`;

export const wovenPaving = (material, weave) => extendShader(material, `weave-${Object.values(weave).join("-")}`, (shader) => {
  const vertex = injectAfter(shader.vertexShader, "#include <common>", "varying vec2 vWeaveAt;");
  shader.vertexShader = injectAfter(vertex, "#include <begin_vertex>", "vWeaveAt = (modelMatrix * vec4(position, 1.0)).xz;");
  const fragment = injectAfter(shader.fragmentShader, "#include <common>", "varying vec2 vWeaveAt;");
  shader.fragmentShader = injectAfter(fragment, "#include <map_fragment>", bodyOf(weave));
});
