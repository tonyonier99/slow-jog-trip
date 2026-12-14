// 出處：docs/技術規範.md 第 9 節（操場周邊建築）。
export const DRESS = Object.freeze({
  wall: "white_stucco_02",
  band: Object.freeze({ height: 0.24, above: 0.02, out: 0.12, minEdge: 4, shade: 0.9 }),
  coping: Object.freeze({ height: 0.14, out: 0.07, back: 0.3, shade: 1.06 }),
  roofHouse: Object.freeze({ minLevels: 3, minArea: 150, size: Object.freeze([4.2, 3.4]), height: 3, shade: 0.97, lip: 0.12 }),
  tank: Object.freeze({ size: Object.freeze([1.3, 1.5]), height: 1.5, color: 0xc4c8cb, legs: 0.5, share: 0.8, stand: Object.freeze({ long: 2 / 3, wide: 0.5, shade: 0.6 }) }),
  condensers: Object.freeze({ count: Object.freeze([1, 4]), size: Object.freeze([0.9, 0.7, 0.4]), color: 0xd9dad6, inset: 1.2, along: Object.freeze([0.2, 0.8]) }),
  corridor: Object.freeze({ uses: Object.freeze(["school", "university", "library"]), minEdge: 18, minLevels: 2, depth: 1.7, slab: 0.2, rail: 1.1, rim: 0.12, shade: 0.82 }),
  shade: Object.freeze({ minEdge: 8, depth: 0.55, thick: 0.12, above: 2.7 }),
  canopy: Object.freeze({ height: 2.75, thick: 0.12, depth: 0.95, margin: 0.6, minEdge: 3, shade: 0.75, share: 0.7 }),
});
