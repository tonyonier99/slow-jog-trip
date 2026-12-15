import * as THREE from "three";
import { injectAfter } from "../shaderInject.js";
import { glsl } from "./groundFrame.js";
import { CONTACT_SHADE } from "./groundLookConfig.js";

// 出處：docs/技術規範.md 第 9 節第 34 條「接地陰影」。
const { touch, minHeight, maxSpan, skip, skipPrefixes, margin, lift, strength, fade, order } = CONTACT_SHADE;
const CORNERS = Object.freeze([[-1, -1], [1, -1], [1, 1], [-1, 1]]);

const skipped = (key) => skip.includes(key) || skipPrefixes.some((prefix) => key.startsWith(prefix));

function lowPoints(geometry) {
  const position = geometry.getAttribute("position");
  const all = Array.from({ length: position.count }, (_, index) => [position.getX(index), position.getY(index), position.getZ(index)]);
  const bottom = Math.min(...all.map((point) => point[1]));
  const top = Math.max(...all.map((point) => point[1]));
  return { bottom, height: top - bottom, low: all.filter((point) => point[1] < bottom + touch).map(([x, , z]) => [x, z]) };
}

function principalAngle(points, [cx, cz]) {
  const sums = points.reduce(([xx, zz, xz], [x, z]) => [xx + (x - cx) ** 2, zz + (z - cz) ** 2, xz + (x - cx) * (z - cz)], [0, 0, 0]);
  return 0.5 * Math.atan2(2 * sums[2], sums[0] - sums[1]);
}

function footprintOf(points) {
  const centre = [0, 1].map((axis) => points.reduce((sum, point) => sum + point[axis], 0) / points.length);
  const angle = principalAngle(points, centre);
  const [ax, az] = [Math.cos(angle), Math.sin(angle)];
  const local = points.map(([x, z]) => [(x - centre[0]) * ax + (z - centre[1]) * az, -(x - centre[0]) * az + (z - centre[1]) * ax]);
  const span = (axis) => [Math.min(...local.map((point) => point[axis])), Math.max(...local.map((point) => point[axis]))];
  const [[u0, u1], [v0, v1]] = [span(0), span(1)];
  const mid = [(u0 + u1) / 2, (v0 + v1) / 2];
  return { centre: [centre[0] + mid[0] * ax - mid[1] * az, centre[1] + mid[0] * az + mid[1] * ax], axis: [ax, az], half: [(u1 - u0) / 2, (v1 - v0) / 2] };
}

function shadeOf(item) {
  if (skipped(item.material)) return null;
  const { bottom, height, low } = lowPoints(item.geometry);
  if (bottom > touch || height < minHeight || low.length < 2) return null;
  const print = footprintOf(low);
  if (Math.max(...print.half) * 2 > maxSpan) return null;
  return { ...print, reach: Math.min(margin.max, Math.max(margin.min, height * margin.perHeight)) };
}

function quadOf({ centre, axis, half, reach }) {
  const outer = [half[0] + reach, half[1] + reach];
  const corners = CORNERS.map(([su, sv]) => {
    const [u, v] = [su * outer[0], sv * outer[1]];
    return { at: [centre[0] + u * axis[0] - v * axis[1], lift, centre[1] + u * axis[1] + v * axis[0]], local: [u, v] };
  });
  return { corners, core: [half[0], half[1], reach] };
}

function geometryOf(quads) {
  const vertices = quads.flatMap(({ corners, core }) => [0, 1, 2, 0, 2, 3].map((index) => ({ ...corners[index], core })));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices.flatMap((vertex) => vertex.at), 3));
  geometry.setAttribute("shadeLocal", new THREE.Float32BufferAttribute(vertices.flatMap((vertex) => vertex.local), 2));
  geometry.setAttribute("shadeCore", new THREE.Float32BufferAttribute(vertices.flatMap((vertex) => vertex.core), 3));
  return geometry;
}

const VERTEX_HEAD = "attribute vec2 shadeLocal;\nattribute vec3 shadeCore;\nvarying vec2 vShadeLocal;\nvarying vec3 vShadeCore;\nvarying float vShadeFar;";
const VERTEX_BODY = "vShadeLocal = shadeLocal;\nvShadeCore = shadeCore;\nvShadeFar = length(mvPosition.xyz);";
const FRAGMENT_HEAD = "varying vec2 vShadeLocal;\nvarying vec3 vShadeCore;\nvarying float vShadeFar;";
const FRAGMENT_BODY = `
{
  float shadeOut = length(max(abs(vShadeLocal) - vShadeCore.xy, 0.0)) / max(vShadeCore.z, 0.001);
  float shadeFall = 1.0 - smoothstep(0.0, 1.0, shadeOut);
  diffuseColor.a = ${glsl(strength)} * shadeFall * shadeFall * (1.0 - smoothstep(${glsl(fade[0])}, ${glsl(fade[1])}, vShadeFar));
}`;

function shadeMaterial() {
  const material = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <project_vertex>", VERTEX_BODY);
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <color_fragment>", FRAGMENT_BODY);
  };
  material.customProgramCacheKey = () => "venue-contact-shade";
  return material;
}

export function contactShade(pieces) {
  const quads = pieces.map(shadeOf).filter(Boolean).map(quadOf);
  if (quads.length === 0) return new THREE.Group();
  const mesh = new THREE.Mesh(geometryOf(quads), shadeMaterial());
  mesh.renderOrder = order;
  return mesh;
}
