import * as THREE from "three";
import { CITY } from "./cityConfig.js";

const CORNERS = 3;

function tileOf(position, start) {
  let x = 0;
  let z = 0;
  for (let corner = 0; corner < CORNERS; corner += 1) {
    x += position.getX(start + corner);
    z += position.getZ(start + corner);
  }
  return `${Math.floor(x / CORNERS / CITY.tileSize)},${Math.floor(z / CORNERS / CITY.tileSize)}`;
}

function startsByTile(position) {
  const tiles = new Map();
  for (let start = 0; start < position.count; start += CORNERS) {
    const key = tileOf(position, start);
    if (!tiles.has(key)) tiles.set(key, []);
    tiles.get(key).push(start);
  }
  return [...tiles.values()];
}

function picked(attribute, starts) {
  const span = attribute.itemSize * CORNERS;
  const array = new attribute.array.constructor(starts.length * span);
  starts.forEach((start, slot) => {
    for (let offset = 0; offset < span; offset += 1) array[slot * span + offset] = attribute.array[start * attribute.itemSize + offset];
  });
  return new THREE.BufferAttribute(array, attribute.itemSize, attribute.normalized);
}

function pieceOf(mesh, source, starts) {
  const geometry = new THREE.BufferGeometry();
  Object.entries(source.attributes).forEach(([name, attribute]) => geometry.setAttribute(name, picked(attribute, starts)));
  const piece = new THREE.Mesh(geometry, mesh.material);
  piece.castShadow = mesh.castShadow;
  piece.receiveShadow = mesh.receiveShadow;
  return piece;
}

export function splitIntoTiles(mesh) {
  const corners = mesh.geometry.index ?? mesh.geometry.getAttribute("position");
  if (corners.count / CORNERS < CITY.tileSplitFloor) return mesh;
  const source = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
  const position = source.getAttribute("position");
  const group = new THREE.Group();
  startsByTile(position).forEach((starts) => group.add(pieceOf(mesh, source, starts)));
  return group;
}
