import * as THREE from "three";
import { PLANT_SWAP } from "./treeConfig.js";

const MS = 1000;
const f = (value) => value.toFixed(3);

export const SWAP_UNIFORMS = Object.freeze({ uSwapFrom: { value: new THREE.Vector2() }, uSwapTo: { value: new THREE.Vector2() }, uSwapTurn: { value: 1 } });

export const SWAP_HEAD = `
uniform vec2 uSwapFrom;
uniform vec2 uSwapTo;
uniform float uSwapTurn;
float swapFar(vec2 root, float cut) {
  return mix(step(cut, distance(root, uSwapFrom)), step(cut, distance(root, uSwapTo)), uSwapTurn);
}`;

export const swapAt = (range) => range - PLANT_SWAP.slack / 2;
export const swapFade = (name, root, range) => `${name} = swapFar(${root}, ${f(swapAt(range))});`;

let startedAt = null;

function begin(from, eye, turn) {
  SWAP_UNIFORMS.uSwapFrom.value.copy(from);
  SWAP_UNIFORMS.uSwapTo.value.copy(eye);
  SWAP_UNIFORMS.uSwapTurn.value = turn;
  startedAt = performance.now();
}

export function stepPlantSwap({ x, z }) {
  const eye = new THREE.Vector2(x, z);
  const { uSwapTo, uSwapTurn } = SWAP_UNIFORMS;
  const moved = uSwapTo.value.distanceTo(eye);
  if (startedAt === null || moved > PLANT_SWAP.jump) {
    begin(eye, eye, 1);
    return;
  }
  uSwapTurn.value = Math.min(1, (performance.now() - startedAt) / (PLANT_SWAP.seconds * MS));
  if (moved > PLANT_SWAP.lag || (moved > PLANT_SWAP.step && uSwapTurn.value === 1)) begin(uSwapTo.value.clone(), eye, 0);
}
