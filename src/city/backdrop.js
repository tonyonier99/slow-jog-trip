import * as THREE from "three";
import { injectAfter as after } from "../shaderInject.js";
import { BACKDROP } from "./cityConfig.js";

const DEG = Math.PI / 180;
const OUTLINE_WAVES = Object.freeze([[0.11, 1], [0.23, 0.55], [0.47, 0.3], [0.9, 0.16]]);
const OUTLINE_TOTAL = OUTLINE_WAVES.reduce((sum, [, weight]) => sum + weight, 0);
const glsl = (value) => value.toFixed(3);
const BEHIND_EVERYTHING = -1;
const NO_RAVINE = Object.freeze([0, 0, 0]);

const VERTEX_HEAD = "varying vec3 vRidge;";
const VERTEX_BODY = "vRidge = position;";

const FRAGMENT_HEAD = `
uniform float uHaze;
uniform float uTown;
uniform vec3 uRavine;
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
  float block = ridgeHash(vec2(floor(atan(vRidge.x, -vRidge.z) * ${glsl(BACKDROP.townBlocks)}), 5.0));
  diffuseColor.rgb *= mix(mix(${glsl(BACKDROP.crownTone[0])}, ${glsl(BACKDROP.crownTone[1])}, clump), mix(${glsl(BACKDROP.townTone[0])}, ${glsl(BACKDROP.townTone[1])}, block), uTown);
  diffuseColor.rgb *= mix(${glsl(BACKDROP.footShade)}, 1.0, smoothstep(0.0, ${glsl(BACKDROP.footRise)}, vRidge.y));
  float ravine = ridgeNoise(vec2(crown.x * uRavine.x, vRidge.y * uRavine.y)) * 0.7 + ridgeNoise(vec2(crown.x * uRavine.x * 2.9, vRidge.y * uRavine.y * 1.7)) * 0.3;
  diffuseColor.rgb *= 1.0 - uRavine.z * (smoothstep(0.45, 0.85, ravine) - 0.6 * (1.0 - smoothstep(0.1, 0.4, ravine)));
}
`;

const FRAGMENT_HAZE = "gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, uHaze);";

function outline(bearing, seed) {
  return OUTLINE_WAVES.reduce((sum, [rate, weight], index) => sum + weight * (0.5 + 0.5 * Math.sin(bearing * rate + seed * (index + 1) * 1.7)), 0) / OUTLINE_TOTAL;
}

function townShape(town, bearing, seed) {
  const roll = 0.5 + 0.5 * Math.sin(Math.floor(bearing / town.block) * 12.9898 + seed * 78.233);
  const pick = (roll * 43758.5453) % 1;
  return pick < town.gaps ? town.low : town.low + (1 - town.low) * pick * pick;
}

function peakShape(peak, bearing, seed) {
  const cone = Math.max(0, 1 - Math.abs(bearing - peak.at) / peak.half);
  return Math.max(peak.floor * (0.5 + 0.5 * outline(bearing, seed)), cone * (1 - peak.rough + peak.rough * outline(bearing * peak.grain, seed)));
}

function ridgeHeight(range, bearing, seed) {
  const edge = Math.min(bearing - range.from, range.to - bearing) / (range.town ? range.town.taper : BACKDROP.taperDeg);
  const taper = Math.min(1, Math.max(0, edge));
  const shape = range.town ? townShape(range.town, bearing, seed) : range.peak ? peakShape(range.peak, bearing, seed) : 0.5 + 0.5 * outline(bearing, seed);
  return BACKDROP.radius * range.height * shape * taper * taper * (3 - 2 * taper);
}

function hillsideMaterial(colorHex, darken, haze, town, ravine) {
  const material = new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex).multiplyScalar(darken * BACKDROP.tone), roughness: 1, side: THREE.DoubleSide, depthWrite: false });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uHaze = { value: haze };
    shader.uniforms.uTown = { value: town ? 1 : 0 };
    shader.uniforms.uRavine = { value: new THREE.Vector3(...ravine) };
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
  const step = range.town?.step ?? BACKDROP.stepDeg;
  for (let bearing = range.from; bearing < range.to; bearing += step) {
    const next = Math.min(range.to, bearing + step);
    const [low0, low1] = [at(bearing, BACKDROP.base), at(next, BACKDROP.base)];
    const [rise0, rise1] = range.town ? Array(2).fill(ridgeHeight(range, (bearing + next) / 2, seed)) : [ridgeHeight(range, bearing, seed), ridgeHeight(range, next, seed)];
    const [top0, top1] = [at(bearing, rise0 * share), at(next, rise1 * share)];
    const [here, there] = [facing(bearing), facing(next)];
    positions.push(...low0, ...low1, ...top1, ...low0, ...top1, ...top0);
    normals.push(...here, ...there, ...there, ...here, ...there, ...here);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  const mesh = new THREE.Mesh(geometry, hillsideMaterial(range.color, darken, haze, Boolean(range.town), range.ravine ?? NO_RAVINE));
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
