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
