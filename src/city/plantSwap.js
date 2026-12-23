// 規則見 docs/技術規範.md 第 9 節第 218 條「換級照時間淡」：近的樹換成遠的樹，只在跨過距離的那一下淡，站著不動不會有網點。
import * as THREE from "three";
import { PLANT_SWAP } from "./treeConfig.js";

const MS = 1000;
const f = (value) => value.toFixed(3);

// 三個值所有樹的材質共用：上一步與這一步的鏡頭位置（x、z），以及從上一步淡到這一步的比例。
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

// 每一格呼叫一次：鏡頭走超過 step 就從上一個位置淡到新的位置；瞬間移動直接換，不淡。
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
