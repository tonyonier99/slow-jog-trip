import * as THREE from "three";
import { injectAfter as after } from "../shaderInject.js";
import { RIVER } from "./cityConfig.js";
import { BANK } from "./watersideConfig.js";

const VERTEX_HEAD = "varying vec2 vWaterAt;";
const VERTEX_BODY = "vWaterAt = (modelMatrix * vec4(transformed, 1.0)).xz;";
const wave = ([dx, dz, frequency, speed, height]) =>
  `slope += vec2(${dx.toFixed(3)}, ${dz.toFixed(3)}) * ${height.toFixed(3)} * cos(dot(vec2(${dx.toFixed(3)}, ${dz.toFixed(3)}), vWaterAt) * ${frequency.toFixed(3)} + uWaterTime * ${speed.toFixed(3)});`;
const FRAGMENT_HEAD = "varying vec2 vWaterAt;\nuniform float uWaterTime;";
const FRAGMENT_BODY = `{
  vec2 slope = vec2(0.0);
  ${RIVER.waves.map(wave).join("\n  ")}
  normal = normalize((viewMatrix * vec4(normalize(vec3(-slope.x, 1.0, -slope.y)), 0.0)).xyz);
}`;
const FRAGMENT_SKY = `reflectedLight.indirectSpecular *= ${RIVER.skyShare.toFixed(3)};`;
const FLOW_HEAD = `varying float vWaterY;
float flowHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float flowNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(flowHash(cell), flowHash(cell + vec2(1.0, 0.0)), blend.x), mix(flowHash(cell + vec2(0.0, 1.0)), flowHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}`;
const flowBody = ({ direction: [dx, dz], speed, scale: [along, across], strength, below }) => `{
  vec2 flowDir = vec2(${dx.toFixed(3)}, ${dz.toFixed(3)});
  vec2 flowAt = vec2(dot(vWaterAt, flowDir) - uWaterTime * ${speed.toFixed(3)}, dot(vWaterAt, vec2(-flowDir.y, flowDir.x)));
  float streak = flowNoise(flowAt * vec2(${along.toFixed(3)}, ${across.toFixed(3)})) * 0.6 + flowNoise(flowAt * vec2(${(along * 2.3).toFixed(3)}, ${(across * 1.7).toFixed(3)}) + 4.0) * 0.4;
  diffuseColor.rgb *= 1.0 + ${strength.toFixed(3)} * (streak - 0.5) * 2.0 * step(vWaterY, ${below.toFixed(3)});
}`;

export function createWater() {
  const time = { value: 0 };
  const material = new THREE.MeshStandardMaterial({ color: BANK.water, roughness: RIVER.roughness, metalness: RIVER.metalness, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = time;
    shader.vertexShader = after(after(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    const flowing = BANK.flow ? after(after(shader.fragmentShader, "#include <common>", FLOW_HEAD), "#include <color_fragment>", flowBody(BANK.flow)) : shader.fragmentShader;
    if (BANK.flow) shader.vertexShader = after(after(shader.vertexShader, "#include <common>", "varying float vWaterY;"), "#include <begin_vertex>", "vWaterY = (modelMatrix * vec4(transformed, 1.0)).y;");
    const shaped = after(after(flowing, "#include <common>", FRAGMENT_HEAD), "#include <normal_fragment_maps>", FRAGMENT_BODY);
    shader.fragmentShader = after(shaped, "#include <lights_fragment_end>", FRAGMENT_SKY);
  };
  material.customProgramCacheKey = () => (BANK.flow ? "city-water-flow" : "city-water");
  return { material, time, setTime: (seconds) => { time.value = seconds; } };
}
