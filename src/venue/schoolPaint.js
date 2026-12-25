import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { withGrain } from "../city/nearSurface.js";
import { NEAR } from "../city/nearSurfaceConfig.js";
import { withRoomPane } from "../city/roomGlass.js";

function tone(palette, name) {
  if (palette[name] === undefined) throw new Error(`花蓮高中的零件用了沒有定義的顏色「${name}」`);
  return new THREE.Color(palette[name]).toArray();
}

function painted(palette, { material, geometry }) {
  const [top, low = top] = material.split(">").map((name) => tone(palette, name));
  const shade = geometry.getAttribute("shade");
  const copy = geometry.clone();
  if (shade) copy.deleteAttribute("shade");
  const wash = geometry.getAttribute("wash");
  if (wash) copy.deleteAttribute("wash");
  copy.computeBoundingBox();
  const { min, max } = copy.boundingBox;
  const position = copy.getAttribute("position");
  const colors = new Float32Array(position.count * 3).map((_, index) => {
    const point = Math.floor(index / 3);
    const share = (position.getY(point) - min.y) / (max.y - min.y || 1);
    return (low[index % 3] + (top[index % 3] - low[index % 3]) * share) * (shade ? shade.getX(point) : 1) * (wash ? wash.getComponent(point, index % 3) : 1);
  });
  copy.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return copy;
}

const STUCCO = "white_stucco_02";

const nearLook = (material, textures, { pane, painted }) => {
  if (!NEAR.on) return material;
  return pane ? withRoomPane(material, textures) : withGrain(material, textures, painted);
};

export function paintMesh(pieces, textures, { palette, texture, meters, roughness, gain = 1, shadow = true, normal = null, pane = false }) {
  const geometry = mergeGeometries(pieces.map((item) => painted(palette, item)));
  const uv = geometry.getAttribute("uv");
  for (let index = 0; index < uv.count; index += 1) uv.setXY(index, uv.getX(index) / meters, uv.getY(index) / meters);
  const material = new THREE.MeshStandardMaterial({ ...(texture ? textures.set(texture) : {}), color: new THREE.Color(1, 1, 1).multiplyScalar(gain), vertexColors: true, roughness });
  if (normal !== null) material.normalScale.setScalar(normal);
  const mesh = new THREE.Mesh(geometry, nearLook(material, textures, { pane, painted: texture === STUCCO }));
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  return mesh;
}
