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

export function addRing(index, ring, pad = 0) {
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  index.add(Math.min(...xs) - pad, Math.min(...zs) - pad, Math.max(...xs) + pad, Math.max(...zs) + pad, ring);
}
