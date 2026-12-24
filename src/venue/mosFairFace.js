import * as THREE from "three";
import { LINE_GLSL } from "../city/nearSurface.js";
import { piece } from "../city/landmarkParts.js";
import { extendShader, injectAfter } from "../shaderInject.js";
import { MOS_FAIR as F } from "./mosFairConfig.js";
import { NOISE_TEXTURE_GLSL, noiseUniform } from "./noiseTexture.js";

const f = (value) => value.toFixed(5);
const v2 = ([x, y]) => `vec2(${f(x)}, ${f(y)})`;
const v3 = (values) => `vec3(${values.map(f).join(", ")})`;

const HEAD = `${LINE_GLSL}
${NOISE_TEXTURE_GLSL}
float fairCalm = 0.0;
float fairGroove = 0.0;
float fairHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float fairSoft(vec2 p) { return texNoise(p) * 0.62 + texNoise(p * 2.71 + 5.3) * 0.38 - 0.5; }
vec3 fairForm(vec3 col, vec2 at) {
  float column = step(${f(F.columnMark / 2)}, at.x);
  vec2 size = vec2(${f(F.form.across)}, ${f(F.form.rise)});
  vec2 cell = (at + vec2(${f(F.form.shift)}, ${f(-F.form.base)})) / size;
  vec2 gap = (0.5 - abs(fract(cell) - 0.5)) * size;
  vec2 px = nearFoot(at);
  vec2 line = nearCover(gap, size, ${f(F.form.joint)}, px) * (1.0 - column);
  float close = 1.0 - smoothstep(0.004, 0.02, max(px.x, px.y));
  col *= 1.0 + (fairHash(floor(cell)) - 0.5) * ${f(F.form.tone * 2)} * (1.0 - column);
  col *= 1.0 + (texNoise(at / ${v2(F.form.brush.size)}) - 0.5) * ${f(F.form.brush.depth * 2)} * (1.0 - smoothstep(0.01, 0.04, px.y));
  col *= 1.0 + fairSoft(at / ${f(F.form.cloud.meters)}) * ${f(F.form.cloud.depth * 2)};
  col *= 1.0 + fairSoft(at / ${f(F.column.meters)}) * ${f(F.column.cloud * 2)} * column;
  float wet = smoothstep(${f(F.form.rain.from)}, ${f(F.form.rain.to)}, texNoise(at / ${v2(F.form.rain.size)})) * smoothstep(0.35, 0.8, texNoise(vec2(at.x / ${f(F.form.rain.mask)}, 3.0)));
  col *= 1.0 - wet * ${f(F.form.rain.depth)};
  float pore = smoothstep(${f(F.form.pore.from)}, ${f(F.form.pore.to)}, texNoise(at / ${f(F.form.pore.meters)} + 31.0));
  col *= 1.0 - pore * ${f(F.form.pore.depth)} * close;
  float foot = 1.0 - smoothstep(0.0, ${f(F.form.foot.height)}, at.y - ${f(F.form.base)} + (texNoise(at / 0.35) - 0.5) * 0.4);
  col *= mix(vec3(1.0), ${v3(F.form.foot.tint)}, foot * ${f(F.form.foot.depth)} * (1.0 - column));
  float edge = (fract(cell.y) - 0.5) * size.y;
  fairGroove = sign(edge) * smoothstep(${f(F.form.joint * 2.2)}, 0.0, gap.y) * ${f(F.form.groove)} * close * (1.0 - column);
  return col * mix(1.0, ${f(F.form.level)}, line.y) * mix(1.0, ${f(F.form.cross)}, line.x);
}
vec3 fairCourse(vec3 col, vec2 at) {
  vec2 px = nearFoot(at);
  float row = at.y / ${f(F.course.rise)};
  vec2 size = vec2(${f(F.course.rise)});
  float whole = 1.0 - smoothstep(0.35, 1.0, px.y / size.y);
  col *= 1.0 + (fairHash(vec2(floor(row), 2.0)) - 0.5) * ${f(F.course.tone * 2)} * whole;
  col *= 1.0 + fairSoft(at / ${f(F.course.cloud.meters)}) * ${f(F.course.cloud.depth * 2)};
  float line = nearCover(vec2(1.0, (0.5 - abs(fract(row) - 0.5)) * size.y), size, ${f(F.course.joint)}, px).y;
  return col * mix(1.0, ${f(F.course.level)}, line);
}`;

const colorOf = (look) => {
  const color = new THREE.Color(look.tint).multiplyScalar(look.gain ?? 1);
  return v3(color.toArray());
};
const matches = (names, looks) => names.map((name) => `distance(fairKey, ${colorOf(looks[name])}) < 0.004`).join(" || ");

function body(looks) {
  return `{
  vec3 fairKey = diffuse;
  #ifdef USE_COLOR
  fairKey *= vColor.rgb;
  #endif
  vec2 fairAt = vMapUv * ${f(F.meters)};
  bool fairSide = abs(inverseTransformDirection(normalize(vNormal), viewMatrix).y) < 0.6;
  vec3 fairMean = fairKey * textureLod(map, vMapUv, 12.0).rgb;
  bool fairIsForm = ${matches(F.form.looks, looks)};
  bool fairIsCourse = ${matches(F.course.looks, looks)};
  if (fairIsForm || fairIsCourse || ${matches(F.smooth.looks, looks)}) {
    diffuseColor.rgb = mix(fairMean, diffuseColor.rgb, ${f(F.calm)});
    fairCalm = 1.0 - ${f(F.calm)};
    if (fairSide && fairIsForm) diffuseColor.rgb = fairForm(diffuseColor.rgb, fairAt);
    if (fairSide && fairIsCourse) diffuseColor.rgb = fairCourse(diffuseColor.rgb, fairAt);
  }
}`;
}

const NORMAL = `normal = normalize(mix(normal, nonPerturbedNormal, fairCalm) + (viewMatrix * vec4(0.0, fairGroove, 0.0, 0.0)).xyz);`;

export function fairMaterials(makeLook, looks) {
  const code = body(looks);
  return Object.entries(looks).map(([key, look]) => [key, extendShader(makeLook(look), "mos-fair", (shader) => {
    shader.uniforms.uNoiseTexture = noiseUniform;
    const coloured = injectAfter(injectAfter(shader.fragmentShader, "#include <clipping_planes_pars_fragment>", HEAD), "#include <color_fragment>", code);
    shader.fragmentShader = injectAfter(coloured, "#include <normal_fragment_maps>", NORMAL);
  })]);
}

export function asColumn(item) {
  const geometry = item.geometry.clone();
  const uv = geometry.getAttribute("uv");
  for (let index = 0; index < uv.count; index += 1) uv.setX(index, uv.getX(index) + F.columnMark);
  return piece(item.material, geometry);
}
