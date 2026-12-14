import * as THREE from "three";
import { POST } from "./streetConfig.js";

export function createSceneTarget(width, height) {
  const depthTexture = new THREE.DepthTexture(width, height);
  return new THREE.WebGLRenderTarget(width, height, { samples: POST.samples, type: THREE.HalfFloatType, depthTexture });
}
