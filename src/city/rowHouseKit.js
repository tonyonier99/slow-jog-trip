// 見 docs/技術規範.md 第 9 節第 167 條。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const FACE_SPANS = Object.freeze([[2, 1], [2, 1], [0, 2], [0, 2], [0, 1], [0, 1]]);
const FACE_VERTICES = 4;

function tinted(geometry, hex) {
  const rgb = new THREE.Color(hex).toArray();
  const count = geometry.getAttribute("position").count;
  geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(count * 3).map((_, i) => rgb[i % 3]), 3));
  return geometry;
}

function tiledBox(size, tile, turn) {
  const box = new THREE.BoxGeometry(...size);
  const uv = box.getAttribute("uv");
  for (let i = 0; i < uv.count; i += 1) {
    const [a, b] = FACE_SPANS[Math.floor(i / FACE_VERTICES)];
    const [u, v] = [(uv.getX(i) * size[a]) / tile, (uv.getY(i) * size[b]) / tile];
    uv.setXY(i, turn ? v : u, turn ? u : v);
  }
  return box.toNonIndexed();
}

function sideTriangle(u, points, tile) {
  const front = points.map(([v, y]) => [u, y, v]);
  const corners = [...front, ...[...front].reverse()];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(corners.flat()), 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(corners.flatMap(([, y, v]) => [v / tile, y / tile])), 2));
  geometry.computeVertexNormals();
  return geometry;
}

function cylinder(radius, height, sides) {
  return new THREE.CylinderGeometry(radius, radius * 0.82, height, sides).toNonIndexed();
}

export function partKit(skins) {
  const tileOf = (skin) => skins[skin].tile ?? 1;
  return Object.freeze({
    box: (skin, size, [u, y, v], hex, tilt = 0) => ({ skin, geometry: tinted(tiledBox(size, tileOf(skin), skins[skin].turn).rotateX(tilt).translate(u, y, v), hex) }),
    side: (skin, u, points, hex) => ({ skin, geometry: tinted(sideTriangle(u, points, tileOf(skin)), hex) }),
    pot: ([u, v], radius, height, hex, sides) => ({ skin: "paint", geometry: tinted(cylinder(radius, height, sides).translate(u, height / 2, v), hex) }),
  });
}

function skinMaterial(skin, textures) {
  const maps = skin.texture ? textures.set(skin.texture) : {};
  const material = new THREE.MeshStandardMaterial({ ...maps, vertexColors: true, roughness: skin.roughness, metalness: skin.metalness });
  material.color.setScalar(skin.gain ?? 1);
  material.defines = { GROUND_FIXED: "" };
  return material;
}

export function mergeBySkin(pieces, skins, textures, name) {
  return Object.entries(skins).flatMap(([id, skin]) => {
    const mine = pieces.filter((piece) => piece.skin === id).map((piece) => piece.geometry);
    if (mine.length === 0) return [];
    return [Object.assign(new THREE.Mesh(mergeGeometries(mine), skinMaterial(skin, textures)), { castShadow: true, receiveShadow: true, name: `${name}-${id}` })];
  });
}
