import * as THREE from "three";
import { GLOW } from "./lookConfig.js";

const PER_CAR = 8;
const FLAT = 0;
const POOL = 1;
const LAMP = 2;

const VERTEX = `attribute vec4 place;
attribute vec4 span;
attribute vec4 glow;
varying vec2 vAt;
varying vec4 vGlow;
varying float vKind;
varying vec2 vSpan;
#include <fog_pars_vertex>
void main() {
  vAt = position.xy;
  vGlow = glow;
  vKind = place.w;
  vSpan = span.xy;
  vec2 ahead = span.zw;
  vec3 centre = place.xyz;
  vec4 mvPosition;
  if (place.w < 1.5) {
    vec3 spot = centre + vec3(ahead.x, 0.0, ahead.y) * position.x * span.x + vec3(-ahead.y, 0.0, ahead.x) * position.y * span.y;
    mvPosition = viewMatrix * vec4(spot, 1.0);
  } else {
    vec3 toEye = cameraPosition - centre;
    vGlow.rgb *= smoothstep(-0.05, 0.45, dot(normalize(toEye.xz), ahead));
    mvPosition = viewMatrix * vec4(centre + normalize(toEye) * 0.12, 1.0);
    mvPosition.xy += position.xy * span.x * (1.0 + length(toEye) * 0.012);
  }
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const FRAGMENT = `varying vec2 vAt;
varying vec4 vGlow;
varying float vKind;
varying vec2 vSpan;
#include <common>
#include <fog_pars_fragment>
void main() {
  float clear = 1.0;
  #ifdef USE_FOG
  clear = 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
  #endif
  if (vKind < 0.5) {
    vec2 rim = (1.0 - abs(vAt)) * vSpan;
    float cover = smoothstep(0.0, ${GLOW.shadow.inner.toFixed(3)}, rim.x) * smoothstep(0.0, ${GLOW.shadow.inner.toFixed(3)}, rim.y);
    gl_FragColor = vec4(0.0, 0.0, 0.0, cover * vGlow.a * clear);
  } else if (vKind < 1.5) {
    float ahead = clamp(vAt.x * 0.5 + 0.5, 0.0, 1.0);
    float wide = vAt.y / mix(0.45, 1.0, ahead);
    float beam = smoothstep(0.0, 0.16, ahead) * pow(1.0 - ahead, 1.4) * exp(-wide * wide * 4.0) * smoothstep(1.0, 0.7, abs(vAt.y));
    gl_FragColor = vec4(vGlow.rgb * beam * clear, 0.0);
  } else {
    float far = length(vAt);
    float core = exp(-far * far * 22.0) + 0.12 * pow(max(0.0, 1.0 - far), 2.0);
    gl_FragColor = vec4(vGlow.rgb * core * clear, 0.0);
  }
}`;

function glowMaterial() {
  const uniforms = THREE.UniformsUtils.clone(THREE.UniformsLib.fog);
  return new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, fog: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide });
}

const scaled = (color, power) => color.map((value) => value * power);

function shadowOf({ body, at, dir }) {
  const { alpha, grow, lift } = GLOW.shadow;
  return { place: [at.x, at.y + lift, at.z, FLAT], span: [body.half + grow, body.wide + grow, ...dir], glow: [0, 0, 0, alpha] };
}

const spotOf = ({ at, dir }, [ahead, high, side], sign) => [at.x + dir[0] * ahead - dir[1] * side * sign, at.y + high + at.pitch * ahead, at.z + dir[1] * ahead + dir[0] * side * sign, LAMP];

function blinkersOf(car, dark) {
  const { color, size, day, night, [car.kind]: shape } = GLOW.blink;
  if (!car.blink || !shape) return [];
  const [x, z] = car.dir;
  const lamp = ([ahead, high, side], facing) => ({ place: spotOf(car, [ahead, high + shape.up, side + shape.out], car.blink), span: [size, size, ...facing], glow: [...scaled(color, dark > 0 ? night : day), 0] });
  return [lamp(car.body.head, [x, z]), lamp(car.body.tail, [-x, -z])];
}

function lampsOf(car, dark) {
  const { body, at, dir, kind, braking } = car;
  const { head, tail, pool, power } = GLOW;
  if (kind === "bike" && dark <= 0) return [];
  const sides = body.head[2] === 0 ? [0] : [-1, 1];
  const spot = (lamp, sign) => spotOf(car, lamp, sign);
  const back = [-dir[0], -dir[1]];
  const headPower = dark > 0 ? head.night * power[kind] * Math.min(1, dark * 2) : kind === "scooter" ? head.day : 0;
  const tailPower = braking && kind !== "bike" ? (dark > 0 ? tail.brake : tail.dayBrake) : dark > 0 ? tail.night : 0;
  const heads = headPower > 0 ? sides.map((sign) => ({ place: spot(body.head, sign), span: [head.size, head.size, ...dir], glow: [...scaled(head.color, headPower), 0] })) : [];
  const tails = tailPower > 0 ? sides.map((sign) => ({ place: spot(body.tail, sign), span: [tail.size, tail.size, ...back], glow: [...scaled(tail.color, tailPower), 0] })) : [];
  if (dark <= 0) return [...heads, ...tails];
  const middle = body.half + pool.near + pool.length / 2;
  const share = pool.share[kind];
  const beam = { place: [at.x + dir[0] * middle, at.y + pool.lift + at.pitch * middle, at.z + dir[1] * middle, POOL], span: [pool.length / 2, pool.wide * share, ...dir], glow: [...scaled(pool.color, pool.night * share * dark), 0] };
  return [...heads, ...tails, beam];
}

export function createLights(count) {
  const most = count * PER_CAR;
  const plane = new THREE.PlaneGeometry(2, 2);
  const geometry = new THREE.InstancedBufferGeometry().setIndex(plane.index).setAttribute("position", plane.getAttribute("position"));
  const fields = Object.fromEntries(["place", "span", "glow"].map((name) => [name, new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(THREE.DynamicDrawUsage)]));
  Object.entries(fields).forEach(([name, attribute]) => geometry.setAttribute(name, attribute));
  geometry.instanceCount = 0;
  const mesh = Object.assign(new THREE.Mesh(geometry, glowMaterial()), { frustumCulled: false, renderOrder: 2 });
  return {
    mesh,
    show(cars, dark) {
      const sprites = cars.flatMap((car) => [shadowOf(car), ...lampsOf(car, dark), ...blinkersOf(car, dark)]);
      sprites.forEach((sprite, index) => Object.entries(fields).forEach(([name, attribute]) => attribute.array.set(sprite[name], index * 4)));
      Object.values(fields).forEach((attribute) => { attribute.needsUpdate = true; });
      geometry.instanceCount = sprites.length;
      mesh.visible = sprites.length > 0;
    },
  };
}
