// 規則見 docs/技術規範.md 第 9 節第 72 條：平面網格要跟著地面起伏，三角形太大處切細（只切需要切的地方）。
import * as THREE from "three";
import { GROUND } from "./groundConfig.js";
import { surfaceAt } from "./groundHeight.js";
import { spreadOnGround } from "./groundLift.js";

const MAX_DEPTH = 14;
const READ = Object.freeze(["getX", "getY", "getZ", "getW"]);

function edgeNeedsSplit(a, b, tolerance) {
  const { longest, sample, flatBelow, minSpan } = GROUND.drape;
  const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (span < minSpan) return false;
  const [ha, hb] = [surfaceAt(a[0], a[1]), surfaceAt(b[0], b[1])];
  const count = Math.ceil(span / sample);
  let worst = 0;
  for (let step = 1; step < count; step += 1) {
    const t = step / count;
    worst = Math.max(worst, Math.abs(surfaceAt(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) - (ha + (hb - ha) * t)));
  }
  return worst > tolerance || (span > longest && worst > flatBelow);
}

function readerOf(geometry) {
  const names = Object.keys(geometry.attributes);
  const sizes = names.map((name) => geometry.attributes[name].itemSize);
  const width = sizes.reduce((sum, size) => sum + size, 0);
  const vertex = (index) => {
    const values = new Float32Array(width);
    let offset = 0;
    names.forEach((name, slot) => {
      const attribute = geometry.attributes[name];
      for (let k = 0; k < sizes[slot]; k += 1) values[offset + k] = attribute[READ[k]](index);
      offset += sizes[slot];
    });
    return values;
  };
  const pinAt = names.includes("groundPin") ? names.slice(0, names.indexOf("groundPin")).reduce((sum, name) => sum + geometry.attributes[name].itemSize, 0) : -1;
  return { names, sizes, width, vertex, pinAt };
}

function splitter(matrix, out, tolerance, pinAt) {
  const spot = new THREE.Vector3();
  const xz = (vertex) => {
    spot.set(vertex[0], vertex[1], vertex[2]).applyMatrix4(matrix);
    return [spot.x, spot.z];
  };
  const middle = (a, b) => a.map((value, k) => (value + b[k]) / 2);
  const pinned = (vertex) => pinAt >= 0 && vertex[pinAt] > 0.5;
  const split = (a, b) => !pinned(a) && !pinned(b) && edgeNeedsSplit(xz(a), xz(b), tolerance);
  const emit = (a, b, c, depth) => {
    const flags = depth < MAX_DEPTH ? [split(a, b), split(b, c), split(c, a)] : [false, false, false];
    const count = flags.filter(Boolean).length;
    if (count === 0) return out.push(a, b, c);
    if (count === 3) {
      const [m, n, p] = [middle(a, b), middle(b, c), middle(c, a)];
      return [[a, m, p], [m, b, n], [p, n, c], [m, n, p]].forEach((tri) => emit(...tri, depth + 1));
    }
    const turn = flags[0] ? (flags[1] ? 0 : flags[2] ? 2 : 0) : flags[1] ? 1 : 2;
    const [p, q, r] = [[a, b, c], [b, c, a], [c, a, b]][turn];
    const pq = middle(p, q);
    if (count === 1) return [[p, pq, r], [pq, q, r]].forEach((tri) => emit(...tri, depth + 1));
    const qr = middle(q, r);
    return [[pq, q, qr], [p, pq, qr], [p, qr, r]].forEach((tri) => emit(...tri, depth + 1));
  };
  return emit;
}

function trianglesOf(geometry) {
  const index = geometry.index;
  const count = index ? index.count : geometry.attributes.position.count;
  const at = (k) => (index ? index.getX(k) : k);
  const groups = geometry.groups.length ? geometry.groups : [{ start: 0, count, materialIndex: 0 }];
  return groups.map((group) => ({ group, corners: Array.from({ length: Math.floor(Math.min(group.count, count - group.start) / 3) }, (_, t) => [at(group.start + t * 3), at(group.start + t * 3 + 1), at(group.start + t * 3 + 2)]) }));
}

