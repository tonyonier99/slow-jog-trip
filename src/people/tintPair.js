import * as THREE from "three";
import { injectAfter, injectInstead } from "../shaderInject.js";
import { DOLL } from "./dollConfig.js";

const LOW = "vWearLow";
const BUMPS = "#include <normal_fragment_maps>";
export const pairSample = (one, other, uv) => `mix( texture2D( ${one}, ${uv} ), texture2D( ${other}, ${uv} ), step( 0.5, ${LOW} ) )`;

function withBoth(chunk, one, other, uv) {
  const [first, ...rest] = THREE.ShaderChunk[chunk].split(`texture2D( ${one}, ${uv} )`);
  if (rest.length === 0) throw new Error(`著色程式 ${chunk} 找不到 ${one}（three.js 版本可能改了名稱）`);
  return [first, ...rest].join(pairSample(one, other, uv));
}
export const pairedMap = () => withBoth("map_fragment", "map", "lowMap", "vMapUv");

export const pairUniforms = (low, mask) => ({ lowMap: { value: low.map }, lowBumps: { value: low.normalMap }, lowMask: { value: mask } });

export function readBoth(shader) {
  const vertex = injectAfter(shader.vertexShader, "#include <common>", `attribute float ${DOLL.lowMark};\nvarying float ${LOW};`);
  shader.vertexShader = injectAfter(vertex, "#include <begin_vertex>", `${LOW} = ${DOLL.lowMark};`);
  const head = `uniform sampler2D lowMap;\nuniform sampler2D lowBumps;\nuniform sampler2D lowMask;\nvarying float ${LOW};\n`;
  shader.fragmentShader = head + injectInstead(shader.fragmentShader, BUMPS, withBoth("normal_fragment_maps", "normalMap", "lowBumps", "vNormalMapUv"));
}
