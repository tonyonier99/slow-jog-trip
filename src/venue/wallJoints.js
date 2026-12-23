import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { QUALITY } from "../quality.js";
import { extendShader, injectAfter } from "../shaderInject.js";
import { jointPieces } from "./roadWall.js";
import { ROAD_WALL } from "./roadWallConfig.js";

export function wallJoints(palisade) {
  const pieces = QUALITY.id === "low" ? [] : jointPieces(palisade);
  if (pieces.length === 0) return [];
  const { color, alpha, fade } = ROAD_WALL.joints;
  const plain = new THREE.MeshStandardMaterial({ color, opacity: alpha, roughness: 0.95, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const material = extendShader(plain, "wall-joints", (shader) => {
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <map_fragment>", `diffuseColor.a *= 1.0 - smoothstep(${fade[0].toFixed(1)}, ${fade[1].toFixed(1)}, length(vViewPosition));`);
  });
  return [Object.assign(new THREE.Mesh(mergeGeometries(pieces.map((item) => item.geometry)), material), { receiveShadow: true })];
}
