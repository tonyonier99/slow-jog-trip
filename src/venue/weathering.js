import { extendShader, injectAfter } from "../shaderInject.js";
import { glsl, glslVec3 } from "./groundFrame.js";
import { WEATHER } from "./weatherConfig.js";
import { NOISE_TEXTURE_GLSL, noiseUniform } from "./noiseTexture.js";

const SHAPE = WEATHER.shape;
const UNSTRETCHED = Object.freeze([1, 1]);
const glslVec2 = ([x, y]) => `vec2(${glsl(x)}, ${glsl(y)})`;
const VERTEX_HEAD = "varying vec3 vWeatherPos;\nvarying vec3 vWeatherNormal;";
const VERTEX_POS = "vWeatherPos = (modelMatrix * vec4(transformed, 1.0)).xyz;";
const VERTEX_NORMAL = "vWeatherNormal = mat3(modelMatrix) * objectNormal;";

const COMMON = `${VERTEX_HEAD}
${NOISE_TEXTURE_GLSL}
float weatherNoise(vec2 p) { return texNoise(p); }
float weatherTwo(vec2 p) { return texNoise(p) * 0.62 + texNoise(p * 2.71 + 5.3) * 0.38; }
float weatherFine(vec2 p) { return texNoise(p); }
vec2 weatherFace;
float weatherUp;
float weatherUpright;
float weatherDirt;`;

function faceSetup() {
  return `
  vec3 weatherN = normalize(vWeatherNormal + vec3(0.0, 0.00001, 0.0));
  vec2 weatherAcross = normalize(vec2(-weatherN.z, weatherN.x) + vec2(0.00001));
  weatherUp = max(weatherN.y, 0.0);
  weatherUpright = 1.0 - abs(weatherN.y);
  weatherFace = abs(weatherN.y) > 0.6 ? vWeatherPos.xz : vec2(dot(vWeatherPos.xz, weatherAcross), vWeatherPos.y);`;
}

function colourBody(look) {
  const { macro, fade, grime, streak, dust, speck } = look;
  return `
{${faceSetup()}
  float weatherMacro = weatherTwo(weatherFace / ${glsl(macro.meters)});
  diffuseColor.rgb *= 1.0 + ${glsl(macro.depth)} * (weatherMacro - 0.5) * 2.0;
  float weatherLuma = dot(diffuseColor.rgb, ${glslVec3(WEATHER.luma)});
  float weatherBleach = smoothstep(${glsl(SHAPE.bleach[0])}, ${glsl(SHAPE.bleach[1])}, weatherNoise(weatherFace / ${glsl(fade.meters)} + 11.0)) * mix(${glsl(SHAPE.sideShare)}, 1.0, weatherUp);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(weatherLuma) * ${glsl(SHAPE.bleachLift)}, ${glsl(fade.depth)} * weatherBleach);
  float weatherEdge = (weatherNoise(weatherFace / ${glsl(SHAPE.edgeMeters)} + 3.0) - 0.5) * ${glsl(grime.height * SHAPE.edgeShare)};
  weatherDirt = (1.0 - smoothstep(0.0, ${glsl(grime.height)}, vWeatherPos.y - ${glsl(WEATHER.ground)} + weatherEdge)) * ${glsl(grime.depth)};
  diffuseColor.rgb *= mix(vec3(1.0), ${glslVec3(grime.tint)}, weatherDirt);
  float weatherMask = smoothstep(${glsl(SHAPE.mask[0])}, ${glsl(SHAPE.mask[1])}, weatherNoise(vec2(weatherFace.x / ${glsl(streak.mask)}, 7.0)));
  float weatherRun = smoothstep(${glsl(SHAPE.run[0])}, ${glsl(SHAPE.run[1])}, weatherFine(vec2(weatherFace.x / ${glsl(streak.width)}, weatherFace.y / ${glsl(streak.length)})));
  float weatherStreak = weatherRun * weatherMask * weatherUpright * ${glsl(streak.depth)};
  diffuseColor.rgb *= mix(vec3(1.0), ${glslVec3(streak.tint)}, weatherStreak);
  float weatherDust = weatherUp * ${glsl(dust.depth)} * mix(${glsl(SHAPE.sideShare)}, 1.0, weatherNoise(weatherFace / ${glsl(SHAPE.dustMeters)} + 19.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glslVec3(dust.color)}, weatherDust);
  float weatherSpeck = smoothstep(${glsl(speck.from)}, ${glsl(speck.to)}, weatherFine(weatherFace / ${glsl(speck.meters)} + 31.0)) * ${glsl(speck.depth)};
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${glslVec3(speck.tint)}, weatherSpeck);
  weatherDirt = max(weatherDirt, weatherDust);
}`;
}

function roughBody({ rough }) {
  return `
roughnessFactor = clamp(roughnessFactor * (1.0 + ${glsl(rough.depth)} * (weatherNoise(weatherFace / ${glsl(rough.meters)} + 41.0) - 0.5) * 2.0) + weatherDirt * ${glsl(SHAPE.dirtRough)}, ${glsl(WEATHER.roughRange[0])}, ${glsl(WEATHER.roughRange[1])});`;
}

function bumpBody({ bump }) {
  return `
{
  vec2 weatherQ = weatherFace / (${glsl(bump.meters)} * ${glslVec2(bump.stretch ?? UNSTRETCHED)});
  float weatherNear = 1.0 - smoothstep(${glsl(WEATHER.fineFade[0])}, ${glsl(WEATHER.fineFade[1])}, length(fwidth(weatherQ)));
  float weatherHeight = weatherNoise(weatherQ) * ${glsl(bump.depth)} * weatherNear;
  vec3 weatherSx = dFdx(-vViewPosition);
  vec3 weatherSy = dFdy(-vViewPosition);
  vec3 weatherR1 = cross(weatherSy, normal);
  vec3 weatherR2 = cross(normal, weatherSx);
  float weatherDet = dot(weatherSx, weatherR1);
  vec3 weatherGrad = sign(weatherDet) * (dFdx(weatherHeight) * weatherR1 + dFdy(weatherHeight) * weatherR2);
  normal = normalize(abs(weatherDet) * normal - weatherGrad);
}`;
}

export function withWeathering(material, name, look, { bump = true } = {}) {
  return extendShader(material, `venue-weather-${name}-${bump && look.bump ? "bump" : "flat"}`, (shader) => {
    shader.uniforms.uNoiseTexture = noiseUniform;
    const vertex = injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD);
    shader.vertexShader = injectAfter(injectAfter(vertex, "#include <beginnormal_vertex>", VERTEX_NORMAL), "#include <begin_vertex>", VERTEX_POS);
    const head = injectAfter(shader.fragmentShader, "#include <common>", COMMON);
    const coloured = injectAfter(injectAfter(head, "#include <color_fragment>", colourBody(look)), "#include <roughnessmap_fragment>", roughBody(look));
    shader.fragmentShader = bump && look.bump ? injectAfter(coloured, "#include <normal_fragment_maps>", bumpBody(look)) : coloured;
  });
}
