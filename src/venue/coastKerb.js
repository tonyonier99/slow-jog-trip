import * as THREE from "three";
import { segmentsOf } from "../city/planMath.js";
import { extendShader, injectAfter } from "../shaderInject.js";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);
const f = (value) => value.toFixed(4);
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;

function sectionOf({ width, height, slope }) {
  const top = [[-width / 2, 0, 0], [-width / 2, height, height], [width / 2, height, height + width]];
  return [...top, slope ? [width / 2 + slope.reach, slope.foot, height + width + slope.reach] : [width / 2, 0, height * 2 + width]];
}

function runVertices({ line, side, spec }) {
  const section = sectionOf(spec);
  const starts = segmentsOf(line).reduce((sums, [a, b]) => [...sums, sums[sums.length - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])], [0]);
  return segmentsOf(line).flatMap(([a, b], index) => {
    const length = starts[index + 1] - starts[index];
    if (length === 0) return [];
    const out = [(-(b[1] - a[1]) / length) * side, ((b[0] - a[0]) / length) * side];
    const corner = ([x, z], [reach, y, turn], along) => [x + out[0] * reach, y, z + out[1] * reach, along, turn];
    return segmentsOf(section).flatMap(([low, high]) => {
      const corners = [corner(a, low, starts[index]), corner(b, low, starts[index + 1]), corner(b, high, starts[index + 1]), corner(a, high, starts[index])];
      return QUAD.map((at) => corners[at]);
    });
  });
}

const shade = ({ every, joint, depth, tint, width, height, grass }) => `
{
  float along = vKerb.x;
  float turn = vKerb.y;
  float soft = max(fwidth(along), 0.001);
  float run = fract(along / ${f(every)}) * ${f(every)};
  float reach = max(${f(joint / 2)}, soft * 0.6);
  float seam = (1.0 - smoothstep(reach, reach + soft * 0.6, min(run, ${f(every)} - run))) * min(1.0, ${f(joint)} / reach);
  float block = kerbHash(vec2(floor(along / ${f(every)}), 3.0));
  float stain = kerbNoise(vec2(along * 1.7, turn * 5.0)) * 0.5 + kerbNoise(vec2(along * 9.0, turn * 24.0)) * 0.5;
  diffuseColor.rgb = ${v3(tint)} * mix(0.93, 1.05, block) * mix(0.82, 1.08, stain) * (1.0 - ${f(depth)} * seam) * mix(0.7, 1.0, smoothstep(0.0, 0.04, turn));
  ${grass ? `float brink = ${f(height + width * 0.42)} + ${f(width * 0.62)} * (0.65 * kerbNoise(vec2(along * 2.3, 1.0)) + 0.35 * kerbNoise(vec2(along * 31.0, 7.0)));
  float blade = mix(0.55, 1.25, kerbNoise(vec2(along * 38.0, turn * 26.0))) * mix(0.8, 1.15, kerbNoise(vec2(along * 1.3, 11.0)));
  diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(grass)} * blade, smoothstep(brink - 0.012, brink + 0.012, turn));` : ""}
}`;

const HEAD = `
varying vec2 vKerb;
float kerbHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float kerbNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(kerbHash(cell), kerbHash(cell + vec2(1.0, 0.0)), blend.x), mix(kerbHash(cell + vec2(0.0, 1.0)), kerbHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}`;

function kerbMaterial(spec) {
  const plain = new THREE.MeshStandardMaterial({ roughness: spec.roughness, side: THREE.DoubleSide });
  return extendShader(plain, `coast-kerb-${spec.key}`, (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "attribute vec2 aKerb;\nvarying vec2 vKerb;"), "#include <begin_vertex>", "vKerb = aKerb;");
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", HEAD), "#include <color_fragment>", shade(spec));
  });
}

function kerbMesh(spec, runs) {
  const vertices = runs.flatMap(runVertices);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices.flatMap((vertex) => vertex.slice(0, 3)), 3));
  geometry.setAttribute("aKerb", new THREE.Float32BufferAttribute(vertices.flatMap((vertex) => vertex.slice(3)), 2));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, kerbMaterial(spec));
  mesh.receiveShadow = true;
  return mesh;
}

export function coastKerbs(runs) {
  return [...new Set(runs.map(({ spec }) => spec))].map((spec) => kerbMesh(spec, runs.filter((run) => run.spec === spec)));
}
