// 規則見 docs/技術規範.md 第 9 節第 201 條（招牌面：每塊有自己的褪色與亮不亮，全部共用一張圖集與一個材質）。
import * as THREE from "three";
import { injectAfter } from "../../shaderInject.js";
import { FACADE_NIGHT } from "../facadeNight.js";
import { SIGN_GLOW } from "./signArtConfig.js";

const ORDER = Object.freeze([0, 1, 2, 0, 2, 3]);
const PLAIN = Object.freeze([1, 1, 1]);
const SURFACE = Object.freeze({ roughness: 0.55, cut: 0.25 });

export const cropped = (cell, [u0, v0, u1, v1]) => Object.freeze({
  ...cell,
  u0: cell.u0 + (cell.u1 - cell.u0) * u0,
  u1: cell.u0 + (cell.u1 - cell.u0) * u1,
  v0: cell.v0 + (cell.v1 - cell.v0) * v0,
  v1: cell.v0 + (cell.v1 - cell.v0) * v1,
});

export function createSignPanels() {
  const [position, uv, color, light] = [[], [], [], []];
  const face = (corners, cell, { tone = PLAIN, lit = 1 } = {}) => {
    const map = [[cell.u0, cell.v0], [cell.u1, cell.v0], [cell.u1, cell.v1], [cell.u0, cell.v1]];
    ORDER.forEach((corner) => {
      position.push(...corners[corner]);
      uv.push(...map[corner]);
      color.push(...tone);
      light.push(lit);
    });
  };
  const mesh = (material) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
    geometry.setAttribute("signLit", new THREE.Float32BufferAttribute(light, 1));
    geometry.computeVertexNormals();
    return Object.assign(new THREE.Mesh(geometry, material), { receiveShadow: true });
  };
  return Object.freeze({ face, mesh, isEmpty: () => position.length === 0 });
}

const pointOf = ({ origin, along, out }) => (s, y, t) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];
const turnedOf = ({ along, out }) => along[0] * out[1] - along[1] * out[0] < 0;

export function facePanel(panels, { frame, s, y, t, cell, lean = 0, roll = 0, ...paint }) {
  const at = pointOf(frame);
  const [left, right] = turnedOf(frame) ? [s[1], s[0]] : s;
  const tip = roll * Math.sign(right - left);
  panels.face([at(left, y[0] - tip, t), at(right, y[0] + tip, t), at(right, y[1] + tip, t + lean), at(left, y[1] - tip, t + lean)], cell, paint);
}

export function sidePanel(panels, { frame, s, y, t, cell, thick = 0, ...paint }) {
  const at = pointOf(frame);
  const [near, far] = turnedOf(frame) ? t : [t[1], t[0]];
  const [ahead, behind] = [s + thick / 2 + 0.012, s - thick / 2 - 0.012];
  panels.face([at(ahead, y[0], near), at(ahead, y[0], far), at(ahead, y[1], far), at(ahead, y[1], near)], cell, paint);
  panels.face([at(behind, y[0], far), at(behind, y[0], near), at(behind, y[1], near), at(behind, y[1], far)], cell, paint);
}

export const writerOf = (panels) => (spec) => (Array.isArray(spec.t) ? sidePanel(panels, spec) : facePanel(panels, spec));

export function createSignMaterial(texture) {
  const material = new THREE.MeshStandardMaterial({ map: texture, vertexColors: true, roughness: SURFACE.roughness, metalness: 0, alphaTest: SURFACE.cut });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = FACADE_NIGHT;
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "attribute float signLit;\nvarying float vSignLit;"), "#include <begin_vertex>", "vSignLit = signLit;");
    const head = injectAfter(shader.fragmentShader, "#include <common>", "uniform float uNight;\nvarying float vSignLit;\nfloat signMask = 0.0;");
    const masked = injectAfter(head, "#include <map_fragment>", "signMask = clamp((diffuseColor.a - 0.5) * 2.0, 0.0, 1.0) * vSignLit;");
    shader.fragmentShader = injectAfter(masked, "#include <emissivemap_fragment>", `totalEmissiveRadiance += diffuseColor.rgb * signMask * uNight * ${SIGN_GLOW.level.toFixed(2)};`);
  };
  material.customProgramCacheKey = () => "street-sign";
  return material;
}
