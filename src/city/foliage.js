import * as THREE from "three";
import { FOLIAGE, TREE_LOOK } from "./cityConfig.js";
import { injectAfter, injectInstead } from "../shaderInject.js";
import { loadTexture } from "./textureLoad.js";

const glsl = (value) => value.toFixed(3);
const { sprigs: SPRIGS } = FOLIAGE;

const LEAVES = `#include <color_fragment>
  vec3 leafAxis = abs(normalize(vLeafUp));
  vec2 leafFlat = leafAxis.x > leafAxis.y && leafAxis.x > leafAxis.z ? vLeaf.zy : (leafAxis.y > leafAxis.z ? vLeaf.xz : vLeaf.xy);
  vec4 leafSprig = texture2D(uLeafSprigs, leafFlat / ${glsl(SPRIGS.meters)} + floor(vLeaf.yx * ${glsl(SPRIGS.shuffle)}) * 0.37);
  float leafClump = texture2D(uLeafSprigs, vLeaf.xz / ${glsl(SPRIGS.clumpMeters)}).a;
  float leafNear = 1.0 - smoothstep(${glsl(FOLIAGE.gapsFadeNear)}, ${glsl(FOLIAGE.gapsFadeFar)}, length(vViewPosition));
  if (leafSprig.a < ${glsl(SPRIGS.cut)} * leafNear) discard;
  float leafDetail = clamp(dot(leafSprig.rgb, vec3(0.2126, 0.7152, 0.0722)) / ${glsl(TREE_LOOK.cards.meanLight)}, ${glsl(SPRIGS.detail[0])}, ${glsl(SPRIGS.detail[1])});
  diffuseColor.rgb *= mix(1.0, leafDetail, leafNear) * mix(${glsl(1 - FOLIAGE.shade)}, ${glsl(1 + FOLIAGE.shade)}, leafClump);
  diffuseColor.rgb *= mix(${glsl(FOLIAGE.underside)}, 1.0, smoothstep(-1.0, 0.6, normalize(vLeafUp).y));
  diffuseColor.rgb *= gl_FrontFacing ? 1.0 : ${glsl(SPRIGS.hollow)};`;

const LEAF_VARYINGS = "varying vec3 vLeaf;\nvarying vec3 vLeafUp;";
const FRAGMENT_HEAD = `${LEAF_VARYINGS}\nuniform sampler2D uLeafSprigs;`;

let sprigs = null;

export function sprigTexture() {
  if (sprigs) return sprigs;
  const loaded = loadTexture(TREE_LOOK.cards.texture, "灌木葉");
  loaded.texture.colorSpace = THREE.SRGBColorSpace;
  loaded.texture.wrapS = THREE.RepeatWrapping;
  loaded.texture.wrapT = THREE.RepeatWrapping;
  sprigs = loaded.texture;
  return sprigs;
}

export function createFoliageMaterial() {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.92, side: THREE.DoubleSide });
  const leafSprigs = { value: sprigTexture() };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLeafSprigs = leafSprigs;
    const vertex = injectAfter(shader.vertexShader, "#include <common>", LEAF_VARYINGS);
    shader.vertexShader = injectAfter(vertex, "#include <begin_vertex>", "vLeaf = position;\nvLeafUp = normal;");
    shader.fragmentShader = injectInstead(injectAfter(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <color_fragment>", LEAVES);
  };
  material.customProgramCacheKey = () => "city-foliage-sprigs";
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
