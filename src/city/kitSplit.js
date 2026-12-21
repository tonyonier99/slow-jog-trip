// 規則見 docs/技術規範.md 第 9 節第 104 條「立面分面與場地陰影分塊」：城市設了 kitSplit 時，含 names 列的棟、三角形數超過門檻的立面網格依朝向（再依水平位置每 chunk 公尺一格）拆成幾塊，讓背對鏡頭的那幾面能被視錐剔除；沒設照舊一整塊。
import * as THREE from "three";

function facingOf(normal, index) {
  const [nx, ny, nz] = [normal[index * 3], normal[index * 3 + 1], normal[index * 3 + 2]];
  if (Math.abs(ny) >= Math.max(Math.abs(nx), Math.abs(nz))) return 4;
  if (Math.abs(nx) >= Math.abs(nz)) return nx >= 0 ? 0 : 1;
  return nz >= 0 ? 2 : 3;
}

function keyOf(position, normal, triangle, chunk) {
  const base = triangle * 9;
  const [x, z] = [(position[base] + position[base + 3] + position[base + 6]) / 3, (position[base + 2] + position[base + 5] + position[base + 8]) / 3];
  return `${facingOf(normal, triangle * 3)},${Math.floor(x / chunk)},${Math.floor(z / chunk)}`;
}

const cellOf = (key) => key.slice(key.indexOf(",") + 1);

function mergeSmall(runs, keys, minPiece) {
  if (!minPiece) return runs;
  const small = runs.filter((run) => run.length < minPiece);
  const cells = small.reduce((groups, run) => {
    const cell = cellOf(keys[run[0]]);
    return { ...groups, [cell]: [...(groups[cell] ?? []), ...run] };
  }, {});
  return [...runs.filter((run) => run.length >= minPiece), ...Object.values(cells)];
}

function bucketsOf(geometry, split) {
  const normal = geometry.getAttribute("normal").array;
  const position = geometry.getAttribute("position").array;
  const keys = Array.from({ length: geometry.getAttribute("position").count / 3 }, (_, triangle) => keyOf(position, normal, triangle, split.chunk));
  const order = keys.map((_, triangle) => triangle).sort((a, b) => (keys[a] < keys[b] ? -1 : keys[a] > keys[b] ? 1 : a - b));
  const runs = order.reduce((list, triangle, slot) => (slot > 0 && keys[order[slot - 1]] === keys[triangle] ? (list[list.length - 1].push(triangle), list) : [...list, [triangle]]), []);
  return mergeSmall(runs, keys, split.minPiece);
}

function pick(attribute, triangles) {
  const size = attribute.itemSize * 3;
  const out = new Float32Array(triangles.length * size);
  triangles.forEach((triangle, slot) => out.set(attribute.array.subarray(triangle * size, triangle * size + size), slot * size));
  return new THREE.BufferAttribute(out, attribute.itemSize);
}

function partMesh(source, triangles) {
  const geometry = new THREE.BufferGeometry();
  Object.entries(source.geometry.attributes).forEach(([name, attribute]) => geometry.setAttribute(name, pick(attribute, triangles)));
  const mesh = new THREE.Mesh(geometry, source.material);
  mesh.receiveShadow = source.receiveShadow;
  mesh.castShadow = source.castShadow;
  return mesh;
}

export function splitByFacing(mesh, split) {
  if (!split || mesh.geometry.getAttribute("position").count / 3 < split.minTriangles) return [mesh];
  const parts = bucketsOf(mesh.geometry, split).map((triangles) => partMesh(mesh, triangles));
  mesh.geometry.dispose();
  return parts;
}
