export function createBoxIndex(cell) {
  const cells = new Map();
  const keyOf = (cx, cz) => `${cx},${cz}`;
  const cellOf = (value) => Math.floor(value / cell);
  return {
    add(minX, minZ, maxX, maxZ, item) {
      for (let cx = cellOf(minX); cx <= cellOf(maxX); cx += 1) {
        for (let cz = cellOf(minZ); cz <= cellOf(maxZ); cz += 1) {
          const key = keyOf(cx, cz);
          if (!cells.has(key)) cells.set(key, []);
          cells.get(key).push(item);
        }
      }
    },
    at: (x, z) => cells.get(keyOf(cellOf(x), cellOf(z))) ?? [],
  };
}

// 規則見 docs/技術規範.md 第 9 節第 195 條「載入」：一批固定的外框先分格，問某一點時只查那一格的外框。
export function insideAny(rings, cell, inside) {
  const index = createBoxIndex(cell);
  rings.forEach((ring) => addRing(index, ring));
  return (x, z) => index.at(x, z).some((ring) => inside(x, z, ring));
}

export function addRing(index, ring, pad = 0) {
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  index.add(Math.min(...xs) - pad, Math.min(...zs) - pad, Math.max(...xs) + pad, Math.max(...zs) + pad, ring);
}
