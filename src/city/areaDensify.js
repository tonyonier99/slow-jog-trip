// 平面區塊的三角形切細：最長邊對半切，直到每邊不超過 cell 公尺（見 docs/技術規範.md 第 9 節第 106 條）。
import * as THREE from "three";

const MAX_DEPTH = 10;
const mid = (a, b) => a.map((value, index) => (value + b[index]) / 2);
const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

function split(triangle, cell, depth) {
  const edges = [0, 1, 2].map((index) => span(triangle[index], triangle[(index + 1) % 3]));
  const longest = edges.indexOf(Math.max(...edges));
  if (edges[longest] <= cell || depth >= MAX_DEPTH) return [triangle];
  const [a, b, c] = [triangle[longest], triangle[(longest + 1) % 3], triangle[(longest + 2) % 3]];
  const m = mid(a, b);
  return [...split([a, m, c], cell, depth + 1), ...split([m, b, c], cell, depth + 1)];
}

export function densifyFlat(geometry, cell) {
  const position = geometry.getAttribute("position");
  const corner = (index) => [position.getX(index), position.getY(index), position.getZ(index)];
  const order = geometry.index ? Array.from(geometry.index.array) : Array.from({ length: position.count }, (_, index) => index);
  const triangles = Array.from({ length: order.length / 3 }, (_, index) => [0, 1, 2].map((k) => corner(order[index * 3 + k])));
  const flat = triangles.flatMap((triangle) => split(triangle, cell, 0)).flat(2);
  const result = new THREE.BufferGeometry();
  result.setAttribute("position", new THREE.Float32BufferAttribute(flat, 3));
  result.computeVertexNormals();
  return result;
}
