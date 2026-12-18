// 規則見 docs/技術規範.md 第 9 節第 73 條：林下蕨類與大葉植物的交叉葉片卡（圖集由 tools/bake_understory.py、compose_understory.py 算出）。
import * as THREE from "three";
import { injectAfter } from "../shaderInject.js";
import { placeInstances } from "./instances.js";
import { loadTexture } from "./textureLoad.js";
import { PLANT_LOD, PLANT_LOOK } from "./treeConfig.js";
import { smallerPath } from "../quality.js";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);
const glsl = (value) => value.toFixed(3);

function cardGeometry({ cards, rootShade }) {
  const rows = Array.from({ length: cards }, (_, card) => {
    const turn = (card / cards) * Math.PI;
    const [dx, dz] = [Math.cos(turn) / 2, Math.sin(turn) / 2];
    const corners = [[-dx, 0, -dz, 0, 0, rootShade], [dx, 0, dz, 1, 0, rootShade], [dx, 1, dz, 1, 1, 1], [-dx, 1, -dz, 0, 1, 1]];
    return QUAD.map((index) => corners[index]);
  }).flat();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(rows.flatMap(([x, y, z]) => [x, y, z]), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(rows.flatMap(([, , , u, v]) => [u, v]), 2));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(rows.flatMap(() => [0, 1, 0]), 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(rows.flatMap(([, , , , , shade]) => [shade, shade, shade]), 3));
  return geometry;
}

function cellShader({ grid: [columns, rows] }) {
  return `#include <uv_vertex>
  float understoryCell = floor(instanceLayer + 0.5);
  vec2 understorySpot = vec2(mod(understoryCell, ${glsl(columns)}), ${glsl(rows - 1)} - floor(understoryCell / ${glsl(columns)}));
  vMapUv = (uv + understorySpot) / vec2(${glsl(columns)}, ${glsl(rows)});`;
}

function cardMaterial(spec) {
  const { texture } = loadTexture(smallerPath(spec.atlas, "models"), "林下植物");
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = PLANT_LOOK.anisotropy;
  const material = new THREE.MeshStandardMaterial({ map: texture, alphaTest: spec.alphaTest, alphaToCoverage: PLANT_LOD.alphaToCoverage, side: THREE.DoubleSide, roughness: spec.roughness, vertexColors: true });
  material.onBeforeCompile = (shader) => {
    const head = injectAfter(shader.vertexShader, "#include <common>", "attribute float instanceLayer;");
    shader.vertexShader = head.replace("#include <uv_vertex>", cellShader(spec));
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <normal_fragment_begin>", "normal = normalize( vNormal );");
  };
  material.customProgramCacheKey = () => "understory-cards";
  return material;
}

export function buildUnderstory(placements, spec, range) {
  const piece = { geometry: cardGeometry(spec), material: cardMaterial(spec), tinted: true, loaded: true, layered: true };
  return placeInstances([piece], placements, { range });
}
