import * as THREE from "three";
import { SCOREBOARD } from "./standDetailConfig.js";

export const DIGITS = "digits:";
export const digitsKey = (text) => `${DIGITS}${text}`;

function digitsMap(text) {
  const { pixels, font, ink, ground } = SCOREBOARD.digits;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = pixels;
  const context = canvas.getContext("2d");
  context.fillStyle = ground;
  context.fillRect(0, 0, pixels[0], pixels[1]);
  context.fillStyle = ink;
  context.font = font;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, pixels[0] / 2, pixels[1] / 2);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function digitsMaterial(key) {
  const map = digitsMap(key.slice(DIGITS.length));
  return new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: SCOREBOARD.digits.glow, roughness: SCOREBOARD.digits.roughness });
}
