// 規則見 docs/技術規範.md 第 9 節第 78 條（載入加速）：結果跟 planMath 的 insideRing／逐邊 distanceToSegment 完全相同，只是先用索引跳過不可能有關的邊。不引入 three。
import { distanceToSegment } from "./planMath.js";

const BAND = 2;
const KEY_SPAN = 1e6;
const keyOf = (column, row) => column * KEY_SPAN + row;

function bandsOf(ring, size) {
  const bands = new Map();
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [low, high] = [Math.min(ring[i][1], ring[j][1]), Math.max(ring[i][1], ring[j][1])];
    for (let band = Math.floor(low / size); band <= Math.floor(high / size); band += 1) {
      if (!bands.has(band)) bands.set(band, []);
      bands.get(band).push([i, j]);
    }
  }
  return bands;
}

export function ringTester(ring, size = BAND) {
  const bands = bandsOf(ring, size);
  const none = [];
  return (x, z) => {
    let inside = false;
    for (const [i, j] of bands.get(Math.floor(z / size)) ?? none) {
      const [xi, zi] = ring[i];
      const [xj, zj] = ring[j];
      if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  };
}

function cellsOf(ring, size) {
  const cells = new Map();
  ring.forEach(([ax, az], index) => {
    const [bx, bz] = ring[(index + 1) % ring.length];
    for (let column = Math.floor(Math.min(ax, bx) / size); column <= Math.floor(Math.max(ax, bx) / size); column += 1) {
      for (let row = Math.floor(Math.min(az, bz) / size); row <= Math.floor(Math.max(az, bz) / size); row += 1) {
        const key = keyOf(column, row);
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(index);
      }
    }
  });
  return cells;
}

export function edgeDistance(ring, reach) {
  const size = Math.max(reach, BAND);
  const cells = cellsOf(ring, size);
  return (x, z) => {
    const [column, row] = [Math.floor(x / size), Math.floor(z / size)];
    let best = Infinity;
    for (let dc = -1; dc <= 1; dc += 1) {
      for (let dr = -1; dr <= 1; dr += 1) {
        for (const index of cells.get(keyOf(column + dc, row + dr)) ?? []) best = Math.min(best, distanceToSegment(x, z, ring[index], ring[(index + 1) % ring.length]));
      }
    }
    return best;
  };
}
