import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { batchedEntries } from "./colorBatch.js";
import { uploadOnce } from "../leanMemory.js";

const UP = new THREE.Vector3(0, 1, 0);
const QUARTER_TURN = Math.PI / 2;

export const piece = (material, geometry) => Object.freeze({ material, geometry });
export const SIGN_PREFIX = "sign:";
export const signKey = (sign) => `${SIGN_PREFIX}${JSON.stringify(sign)}`;

function metricUv(geometry) {
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const uv = new Float32Array(position.count * 2);
  for (let index = 0; index < position.count; index += 1) {
    const [nx, ny, nz] = [Math.abs(normal.getX(index)), Math.abs(normal.getY(index)), Math.abs(normal.getZ(index))];
    const [x, y, z] = [position.getX(index), position.getY(index), position.getZ(index)];
    uv.set(ny >= nx && ny >= nz ? [x, z] : nx >= nz ? [z, y] : [x, y], index * 2);
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

export function box(material, [w, h, d], [x, y, z]) {
  return piece(material, metricUv(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z)));
}

export function post(material, radius, height, [x, y, z], sides = 16, topRadius = radius) {
  const geometry = new THREE.CylinderGeometry(topRadius, radius, height, sides);
  const uv = geometry.getAttribute("uv");
  const girth = 2 * Math.PI * Math.max(radius, topRadius);
  for (let index = 0; index < uv.count; index += 1) uv.setXY(index, uv.getX(index) * girth, uv.getY(index) * height);
  return piece(material, geometry.translate(x, y + height / 2, z));
}

export function disc(material, radius, thick, [x, y, z], sides = 24) {
  return piece(material, new THREE.CylinderGeometry(radius, radius, thick, sides).rotateX(QUARTER_TURN).translate(x, y, z));
}

export function beam(material, from, to, [width, height]) {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const forward = end.clone().sub(start);
  const length = forward.length();
  forward.normalize();
  const right = new THREE.Vector3().crossVectors(UP, forward).normalize();
  const up = new THREE.Vector3().crossVectors(forward, right);
  const placed = new THREE.Matrix4().makeBasis(right, up, forward).setPosition(start.clone().add(end).multiplyScalar(0.5));
  return piece(material, metricUv(new THREE.BoxGeometry(width, height, length).applyMatrix4(placed)));
}

function facesAway(points, facing) {
  const sum = new THREE.Vector3();
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let row = 0; row < points.length - 1; row += 1) {
    for (let col = 0; col < points[row].length - 1; col += 1) {
      a.set(...points[row][col]);
      b.set(...points[row][col + 1]).sub(a);
      c.set(...points[row + 1][col]).sub(a);
      sum.add(b.cross(c));
    }
  }
  return sum.dot(new THREE.Vector3(...facing)) < 0;
}

export function grid(material, points, uvs, facing) {
  const cols = points[0].length;
  const cells = [];
  const flip = facesAway(points, facing);
  for (let row = 0; row < points.length - 1; row += 1) {
    for (let col = 0; col < cols - 1; col += 1) {
      const a = row * cols + col;
      const [b, c, d] = [a + 1, a + cols, a + cols + 1];
      cells.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(2), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs.flat(2), 2));
  geometry.setIndex(cells);
  geometry.computeVertexNormals();
  return piece(material, geometry);
}

const gap = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);

export function metricGrid(material, points, facing) {
  const across = points.map((row) => row.reduce((sums, point, col) => [...sums, col === 0 ? 0 : sums[col - 1] + gap(row[col - 1], point)], []));
  const down = points[0].map((_, col) => points.reduce((sums, row, index) => [...sums, index === 0 ? 0 : sums[index - 1] + gap(points[index - 1][col], row[col])], []));
  return grid(material, points, points.map((row, index) => row.map((_, col) => [across[index][col], down[col][index]])), facing);
}

export function lathe(material, profile, [x, y, z], segments = 28) {
  const outline = profile.map(([radius, height]) => new THREE.Vector2(radius, height));
  return piece(material, new THREE.LatheGeometry(outline, segments, -QUARTER_TURN).translate(x, y, z));
}

export function plate(material, [w, h], [x, y, z], yaw = 0, tilt = 0) {
  return piece(material, new THREE.PlaneGeometry(w, h).rotateX(tilt).rotateY(yaw).translate(x, y, z));
}

export function frustum(material, [bw, bd], [tw, td], height, [x, y, z]) {
  const ring = (w, d, level) => [[-w / 2, level, d / 2], [w / 2, level, d / 2], [w / 2, level, -d / 2], [-w / 2, level, -d / 2]];
  const low = ring(bw, bd, y);
  const high = ring(tw, td, y + height);
  const sides = low.map((corner, index) => {
    const next = (index + 1) % low.length;
    const outward = [corner[0] + low[next][0], 0, corner[2] + low[next][2]];
    return metricGrid(material, [[corner, low[next]], [high[index], high[next]]], [outward[0], 0.5, outward[2]]).geometry;
  });
  const top = metricGrid(material, [[high[0], high[1]], [high[3], high[2]]], [0, 1, 0]).geometry;
  return piece(material, mergeGeometries([...sides, top]).translate(x, 0, z));
}

export function posed(item, { tip = 0, tilt = 0, yaw = 0, at = [0, 0, 0] }) {
  return piece(item.material, item.geometry.clone().rotateX(tip).rotateZ(tilt).rotateY(yaw).translate(...at));
}

function mergedGeometry(items, material) {
  const geometry = mergeGeometries(items.map((item) => item.geometry));
  const scale = 1 / (material.userData.meters ?? 1);
  const uv = geometry.getAttribute("uv");
  for (let index = 0; index < uv.count; index += 1) uv.setXY(index, uv.getX(index) * scale, uv.getY(index) * scale);
  return geometry;
}

function meshOf({ geometry, material, castShadow }) {
  const mesh = new THREE.Mesh(uploadOnce(geometry), material);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}

export function assemble(pieces, materials, { shadeless = [] } = {}) {
  const groups = pieces.reduce((found, item) => found.set(item.material, [...(found.get(item.material) ?? []), item]), new Map());
  const entries = [...groups].map(([key, items]) => {
    if (!materials[key]) throw new Error(`地標零件用了沒有定義的材質「${key}」`);
    return { geometry: mergedGeometry(items, materials[key]), material: materials[key], castShadow: !shadeless.includes(key) };
  });
  const group = new THREE.Group();
  batchedEntries(entries).forEach((entry) => group.add(meshOf(entry)));
  return group;
}
