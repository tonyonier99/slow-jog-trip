import * as THREE from "three";
import { GROUND_WEAR } from "../city/groundWearConfig.js";
import { PAINT_KINDS, STREET_PAINT, STREET_PAINT_LOOK } from "./streetPaintConfig.js";

const PAINT_GLSL = `
varying vec2 vPaintUv;
varying vec4 vPaintSpec;
float paintHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float paintNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(paintHash(i), paintHash(i + vec2(1.0, 0.0)), u.x), mix(paintHash(i + vec2(0.0, 1.0)), paintHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float paintBorder(vec2 uv, vec2 size, float width) {
  vec2 inside = min(uv, size - uv);
  return step(min(inside.x, inside.y), width);
}
float paintMask(vec2 uv, vec4 spec) {
  float kind = spec.x;
  vec2 size = spec.yz;
  if (kind < 0.5) {
    float u = uv.x - uv.y;
    float w = uv.x + uv.y;
    float line = spec.w > 0.0 ? spec.w : uLine;
    float diag = step(abs(fract(u / uBoxEvery + 0.5) - 0.5) * uBoxEvery, line * 0.7) + step(abs(fract(w / uBoxEvery + 0.5) - 0.5) * uBoxEvery, line * 0.7);
    return max(paintBorder(uv, size, line), min(diag, 1.0));
  }
  if (kind < 1.5) return step(fract(uv.x / (uZebra.x + uZebra.y)), uZebra.x / (uZebra.x + uZebra.y));
  if (kind < 2.5) {
    float cross = step(abs(fract(uv.x / spec.w + 0.5) - 0.5) * spec.w, uThin * 0.5);
    return max(paintBorder(uv, size, uThin), cross);
  }
  if (kind > 3.5) {
    float slanted = uv.x - uv.y * uSlant;
    float rung = step(abs(fract(slanted / spec.w + 0.5) - 0.5) * spec.w, uThin * 0.5);
    return max(step(min(uv.y, size.y - uv.y), uThin), rung);
  }
  return spec.w > 0.0 ? step(fract(uv.x / spec.w), uDash) : 1.0;
}
`;

function stripCorners({ from, to, width }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [nx, nz] = [-(to[1] - from[1]) / length, (to[0] - from[0]) / length];
  const half = width / 2;
  return { length, corners: [[from[0] - nx * half, from[1] - nz * half, 0, 0], [to[0] - nx * half, to[1] - nz * half, length, 0], [to[0] + nx * half, to[1] + nz * half, length, width], [from[0] + nx * half, from[1] + nz * half, 0, width]] };
}

const AS_DRAWN = Object.freeze([0, 1, 2, 0, 2, 3]);
const UPWARD = Object.freeze([0, 2, 1, 0, 3, 2]);

function paintGeometry(marks, order) {
  const [positions, uvs, specs, colors, normals] = [[], [], [], [], []];
  const { lift, yellow, white } = STREET_PAINT_LOOK;
  marks.forEach((item) => {
    const { length, corners } = stripCorners(item);
    const color = new THREE.Color(item.tone ? STREET_PAINT_LOOK[item.tone] : item.kind === "box" ? yellow : white);
    order.forEach((index) => {
      const [x, z, u, v] = corners[index];
      positions.push(x, lift, z);
      uvs.push(u, v);
      specs.push(PAINT_KINDS[item.kind], length, item.width, item.pitch);
      colors.push(color.r, color.g, color.b);
      normals.push(0, 1, 0);
    });
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("paintUv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("paintSpec", new THREE.Float32BufferAttribute(specs, 4));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return geometry;
}

function paintMaterial() {
  const { line, thin, boxEvery, zebra, dash, slant, wear, roughness, opacity } = STREET_PAINT_LOOK;
  const material = new THREE.MeshStandardMaterial({ color: new THREE.Color().setScalar(GROUND_WEAR.paint.tone), vertexColors: true, roughness, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const uniforms = { uLine: { value: line }, uThin: { value: thin }, uBoxEvery: { value: boxEvery }, uZebra: { value: new THREE.Vector2(...zebra) }, uDash: { value: dash }, uSlant: { value: slant }, uWear: { value: new THREE.Vector4(wear.scale, wear.from, wear.to, wear.keep) } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const declare = "uniform float uLine;\nuniform float uThin;\nuniform float uBoxEvery;\nuniform vec2 uZebra;\nuniform float uDash;\nuniform float uSlant;\nuniform vec4 uWear;\n";
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 paintUv;\nattribute vec4 paintSpec;\nvarying vec2 vPaintUv;\nvarying vec4 vPaintSpec;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPaintUv = paintUv;\nvPaintSpec = paintSpec;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${declare}${PAINT_GLSL}`)
      .replace("#include <alphatest_fragment>", "float paintWear = mix(uWear.w, 1.0, smoothstep(uWear.y, uWear.z, paintNoise(vPaintUv * uWear.x)));\ndiffuseColor.a *= paintMask(vPaintUv, vPaintSpec) * paintWear;\nif (diffuseColor.a < 0.02) discard;\n#include <alphatest_fragment>");
  };
  material.customProgramCacheKey = () => "street-paint";
  return material;
}

export function buildStreetPaint(venueId, extra = []) {
  const marks = [...(STREET_PAINT[venueId] ?? []), ...extra].filter((mark) => mark.kind in PAINT_KINDS);
  if (marks.length === 0) return null;
  const mesh = new THREE.Mesh(paintGeometry(marks, STREET_PAINT_LOOK.upward.includes(venueId) ? UPWARD : AS_DRAWN), paintMaterial());
  mesh.receiveShadow = true;
  mesh.renderOrder = 2;
  return mesh;
}
