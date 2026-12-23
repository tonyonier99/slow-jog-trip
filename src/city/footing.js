// 規則見 docs/技術規範.md 第 9 節第 220 條「腳踩在鋪面上」：把路面與人行道的上表面記成細格，人站在上面時腳跟著墊高。不引入 three，檢查與工具也能用。
const CELL = 0.25;
const SPAN = 64;
const STEPS_PER_METER = 500;
// 高於這個值的不是鋪面（公尺）。
const TOP = 0.3;
const OFFSET = 2048;
const WIDE = OFFSET * 2;

const keyOf = (column, row) => (Math.floor(column / SPAN) + OFFSET) * WIDE + Math.floor(row / SPAN) + OFFSET;
const slotOf = (column, row) => (((row % SPAN) + SPAN) % SPAN) * SPAN + (((column % SPAN) + SPAN) % SPAN);

// 一列裡從 from 填到 to，一次處理一整格區塊。
function raiseRow(chunks, row, from, to, steps) {
  for (let column = from; column <= to; ) {
    const key = keyOf(column, row);
    if (!chunks.has(key)) chunks.set(key, new Uint8Array(SPAN * SPAN));
    const chunk = chunks.get(key);
    const slot = slotOf(column, row);
    const run = Math.min(to - column + 1, SPAN - (slot % SPAN));
    for (let step = slot; step < slot + run; step += 1) if (steps > chunk[step]) chunk[step] = steps;
    column += run;
  }
}

// 一列一列找三角形的左右界，只走到碰得到的格子。
function rowSpan(corners, z) {
  let [low, high] = [Infinity, -Infinity];
  for (let index = 0; index < 3; index += 1) {
    const [a, b] = [corners[index], corners[(index + 1) % 3]];
    if ((a[2] <= z) === (b[2] <= z)) continue;
    const x = a[0] + ((b[0] - a[0]) * (z - a[2])) / (b[2] - a[2]);
    low = Math.min(low, x);
    high = Math.max(high, x);
  }
  return high < low ? null : [low, high];
}

function layTriangle(chunks, corners) {
  const [heights, depths] = [corners.map(([, y]) => y), corners.map(([, , z]) => z)];
  const top = Math.max(...heights);
  if (top <= 0 || top > TOP || top - Math.min(...heights) > CELL / SPAN) return;
  const steps = Math.round(top * STEPS_PER_METER);
  for (let row = Math.ceil(Math.min(...depths) / CELL); row * CELL <= Math.max(...depths); row += 1) {
    const span = rowSpan(corners, row * CELL);
    if (!span) continue;
    raiseRow(chunks, row, Math.ceil(span[0] / CELL), Math.floor(span[1] / CELL), steps);
  }
}

function eachTriangle(geometry, visit) {
  const position = geometry.getAttribute("position");
  const at = (index) => [position.getX(index), position.getY(index), position.getZ(index)];
  const count = geometry.index ? geometry.index.count : position.count;
  const corner = (index) => at(geometry.index ? geometry.index.getX(index) : index);
  for (let index = 0; index + 2 < count; index += 3) visit([corner(index), corner(index + 1), corner(index + 2)]);
}

function pavedMeshes(parts) {
  const found = [];
  const collect = (node) => node.isMesh && !node.isInstancedMesh && found.push(node);
  parts.forEach((part) => part.traverse((node) => node.userData.footing && node.traverse(collect)));
  return [...new Set(found)];
}

export function footingOf(parts) {
  const chunks = new Map();
  pavedMeshes(parts).forEach(({ geometry }) => eachTriangle(geometry, (corners) => layTriangle(chunks, corners)));
  const read = (column, row) => (chunks.get(keyOf(column, row))?.[slotOf(column, row)] ?? 0) / STEPS_PER_METER;
  return (x, z) => {
    const [gx, gz] = [x / CELL, z / CELL];
    const [column, row] = [Math.floor(gx), Math.floor(gz)];
    const [fx, fz] = [gx - column, gz - row];
    const near = read(column, row) * (1 - fx) + read(column + 1, row) * fx;
    const far = read(column, row + 1) * (1 - fx) + read(column + 1, row + 1) * fx;
    return near * (1 - fz) + far * fz;
  };
}
