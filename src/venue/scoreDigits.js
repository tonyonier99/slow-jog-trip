import * as THREE from "three";
import { SCOREBOARD } from "./standDetailConfig.js";
import { injectAfter } from "../shaderInject.js";
import { glsl } from "./groundFrame.js";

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

const { led, pixels } = SCOREBOARD.digits;
const LED_HEAD = `
float ledMask(vec2 uv) {
  vec2 cells = uv * vec2(${glsl(pixels[0] / led.pitch)}, ${glsl(pixels[1] / led.pitch)});
  float away = length(fract(cells) - 0.5);
  float spread = length(fwidth(cells));
  float ledDot = 1.0 - smoothstep(${glsl(led.radius - led.soft)}, ${glsl(led.radius + led.soft)} + spread, away);
  return mix(ledDot, ${glsl(Math.PI * led.radius * led.radius)}, smoothstep(${glsl(led.fade[0])}, ${glsl(led.fade[1])}, spread)) / ${glsl(Math.PI * led.radius * led.radius)};
}`;
const LED_BODY = `
{
  float ledLit = ledMask(vEmissiveMapUv);
  totalEmissiveRadiance *= ledLit;
  diffuseColor.rgb *= mix(${glsl(led.unlit)}, 1.0, ledLit);
}`;

export function digitsMaterial(key) {
  const map = digitsMap(key.slice(DIGITS.length));
  const material = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: SCOREBOARD.digits.glow, roughness: SCOREBOARD.digits.roughness });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", LED_HEAD), "#include <emissivemap_fragment>", LED_BODY);
  };
  material.customProgramCacheKey = () => "venue-score-led";
  return material;
}
