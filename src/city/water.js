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

export function createWater() {
  const time = { value: 0 };
  const material = new THREE.MeshStandardMaterial({ color: BANK.water, roughness: RIVER.roughness, metalness: RIVER.metalness, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = time;
    shader.vertexShader = after(after(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    const shaped = after(after(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <normal_fragment_maps>", FRAGMENT_BODY);
    shader.fragmentShader = after(shaped, "#include <lights_fragment_end>", FRAGMENT_SKY);
  };
  material.customProgramCacheKey = () => "city-water";
  return { material, time, setTime: (seconds) => { time.value = seconds; } };
}
