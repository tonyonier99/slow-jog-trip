import * as THREE from "three";
import { injectAfter } from "../../shaderInject.js";
import { FACADE_NIGHT } from "../facadeNight.js";
import { hash } from "../planMath.js";
import { PANES } from "./partConfig.js";
import { createQuadField, quadBlock } from "./quadField.js";

const f = (value) => value.toFixed(3);
const COUNT = PANES.cells.length;

const cornerOf = ({ at: [x, y, z], yaw, wide, high }, [across, up]) => [x + Math.cos(yaw) * (across - 0.5) * wide, y + up * high, z - Math.sin(yaw) * (across - 0.5) * wide];

function normalOf({ yaw, seed }) {
  const [turn, lean] = [31, 32].map((salt) => (hash(seed, salt) - 0.5) * 2 * PANES.tilt);
  return [Math.sin(yaw + turn), lean, Math.cos(yaw + turn), 0];
}

function uvOf({ cell, wide, high, seed, top = false }, [across, up]) {
  const index = PANES.cells.indexOf(cell);
  if (index < 0) throw new Error(`沒有這種窗內景：${cell}`);
  const [share, tall] = [Math.min(1, wide / PANES.size[0]), Math.min(1, high / PANES.size[1])];
  const from = hash(seed, 33) * (1 - share);
  const u = from + share * (hash(seed, 34) < 0.5 ? 1 - across : across);
  const v = top ? 1 - tall + tall * up : tall * up;
  return [(index + PANES.bleed * COUNT + u * (1 - PANES.bleed * COUNT * 2)) / COUNT, PANES.bleed + v * (1 - PANES.bleed * 2)];
}

function toneOf({ seed, tint = 0xffffff, awake }) {
  const [low, high] = PANES.dim;
  return [...new THREE.Color(tint).multiplyScalar(low + (high - low) * hash(seed, 35)).toArray(), awake ? 1 : 0];
}

const MAKE = Object.freeze({ position: cornerOf, normal: normalOf, uv: uvOf, color: toneOf });

export const paneBlock = (panes) => quadBlock(panes, MAKE);

export function createPanes(texture) {
  const material = new THREE.MeshStandardMaterial({ map: texture, vertexColors: true, roughness: PANES.roughness, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = FACADE_NIGHT;
    const head = injectAfter(shader.fragmentShader, "#include <common>", "uniform float uNight;");
    shader.fragmentShader = injectAfter(head, "#include <emissivemap_fragment>", `totalEmissiveRadiance += diffuseColor.rgb * vec3(${PANES.warm.map(f).join(", ")}) * vColor.a * uNight * ${f(PANES.glow)};`);
  };
  material.customProgramCacheKey = () => "house-panes";
  return createQuadField(material, "house-panes");
}
