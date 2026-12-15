import * as THREE from "three";
import { injectAfter as after } from "../shaderInject.js";
import { BACKDROP } from "./cityConfig.js";

const DEG = Math.PI / 180;
const OUTLINE_WAVES = Object.freeze([[0.11, 1], [0.23, 0.55], [0.47, 0.3], [0.9, 0.16]]);
const OUTLINE_TOTAL = OUTLINE_WAVES.reduce((sum, [, weight]) => sum + weight, 0);
const glsl = (value) => value.toFixed(3);
const BEHIND_EVERYTHING = -1;

const VERTEX_HEAD = "varying vec3 vRidge;";
const VERTEX_BODY = "vRidge = position;";

const FRAGMENT_HEAD = `
uniform float uHaze;
varying vec3 vRidge;
float ridgeHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ridgeNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = fract(p);
  blend = blend * blend * (3.0 - 2.0 * blend);
  return mix(mix(ridgeHash(cell), ridgeHash(cell + vec2(1.0, 0.0)), blend.x), mix(ridgeHash(cell + vec2(0.0, 1.0)), ridgeHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}
`;

const FRAGMENT_COLOR = `
{
  vec2 crown = vec2(atan(vRidge.x, -vRidge.z) * length(vRidge.xz), vRidge.y * ${glsl(BACKDROP.crownSquash)}) / ${glsl(BACKDROP.crown)};
  float clump = ${glsl(1 - BACKDROP.fineShare)} * ridgeNoise(crown) + ${glsl(BACKDROP.fineShare)} * ridgeNoise(crown * ${glsl(BACKDROP.fineScale)});
  diffuseColor.rgb *= mix(${glsl(BACKDROP.crownTone[0])}, ${glsl(BACKDROP.crownTone[1])}, clump);
  diffuseColor.rgb *= mix(${glsl(BACKDROP.footShade)}, 1.0, smoothstep(0.0, ${glsl(BACKDROP.footRise)}, vRidge.y));
}
`;

const FRAGMENT_HAZE = "gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, uHaze);";

function outline(bearing, seed) {
  return OUTLINE_WAVES.reduce((sum, [rate, weight], index) => sum + weight * (0.5 + 0.5 * Math.sin(bearing * rate + seed * (index + 1) * 1.7)), 0) / OUTLINE_TOTAL;
}

function ridgeHeight(range, bearing, seed) {
  const edge = Math.min(bearing - range.from, range.to - bearing) / BACKDROP.taperDeg;
  const taper = Math.min(1, Math.max(0, edge));
  return BACKDROP.radius * range.height * (0.5 + 0.5 * outline(bearing, seed)) * taper * taper * (3 - 2 * taper);
}

function hillsideMaterial(colorHex, darken, haze) {
  const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex).multiplyScalar(darken * BACKDROP.tone), roughness: 1, side: THREE.DoubleSide, depthWrite: false });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uHaze = { value: haze };
    shader.vertexShader = after(after(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    const fragment = after(after(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <color_fragment>", FRAGMENT_COLOR);
    shader.fragmentShader = fragment.replace("#include <fog_fragment>", FRAGMENT_HAZE);
  };
  material.customProgramCacheKey = () => "city-backdrop";
  return material;
}

function ridge(range, { radius, share, seed, darken, haze }) {
  const positions = [];
  const normals = [];
  const [flat, up] = [Math.cos(BACKDROP.slopeDeg * DEG), Math.sin(BACKDROP.slopeDeg * DEG)];
  const at = (bearing, y) => [Math.sin(bearing * DEG) * radius, y, -Math.cos(bearing * DEG) * radius];
  const facing = (bearing) => [-Math.sin(bearing * DEG) * flat, up, Math.cos(bearing * DEG) * flat];
  for (let bearing = range.from; bearing < range.to; bearing += BACKDROP.stepDeg) {
    const next = Math.min(range.to, bearing + BACKDROP.stepDeg);
    const [low0, low1] = [at(bearing, BACKDROP.base), at(next, BACKDROP.base)];
    const [top0, top1] = [at(bearing, ridgeHeight(range, bearing, seed) * share), at(next, ridgeHeight(range, next, seed) * share)];
    const [here, there] = [facing(bearing), facing(next)];
    positions.push(...low0, ...low1, ...top1, ...low0, ...top1, ...top0);
    normals.push(...here, ...there, ...there, ...here, ...there, ...here);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  const mesh = new THREE.Mesh(geometry, hillsideMaterial(range.color, darken, haze));
  mesh.frustumCulled = false;
  mesh.renderOrder = range.layer ?? BEHIND_EVERYTHING;
  return mesh;
}

export function buildBackdrop(ranges) {
  const group = new THREE.Group();
  (ranges ?? []).forEach((range, index) => {
    group.add(ridge(range, { radius: BACKDROP.radius, share: 1, seed: index + 1, darken: 1, haze: range.haze ?? BACKDROP.haze }));
    if (!range.single) group.add(ridge(range, { radius: BACKDROP.radius - BACKDROP.nearInset, share: BACKDROP.nearShare, seed: index + 7.3, darken: BACKDROP.nearDarken, haze: BACKDROP.nearHaze }));
  });
  return { group, follow: (player) => group.position.set(player.x, 0, player.z) };
}
