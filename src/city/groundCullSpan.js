// 地面高低的粗格範圍（每格存最低、最高），給畫面裁切估「這個物件周圍地面抬多少」用；見 docs/技術規範.md 第 9 節第 116 條。
export function coarseSpan(field, size) {
  const per = Math.max(1, Math.round(size / field.cell));
  const columns = Math.ceil(field.columns / per);
  const rows = Math.ceil(field.rows / per);
  const low = new Float32Array(columns * rows).fill(Infinity);
  const high = new Float32Array(columns * rows).fill(-Infinity);
  for (let row = 0; row < field.rows; row += 1) {
    const band = Math.floor(row / per) * columns;
    for (let column = 0; column < field.columns; column += 1) {
      const height = field.heights[row * field.columns + column];
      const slot = band + Math.floor(column / per);
      low[slot] = Math.min(low[slot], height);
      high[slot] = Math.max(high[slot], height);
    }
  }
  return Object.freeze({ west: field.west, north: field.north, size: per * field.cell, columns, rows, low, high });
}

const clampIndex = (value, count) => Math.min(count - 1, Math.max(0, value));

// 圓心 (x, z)、半徑 radius 涵蓋的粗格裡地面的最低與最高；涵蓋超過 most 格時回傳 null（大物件照舊用保守估法）。
export function spanAround(span, x, z, radius, most) {
  const cells = (from, to, origin, count) => [clampIndex(Math.floor((from - origin) / span.size), count), clampIndex(Math.floor((to - origin) / span.size), count)];
  const [c0, c1] = cells(x - radius, x + radius, span.west, span.columns);
  const [r0, r1] = cells(z - radius, z + radius, span.north, span.rows);
  if ((c1 - c0 + 1) * (r1 - r0 + 1) > most) return null;
  let [low, high] = [Infinity, -Infinity];
  for (let row = r0; row <= r1; row += 1) {
    for (let column = c0; column <= c1; column += 1) {
      low = Math.min(low, span.low[row * span.columns + column]);
      high = Math.max(high, span.high[row * span.columns + column]);
    }
  }
  return { low, high };
}
