import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { NOISE_TEXTURE } from "./weatherConfig.js";

const CHANNELS = 4;
const BYTE = 255;

function noiseData({ size, salt }) {
  const data = new Uint8Array(size * size * CHANNELS);
  return data.map((_, index) => Math.floor(hash(index, salt) * BYTE));
}

function noiseTexture() {
  const { size } = NOISE_TEXTURE;
  const texture = new THREE.DataTexture(noiseData(NOISE_TEXTURE), size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export const noiseUniform = { value: noiseTexture() };

export const NOISE_TEXTURE_GLSL = `
uniform sampler2D uNoiseTexture;
float texNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = fract(p);
  blend = blend * blend * (3.0 - 2.0 * blend);
  float scale = ${(1 / NOISE_TEXTURE.size).toFixed(8)};
  return textureGrad(uNoiseTexture, (cell + blend + 0.5) * scale, dFdx(p) * scale, dFdy(p) * scale).r;
}`;

