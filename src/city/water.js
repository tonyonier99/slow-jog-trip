import * as THREE from "three";
import { injectAfter as after } from "../shaderInject.js";
import { CITY, RIVER } from "./cityConfig.js";
import { BANK } from "./watersideConfig.js";
import { aimMirror, createMirrorUniforms, MIRROR_VERTEX, mirrorHead, mirrorReflect, mirrorShallow, mirrorTapHead } from "./pondMirror.js";
import { stillHead, stillNormal, stillReflect } from "./stillMirror.js";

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
const glslColor = (hex) => new THREE.Color(hex).toArray().map((value) => value.toFixed(4)).join(", ");
const shallowBody = ({ fromX, toX, fade, color, share }, below) => `float shallowAt = smoothstep(${fromX.toFixed(1)}, ${(fromX + fade).toFixed(1)}, vWaterAt.x) * (1.0 - smoothstep(${(toX - fade).toFixed(1)}, ${toX.toFixed(1)}, vWaterAt.x)) * step(vWaterY, ${below.toFixed(3)});
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${glslColor(color)}), shallowAt * ${share.toFixed(3)});`;
const SKY_SHARE = BANK.mirror ? BANK.mirror.sky : RIVER.skyShare;
const skyShareOf = (shallow) => (shallow ? `mix(${SKY_SHARE.toFixed(3)}, ${shallow.sky.toFixed(3)}, shallowAt)` : SKY_SHARE.toFixed(3));
const fragmentSky = (shallow) => `reflectedLight.indirectSpecular *= ${skyShareOf(shallow)};`;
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
  const mirror = BANK.mirror ? createMirrorUniforms(BANK.mirror) : null;
  const material = new THREE.MeshStandardMaterial({ color: BANK.water, roughness: BANK.mirror?.roughness ?? RIVER.roughness, metalness: RIVER.metalness, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = time;
    shader.vertexShader = after(after(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    const shallow = BANK.flow && BANK.shallow ? BANK.shallow : null;
    const streaked = BANK.flow ? after(after(shader.fragmentShader, "#include <common>", FLOW_HEAD), "#include <color_fragment>", flowBody(BANK.flow)) : shader.fragmentShader;
    const flowing = shallow ? after(streaked, "#include <color_fragment>", shallowBody(shallow, BANK.flow.below)) : streaked;
    if (BANK.flow) shader.vertexShader = after(after(shader.vertexShader, "#include <common>", "varying float vWaterY;"), "#include <begin_vertex>", "vWaterY = (modelMatrix * vec4(transformed, 1.0)).y;");
    const shaped = after(after(flowing, "#include <common>", FRAGMENT_HEAD), "#include <normal_fragment_maps>", FRAGMENT_BODY);
    shader.fragmentShader = after(shaped, "#include <lights_fragment_end>", fragmentSky(shallow));
    if (mirror) withMirror(shader, mirror, fragmentSky(shallow));
  };
  material.customProgramCacheKey = () => (BANK.flow ? `city-water-flow${BANK.shallow ? "-shallow" : ""}` : mirror ? "city-water-mirror" : "city-water");
  const aim = mirror ? (scene) => aimMirror(mirror, BANK.mirror, scene) : () => {};
  return { material, time, setTime: (seconds) => { time.value = seconds; }, aim };
}

function withMirror(shader, uniforms, skyLine) {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = after(after(shader.vertexShader, "#include <common>", MIRROR_VERTEX.head), "#include <begin_vertex>", MIRROR_VERTEX.body);
  const headed = after(shader.fragmentShader, "#include <common>", `${mirrorHead()}\n${mirrorTapHead(BANK.mirror, CITY.levelHeight)}\n${stillHead(BANK.mirror)}`);
  const tinted = after(headed, "#include <color_fragment>", mirrorShallow(BANK.mirror));
  const calmed = after(tinted, FRAGMENT_BODY, stillNormal);
  shader.fragmentShader = after(calmed, skyLine, `if (mirrorHard < 1.0) ${mirrorReflect(BANK.mirror)}\n${stillReflect(BANK.mirror)}`);
}
