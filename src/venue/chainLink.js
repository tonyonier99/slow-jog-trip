import * as THREE from "three";
import { injectAfter } from "../shaderInject.js";
import { glsl } from "./groundFrame.js";
import { CHAIN_LINK } from "./groundLookConfig.js";

const { pitch, wire, far, opacity } = CHAIN_LINK;

const SHADE = `
{
  vec2 linkGrid = vec2(vUv.x + vUv.y, vUv.x - vUv.y) / ${glsl(pitch)};
  vec2 linkSpread = fwidth(linkGrid);
  vec2 linkAway = abs(fract(linkGrid + 0.5) - 0.5);
  vec2 linkSharp = 1.0 - smoothstep(vec2(${glsl(wire / 2)}) - linkSpread, vec2(${glsl(wire / 2)}) + linkSpread, linkAway);
  vec2 linkCover = mix(linkSharp, vec2(${glsl(wire)}), smoothstep(${glsl(far[0])}, ${glsl(far[1])}, linkSpread));
  diffuseColor.a *= (1.0 - (1.0 - linkCover.x) * (1.0 - linkCover.y)) * ${glsl(opacity)};
}`;

export function chainLinkMaterial(color) {
  const material = new THREE.MeshStandardMaterial({ color, roughness: CHAIN_LINK.roughness, metalness: CHAIN_LINK.metalness, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  material.defines = { USE_UV: "" };
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <color_fragment>", SHADE);
  };
  material.customProgramCacheKey = () => "venue-chain-link";
  return material;
}

export function metricPlane(length, height) {
  const geometry = new THREE.PlaneGeometry(length, height);
  const uv = geometry.getAttribute("uv");
  const metric = Array.from({ length: uv.count }, (_, index) => [uv.getX(index) * length, uv.getY(index) * height]).flat();
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(metric, 2));
  return geometry;
}
