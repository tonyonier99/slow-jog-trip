import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// 規則見 docs/技術規範.md 第 9 節第 41、86、91 條。
function painted(palette, { material, geometry }) {
  const hex = palette[material];
  if (hex === undefined) throw new Error(`花蓮高中的零件用了沒有定義的顏色「${material}」`);
  const color = new THREE.Color(hex);
  const count = geometry.getAttribute("position").count;
  const colors = new Float32Array(count * 3).map((_, index) => [color.r, color.g, color.b][index % 3]);
  const copy = geometry.clone();
  copy.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return copy;
}

export function paintMesh(pieces, textures, { palette, texture, meters, roughness, gain = 1, shadow = true, normal = null }) {
  const geometry = mergeGeometries(pieces.map((item) => painted(palette, item)));
  const uv = geometry.getAttribute("uv");
  for (let index = 0; index < uv.count; index += 1) uv.setXY(index, uv.getX(index) / meters, uv.getY(index) / meters);
  const material = new THREE.MeshStandardMaterial({ ...(texture ? textures.set(texture) : {}), color: new THREE.Color(1, 1, 1).multiplyScalar(gain), vertexColors: true, roughness });
  if (normal !== null) material.normalScale.setScalar(normal);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  return mesh;
}
