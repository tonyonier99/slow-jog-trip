// 規則見 docs/技術規範.md 第 9 節第 66 條。
import * as THREE from "three";
import { VEHICLES } from "./vehicleConfig.js";

const { plate } = VEHICLES;

const VERTEX_HEAD = `varying vec3 vTint;\n`;
const VERTEX_COLOR = `vColor = color;
vTint = vec3(1.0);
#ifdef USE_INSTANCING_COLOR
vTint = instanceColor.xyz;
#endif`;
const VERTEX_PLATE = `#include <uv_vertex>
#ifdef USE_INSTANCING
if (uv.y > ${plate.from.toFixed(4)} && uv.y < ${plate.to.toFixed(4)}) {
  vec2 plateShift = vec2(float(gl_InstanceID % ${plate.variants}) * ${plate.step.toFixed(4)}, 0.0);
  vMapUv += plateShift;
  vRoughnessMapUv += plateShift;
  vMetalnessMapUv += plateShift;
}
#endif`;
const FRAGMENT_COLOR = `float paintMask = texture2D(roughnessMap, vRoughnessMapUv).r;
diffuseColor.rgb *= vColor * mix(vec3(1.0), vTint, paintMask);`;

export function vehicleMaterial({ map, roughnessMap }) {
  const material = new THREE.MeshStandardMaterial({ map, roughnessMap, metalnessMap: roughnessMap, roughness: 1, metalness: 1, vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = VERTEX_HEAD + shader.vertexShader.replace("#include <color_vertex>", VERTEX_COLOR).replace("#include <uv_vertex>", VERTEX_PLATE);
    shader.fragmentShader = VERTEX_HEAD + shader.fragmentShader.replace("#include <color_fragment>", FRAGMENT_COLOR);
  };
  material.customProgramCacheKey = () => "vehicleAtlas";
  return material;
}

export function vehicleShadowMaterial({ map }) {
  return new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: map, transparent: true, opacity: VEHICLES.shadow.opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}
