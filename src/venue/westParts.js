import * as THREE from "three";
import { metricGrid, piece } from "../city/landmarkParts.js";
import { metricShape } from "./courtSurface.js";

// 西門一帶共用的零件形狀。見 docs/技術規範.md 第 9 節第 205 條「西側零件」。
const vec = (point) => new THREE.Vector3(...point);

const metricOf = ([x, y, z], normal) => {
  const [nx, ny, nz] = [Math.abs(normal.x), Math.abs(normal.y), Math.abs(normal.z)];
  if (ny >= nx && ny >= nz) return [x, z];
  return nx >= nz ? [z, y] : [x, y];
};

function facet(corners, want) {
  const [a, b, c] = corners.map(vec);
  const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
  const flip = normal.dot(want) < 0;
  const out = flip ? normal.negate() : normal;
  const order = flip ? [corners[0], corners[2], corners[1]] : corners;
  return order.map((point) => ({ point, normal: out.toArray(), uv: metricOf(point, out) }));
}

function solidOf(look, vertices) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices.flatMap(({ point }) => point), 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(vertices.flatMap(({ normal }) => normal), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(vertices.flatMap(({ uv }) => uv), 2));
  geometry.setIndex(vertices.map((_, index) => index));
  return piece(look, geometry);
}

const triangles = (ring) => THREE.ShapeUtils.triangulateShape(ring.map(([s, t]) => new THREE.Vector2(s, t)), []);

function capFacets(ring, place, want) {
  return triangles(ring).flatMap((cell) => facet(cell.map((index) => place(ring[index])), want));
}

const twiceArea = (ring) => ring.reduce((sum, [x, z], index) => {
  const [nextX, nextZ] = ring[(index + 1) % ring.length];
  return sum + x * nextZ - nextX * z;
}, 0);

function sideFacets(ring, near, far) {
  const turn = Math.sign(twiceArea(ring));
  const middle = near(ring[0]);
  return ring.flatMap((from, index) => {
    const to = ring[(index + 1) % ring.length];
    const out = [from[0] + (to[1] - from[1]) * turn, from[1] - (to[0] - from[0]) * turn];
    const [a, b, c, d] = [near(from), near(to), far(to), far(from)];
    const want = vec(near([out[0] - from[0] + ring[0][0], out[1] - from[1] + ring[0][1]])).sub(vec(middle));
    return [...facet([a, b, c], want), ...facet([a, c, d], want)];
  });
}

// ring 是平面上的外框 [s, t]；near、far 把它放到前後兩個面的世界座標。
export function loft(look, ring, near, far) {
  const want = vec(near(ring[0])).sub(vec(far(ring[0])));
  return solidOf(look, [...capFacets(ring, near, want), ...capFacets(ring, far, want.clone().negate()), ...sideFacets(ring, near, far)]);
}

export function sheet(look, ring, place, facing) {
  return solidOf(look, capFacets(ring, place, vec(facing)));
}

const leftOf = ([ax, az], [bx, bz]) => {
  const length = Math.hypot(bx - ax, bz - az);
  return [(bz - az) / length, -(bx - ax) / length];
};

export function offsetPath(path, by) {
  if (by === 0) return path;
  return path.map((point, index) => {
    const normals = [index > 0 ? leftOf(path[index - 1], point) : null, index < path.length - 1 ? leftOf(point, path[index + 1]) : null].filter(Boolean);
    const sum = normals.reduce(([x, z], [nx, nz]) => [x + nx / normals.length, z + nz / normals.length], [0, 0]);
    const reach = Math.max(0.5, Math.hypot(...sum));
    return [point[0] + (sum[0] * by) / reach ** 2, point[1] + (sum[1] * by) / reach ** 2];
  });
}

// 沿路徑鋪一條帶子；from、to 是離路徑的距離（往行進方向左手邊為正）。
export function groundBand(look, path, [from, to], lift) {
  return path.slice(1).map((_, index) => {
    const [near, far] = [offsetPath(path, from), offsetPath(path, to)];
    return piece(look, metricShape([near[index], near[index + 1], far[index + 1], far[index]], lift, 1));
  });
}

const alongOf = (path) => path.reduce((sums, point, index) => [...sums, index === 0 ? 0 : sums[index - 1] + Math.hypot(point[0] - path[index - 1][0], point[1] - path[index - 1][1])], []);

export const lengthOfPath = (path) => alongOf(path).at(-1);

export function pointOn(path, distance) {
  const sums = alongOf(path);
  const index = Math.max(1, sums.findIndex((sum) => sum >= distance - 1e-6));
  const share = (distance - sums[index - 1]) / (sums[index] - sums[index - 1]);
  const [a, b] = [path[index - 1], path[index]];
  return [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];
}

// 立面帶子：low、high 是下緣與上緣（out 離路徑的距離、y 高度）；face 是 -1 時正面朝裡。
export function ribbon(look, path, low, high, face = 1) {
  const row = (spec) => offsetPath(path, spec.out).map(([x, z], index, all) => [x, typeof spec.y === "function" ? spec.y(index / (all.length - 1), index) : spec.y, z]);
  const [nx, nz] = leftOf(path[0], path[1]);
  const [mx, mz] = leftOf(path.at(-2), path.at(-1));
  return metricGrid(look, [row(low), row(high)], [(nx + mx) * face, 0.4 * face, (nz + mz) * face]);
}

export function cutPath(path, from, to) {
  const sums = alongOf(path);
  return [pointOn(path, from), ...path.filter((_, index) => sums[index] > from + 0.01 && sums[index] < to - 0.01), pointOn(path, to)];
}

export const spanOf = ([low, high], share) => low + (high - low) * share;
