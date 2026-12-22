// 規則見 docs/技術規範.md 第 9 節第 186 條「樓前」：資電館四周的樹、綠籬、草地、斑馬線（世界座標，位置由 B07、B08、B09、A48 的像素方向換算）。
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const ring = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));
const GREEN = 0x3f6126;
const RED = 0x7d3b2b;

export const EECS_GROUNDS = Object.freeze({
  view: 120,
  hedge: Object.freeze({
    low: Object.freeze({ box: Object.freeze({ width: 1.0, height: 0.6 }), tint: GREEN, lines: list([at(94.0, 160.0), at(94.1, 168.8)], [at(94.2, 176.6), at(94.5, 197.6)], [at(92.0, 176.6), at(92.1, 196.8)]) }),
    bush: Object.freeze({ box: Object.freeze({ width: 1.3, height: 0.95 }), tint: GREEN, lines: list([at(66.4, 154.3), at(69.0, 154.3)], [at(60.4, 153.9), at(62.6, 153.8)]) }),
    vine: Object.freeze({ box: Object.freeze({ width: 0.34, height: 3.5 }), tint: GREEN, lines: list([at(13.0, 157.55), at(19.5, 157.45)], [at(22.2, 157.4), at(24.4, 157.37)], [at(28.0, 157.3), at(29.4, 157.28)]) }),
    red: Object.freeze({ box: Object.freeze({ width: 1.0, height: 0.55 }), tint: RED, lines: list([at(12.4, 156.2), at(34.4, 155.9)]) }),
  }),
  eastTrees: list(
    { free: true, at: at(97.4, 158.4), kit: "canopy", scale: 1.0, squash: 0.5, stake: true },
    { free: true, at: at(97.4, 167.0), kit: "canopy", scale: 1.05, squash: 0.5, stake: true },
    { free: true, at: at(97.4, 182.6), kit: "canopy", scale: 1.1, squash: 0.5, stake: true },
    { free: true, at: at(97.4, 191.0), kit: "canopy", scale: 0.95, squash: 0.5, stake: true },
  ),
  trees: list(
    { free: true, at: at(46.6, 154.6), kit: "spread", scale: 1.25, dim: 0.85 },
    { free: true, at: at(43.9, 155.6), kit: "spread", scale: 0.95, dim: 0.85 },
    { free: true, at: at(43.2, 201.2), kit: "canopy", scale: 1.75, squash: 0.5, dim: 0.85 },
    { free: true, at: at(48.0, 201.4), kit: "canopy", scale: 1.6, squash: 0.5, dim: 0.85 },
    { free: true, at: at(37.4, 201.8), kit: "canopy", scale: 1.8, squash: 0.6, dim: 0.85 },
    { free: true, at: at(81.6, 200.8), kit: "canopy", scale: 1.75, squash: 0.52, dim: 0.85 },
    { free: true, at: at(86.4, 214.5), kit: "banyan", scale: 1.9, dim: 0.62 },
    { free: true, at: at(23.2, 215.6), kit: "banyan", scale: 1.8, dim: 0.62 },
  ),
  // 圖資公園自動種的與第 113 條補的榕樹，B09（2025）、B78（2026）這一段是空草坪。
  treeSkip: list(...[[33.9, 217.9], [38.4, 213.4], [45.5, 215], [57.5, 215.5], [60.5, 216.3], [69.6, 220.7], [72, 213.6], [78.1, 220.7]].map((spot) => ({ at: Object.freeze(spot), radius: 1 }))),
  lawns: list(
    { name: "資電南面草帶", ring: ring([-4, 196.4], [20.2, 196.1], [20.2, 201.2], [-4, 201.6]) },
    { name: "資電南面草帶東", ring: ring([37.4, 196.0], [89.8, 195.2], [89.8, 200.4], [37.4, 201.0]) },
    { name: "資電東面草帶", ring: ring([91.4, 159.2], [94.9, 159.2], [95.0, 169.0], [91.4, 169.0]) },
    { name: "資電東面草帶南", ring: ring([91.4, 176.4], [95.2, 176.4], [95.4, 198.2], [91.4, 198.2]) },
  ),
  paintSkip: list([88, 156, 95, 200]),
  crosswalk: Object.freeze({ x: Object.freeze([37.6, 42.8]), from: 145.6, count: 5, every: 1.15, width: 0.5, thick: 0.055 }),
  bowls: list({ at: at(34.6, 152.4), radius: 0.72, height: 0.82 }, { at: at(32.3, 152.0), radius: 0.74, height: 0.8 }, { at: at(47.4, 152.4), radius: 0.55, height: 0.85 }, { at: at(65.6, 153.2), radius: 0.62, height: 0.8 }),
  table: Object.freeze({ at: at(51.8, 153.9), top: Object.freeze([1.9, 0.75]), height: 0.76, bench: Object.freeze([0.3, 0.45]), gap: 0.62, thick: 0.06 }),
});