function rebuilt(geometry, reader, pieces) {
  const total = pieces.reduce((sum, piece) => sum + piece.vertices.length, 0);
  const copy = new THREE.BufferGeometry();
  let offset = 0;
  reader.names.forEach((name, slot) => {
    const size = reader.sizes[slot];
    const array = new Float32Array(total * size);
    let row = 0;
    pieces.forEach(({ vertices }) => vertices.forEach((vertex) => {
      array.set(vertex.subarray(offset, offset + size), row * size);
      row += 1;
    }));
    copy.setAttribute(name, new THREE.BufferAttribute(array, size));
    offset += size;
  });
  let start = 0;
  pieces.forEach(({ group, vertices }) => {
    copy.addGroup(start, vertices.length, group.materialIndex);
    start += vertices.length;
  });
  copy.userData = { ...geometry.userData };
  return copy;
}

function anySplit(geometry, matrix, tolerance) {
  const position = geometry.attributes.position;
  const pin = geometry.attributes.groundPin;
  const loose = (index) => !pin || pin.getX(index) < 0.5;
  const spot = new THREE.Vector3();
  const xz = (index) => {
    spot.fromBufferAttribute(position, index).applyMatrix4(matrix);
    return [spot.x, spot.z];
  };
  return trianglesOf(geometry).some(({ corners }) => corners.some(([a, b, c]) => loose(a) && loose(b) && loose(c) && (edgeNeedsSplit(xz(a), xz(b), tolerance) || edgeNeedsSplit(xz(b), xz(c), tolerance) || edgeNeedsSplit(xz(c), xz(a), tolerance))));
}

export function drapedGeometry(geometry, matrix, tolerance) {
  if (!geometry.attributes.position || Object.keys(geometry.morphAttributes).length || !anySplit(geometry, matrix, tolerance)) return geometry;
  const reader = readerOf(geometry);
  const pieces = trianglesOf(geometry).map(({ group, corners }) => {
    const vertices = [];
    const emit = splitter(matrix, vertices, tolerance, reader.pinAt);
    corners.forEach(([a, b, c]) => emit(reader.vertex(a), reader.vertex(b), reader.vertex(c), 0));
    return { group, vertices };
  });
  return rebuilt(geometry, reader, pieces);
}

const fixed = (material) => [material].flat().some((item) => item?.defines && "GROUND_FIXED" in item.defines);

function layerOf(node, field) {
  const { tolerance, underlay, deep, low, top, flatDecal } = GROUND.drape;
  const box = new THREE.Box3().setFromObject(node);
  const sheet = node.geometry.attributes.position.count <= underlay.corners;
  if (sheet && box.max.x - box.min.x >= field.columns * field.cell && box.max.z - box.min.z >= field.rows * field.cell) return box.max.y < -deep.below ? deep : underlay;
  if (box.max.y - box.min.y >= flatDecal) return { tolerance, sink: 0 };
  return box.max.y < low.below ? low : top;
}

const draped = (node) => node.isMesh && !node.isInstancedMesh && !node.isSkinnedMesh && !fixed(node.material);

function flatGeometry(geometry) {
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  return geometry.boundingBox.max.y - geometry.boundingBox.min.y < GROUND.drape.flatDecal;
}

function sortedMaterials(parts) {
  const users = new Map();
  const vote = (material, kind) => users.set(material, users.has(material) && users.get(material) !== kind ? "mixed" : kind);
  parts.forEach((root) => root.traverse((node) => {
    if (!node.material) return;
    const kind = node.isInstancedMesh && !fixed(node.material) && flatGeometry(node.geometry) ? "decal" : "other";
    [node.material].flat().forEach((material) => vote(material, kind));
  }));
  return users;
}

function giveGroundShading(parts) {
  sortedMaterials(parts).forEach((kind, material) => {
    if (kind === "decal") spreadOnGround(material);
  });
}

export function drapeParts(parts, field) {
  parts.forEach((root) => {
    root.updateMatrixWorld(true);
    root.traverse((node) => {
      if (!draped(node)) return;
      const { tolerance, sink } = layerOf(node, field);
      node.geometry = drapedGeometry(node.geometry, node.matrixWorld, tolerance);
      node.position.y -= sink;
    });
  });
  giveGroundShading(parts);
}
