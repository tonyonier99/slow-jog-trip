// 規則見 docs/技術規範.md 第 9 節第 66、68 條。
import * as THREE from "three";
import { VEHICLES } from "./vehicleConfig.js";

const { plate, paint } = VEHICLES;
const f = (value) => value.toFixed(4);

const VERTEX_HEAD = `varying vec3 vTint;
varying float vPlate;
attribute float accessory;
attribute float instanceLayer;
`;
const FRAGMENT_HEAD = `varying vec3 vTint;
varying float vPlate;
`;
const HIDE_ACCESSORY = `#include <begin_vertex>
#ifdef USE_INSTANCING
float accessoryBit = floor(accessory + 0.5);
if (accessoryBit > 0.5) transformed *= mod(floor((floor(instanceLayer + 0.5) + 0.5) / exp2(accessoryBit - 1.0)), 2.0);
#endif`;
const VERTEX_COLOR = `vColor = color;
vTint = vec3(1.0);
#ifdef USE_INSTANCING_COLOR
vTint = instanceColor.xyz;
#endif`;
const VERTEX_PLATE = `#include <uv_vertex>
vPlate = 0.0;
#ifdef USE_INSTANCING
if (uv.y > ${f(plate.from)} && uv.y < ${f(plate.to)}) {
  float plateVariant = floor(fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453) * ${f(plate.variants)});
  vec2 plateShift = vec2(mod(plateVariant, ${f(plate.columns)}) * ${f(plate.across)}, -floor(plateVariant / ${f(plate.columns)}) * ${f(plate.down)});
  vMapUv += plateShift;
  vRoughnessMapUv += plateShift;
  vMetalnessMapUv += plateShift;
  vPlate = 1.0;
}
#endif`;
const FRAGMENT_MAP = `#ifdef USE_MAP
diffuseColor *= vPlate > 0.5 ? texture2D(map, vMapUv, ${f(plate.sharpen)}) : texture2D(map, vMapUv);
#endif`;
const FRAGMENT_COLOR = `float paintMask = texture2D(roughnessMap, vRoughnessMapUv).r;
vec3 paintTint = vTint * mix(1.0, ${f(paint.keep)}, smoothstep(${f(paint.from)}, ${f(paint.to)}, dot(vTint, vec3(0.2126, 0.7152, 0.0722))));
diffuseColor.rgb *= vColor * mix(vec3(1.0), paintTint, paintMask);`;

export function vehicleMaterial({ map, roughnessMap }) {
  const material = new THREE.MeshStandardMaterial({ map, roughnessMap, metalnessMap: roughnessMap, roughness: 1, metalness: 1, vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = VERTEX_HEAD + shader.vertexShader.replace("#include <begin_vertex>", HIDE_ACCESSORY).replace("#include <color_vertex>", VERTEX_COLOR).replace("#include <uv_vertex>", VERTEX_PLATE);
    shader.fragmentShader = FRAGMENT_HEAD + shader.fragmentShader.replace("#include <map_fragment>", FRAGMENT_MAP).replace("#include <color_fragment>", FRAGMENT_COLOR);
  };
  material.customProgramCacheKey = () => "vehicleAtlas";
  return material;
}

export function vehicleShadowMaterial({ map }) {
  return new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: map, transparent: true, opacity: VEHICLES.shadow.opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}
