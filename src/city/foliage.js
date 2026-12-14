import * as THREE from "three";
import { FOLIAGE } from "./cityConfig.js";
import { injectAfter, injectInstead } from "../shaderInject.js";

const glsl = (value) => value.toFixed(3);

const LEAVES = `#include <color_fragment>
  vec3 leafCell = floor(vLeaf * ${glsl(FOLIAGE.leavesPerMeter)});
  float leafRoll = fract(sin(dot(leafCell, vec3(12.99, 78.23, 37.72))) * 43758.55);
  float leafClump = fract(sin(dot(floor(vLeaf * ${glsl(FOLIAGE.clumpsPerMeter)}), vec3(41.3, 17.1, 63.7))) * 24634.63);
  float leafNear = 1.0 - smoothstep(${glsl(FOLIAGE.gapsFadeNear)}, ${glsl(FOLIAGE.gapsFadeFar)}, length(vViewPosition));
  if (leafRoll < ${glsl(FOLIAGE.gapShare)} * leafNear * (0.6 + leafClump)) discard;
  diffuseColor.rgb *= mix(${glsl(1 - FOLIAGE.shade)}, ${glsl(1 + FOLIAGE.shade)}, leafRoll) * mix(0.8, 1.1, leafClump);
  diffuseColor.rgb *= mix(${glsl(FOLIAGE.underside)}, 1.0, smoothstep(-1.0, 0.6, normalize(vLeafUp).y));`;

const LEAF_VARYINGS = "varying vec3 vLeaf;\nvarying vec3 vLeafUp;";

export function createFoliageMaterial() {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.92, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    const vertex = injectAfter(shader.vertexShader, "#include <common>", LEAF_VARYINGS);
    shader.vertexShader = injectAfter(vertex, "#include <begin_vertex>", "vLeaf = position;\nvLeafUp = normal;");
    shader.fragmentShader = injectInstead(injectAfter(shader.fragmentShader, "#include <common>", LEAF_VARYINGS), "#include <color_fragment>", LEAVES);
  };
  material.customProgramCacheKey = () => "city-foliage";
  return material;
}

export function leafBlob(radius, squash = 1) {
  const geometry = new THREE.IcosahedronGeometry(radius, FOLIAGE.blobDetail);
  const position = geometry.getAttribute("position");
  const normals = new Float32Array(position.count * 3);
  const point = new THREE.Vector3();
  for (let index = 0; index < position.count; index += 1) {
    point.fromBufferAttribute(position, index);
    const bump = 1 + FOLIAGE.bumpiness * Math.sin(point.x * 5.1 + point.y * 3.7) * Math.cos(point.z * 4.3 + point.y * 2.9);
    position.setXYZ(index, point.x * bump, point.y * bump * squash, point.z * bump);
    point.normalize().toArray(normals, index * 3);
  }
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  return geometry;
}
