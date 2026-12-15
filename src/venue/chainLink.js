import * as THREE from "three";
import { injectAfter } from "../shaderInject.js";
import { glsl, glslVec3 } from "./groundFrame.js";
import { NOISE_TEXTURE_GLSL, noiseUniform } from "./noiseTexture.js";
import { CHAIN_LINK } from "./groundLookConfig.js";

function rustOf({ meters, from, to, tint, blotch, blotchFrom }) {
  return `
  float linkRust = smoothstep(${glsl(from)}, ${glsl(to)}, texNoise(vUv / ${glsl(meters)} + 13.0)) * smoothstep(${glsl(blotchFrom)}, 1.0, texNoise(vUv / ${glsl(blotch)} + 3.0) + 0.3);
  diffuseColor.rgb *= mix(vec3(1.0), ${glslVec3(tint)}, linkRust);`;
}

function shadeOf({ pitch, wire, far, opacity, diagonal = true, bars = false, knot = null, rust = null }) {
  const grid = diagonal ? "vec2(vUv.x + vUv.y, vUv.x - vUv.y)" : "vUv";
  return `
{
  vec2 linkGrid = ${grid} / ${glsl(pitch)};
  vec2 linkSpread = fwidth(linkGrid);
  vec2 linkAway = abs(fract(linkGrid + 0.5) - 0.5);
  vec2 linkSharp = 1.0 - smoothstep(vec2(${glsl(wire / 2)}) - linkSpread, vec2(${glsl(wire / 2)}) + linkSpread, linkAway);
  vec2 linkCover = mix(linkSharp, vec2(${glsl(wire)}), smoothstep(${glsl(far[0])}, ${glsl(far[1])}, linkSpread));
  ${bars ? "linkCover.y = 0.0;" : ""}
  ${knot ? knotOf(wire, far, knot) : ""}
  ${rust ? rustOf(rust) : ""}
  diffuseColor.a *= (1.0 - (1.0 - linkCover.x) * (1.0 - linkCover.y)) * ${glsl(opacity)};
}`;
}

function knotOf(wire, far, { size, shade }) {
  return `
  float linkNear = 1.0 - smoothstep(${glsl(far[0])}, ${glsl(far[1])}, max(linkSpread.x, linkSpread.y));
  float linkKnot = (1.0 - smoothstep(${glsl(wire * size)} - linkSpread.x, ${glsl(wire * size)} + linkSpread.x, length(linkAway))) * linkNear;
  linkCover = max(linkCover, vec2(linkKnot));
  diffuseColor.rgb *= mix(1.0, ${glsl(shade)}, linkKnot);`;
}

export function chainLinkMaterial(color, spec = CHAIN_LINK, name = "venue-chain-link") {
  const material = new THREE.MeshStandardMaterial({ color, roughness: spec.roughness, metalness: spec.metalness, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  material.defines = { USE_UV: "" };
  const shade = shadeOf(spec);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNoiseTexture = noiseUniform;
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", NOISE_TEXTURE_GLSL), "#include <color_fragment>", shade);
  };
  material.customProgramCacheKey = () => name;
  return material;
}

export function metricPlane(length, height) {
  const geometry = new THREE.PlaneGeometry(length, height);
  const uv = geometry.getAttribute("uv");
  const metric = Array.from({ length: uv.count }, (_, index) => [uv.getX(index) * length, uv.getY(index) * height]).flat();
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(metric, 2));
  return geometry;
}
