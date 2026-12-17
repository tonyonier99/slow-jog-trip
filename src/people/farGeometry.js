import * as THREE from "three";

// 規則見 docs/技術規範.md 第 9 節第 70 條。
const SKIN_SIZE = 4;

function copyOf(attribute, size, ArrayType) {
  const out = new ArrayType(attribute.count * size);
  for (let index = 0; index < attribute.count; index += 1) {
    for (let axis = 0; axis < size; axis += 1) out[index * size + axis] = attribute.getComponent(index, axis);
  }
  return out;
}

function joined(parts, name, size, ArrayType) {
  const arrays = parts.map(({ geometry }) => copyOf(geometry.getAttribute(name), size, ArrayType));
  const out = new ArrayType(arrays.reduce((sum, array) => sum + array.length, 0));
  arrays.reduce((offset, array) => {
    out.set(array, offset);
    return offset + array.length;
  }, 0);
  return out;
}

function clusterOf(position, uv, part, { cell, uvCell }) {
  const count = part.length;
  const keys = new Array(count);
  const sums = new Map();
  for (let vertex = 0; vertex < count; vertex += 1) {
    const at = [0, 1, 2].map((axis) => Math.floor(position[vertex * 3 + axis] / cell));
    const key = `${part[vertex]}|${at.join(",")}|${Math.floor(uv[vertex * 2] / uvCell)},${Math.floor(uv[vertex * 2 + 1] / uvCell)}`;
    keys[vertex] = key;
    const sum = sums.get(key) ?? { x: 0, y: 0, z: 0, n: 0, best: -1, gap: Infinity };
    sums.set(key, { ...sum, x: sum.x + position[vertex * 3], y: sum.y + position[vertex * 3 + 1], z: sum.z + position[vertex * 3 + 2], n: sum.n + 1 });
  }
  return { keys, sums };
}

function representatives(position, { keys, sums }) {
  const picked = new Map();
  keys.forEach((key, vertex) => {
    const sum = sums.get(key);
    const gap = Math.hypot(position[vertex * 3] - sum.x / sum.n, position[vertex * 3 + 1] - sum.y / sum.n, position[vertex * 3 + 2] - sum.z / sum.n);
    const best = picked.get(key);
    if (!best || gap < best.gap) picked.set(key, { vertex, gap });
  });
  return Int32Array.from(keys, (key) => picked.get(key).vertex);
}

function reducedIndex(index, mapTo) {
  const seen = new Set();
  const out = [];
  for (let corner = 0; corner < index.length; corner += 3) {
    const [a, b, c] = [mapTo[index[corner]], mapTo[index[corner + 1]], mapTo[index[corner + 2]]];
    if (a === b || b === c || a === c) continue;
    const key = [a, b, c].sort((one, other) => one - other).join(",");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(a, b, c);
  }
  return out;
}

function mergedIndex(parts) {
  const out = [];
  parts.reduce((offset, { geometry }) => {
    const index = geometry.index;
    for (let corner = 0; corner < index.count; corner += 1) out.push(index.getX(corner) + offset);
    return offset + geometry.getAttribute("position").count;
  }, 0);
  return out;
}

export function farGeometry(parts, settings) {
  const position = joined(parts, "position", 3, Float32Array);
  const uv = joined(parts, "uv", 2, Float32Array);
  const part = Float32Array.from(parts.flatMap(({ geometry }, slot) => Array(geometry.getAttribute("position").count).fill(slot)));
  const mapTo = representatives(position, clusterOf(position, uv, part, settings));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(joined(parts, "normal", 3, Float32Array), 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geometry.setAttribute("skinIndex", new THREE.BufferAttribute(joined(parts, "skinIndex", SKIN_SIZE, Uint16Array), SKIN_SIZE));
  geometry.setAttribute("skinWeight", new THREE.BufferAttribute(joined(parts, "skinWeight", SKIN_SIZE, Float32Array), SKIN_SIZE));
  geometry.setAttribute("farPart", new THREE.BufferAttribute(part, 1));
  geometry.setIndex(reducedIndex(mergedIndex(parts), mapTo));
  return geometry;
}

