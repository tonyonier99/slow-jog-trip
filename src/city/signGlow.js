import * as THREE from "three";
import { injectAfter } from "../shaderInject.js";
import { FACADE_NIGHT } from "./facadeNight.js";

// 規則見 docs/技術規範.md 第 9 節第 58 條（逢甲直立招牌夜晚亮燈）。
export function createSignGlowMaterial({ glow, roughness, warm = null }) {
  const source = warm === null ? "diffuseColor.rgb" : `vec3(${new THREE.Color(warm).toArray().map((value) => value.toFixed(3)).join(", ")})`;
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness: 0, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = FACADE_NIGHT;
    shader.fragmentShader = injectAfter(
      injectAfter(shader.fragmentShader, "#include <common>", "uniform float uNight;"),
      "#include <emissivemap_fragment>",
      `totalEmissiveRadiance += ${source} * uNight * ${glow.toFixed(3)};`,
    );
  };
  material.customProgramCacheKey = () => (warm === null ? "sign-glow" : "shop-glow");
  return material;
}
