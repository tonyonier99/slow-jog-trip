// 規則見 docs/技術規範.md 第 9 節第 180 條（逢甲圖書館本體與貼身地面）：只放數字，零件在 libraryHallModels.js、libraryEastFace.js。
// span 以 near 點為 0，正值是「面對這一面時的右手邊」（西面朝南、東面朝北）；out 往外為正；高度一律實際公尺（fixed）。
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" && !Array.isArray(item) ? Object.freeze(item) : item)));

const COLORS = Object.freeze({
  white: 0xe9e8e3, step: 0xa9a8a3, podium: 0x9d9c97, rail: 0xc8cdd0, door: 0x353d43, doorBar: 0xa3a7a8, post: 0x7e4a3c,
  canopy: 0x4b5055, canopyEdge: 0x5d6267, roof: 0xf3f4f0, plant: 0x9d9c97, plantRoom: 0x9a9c9a, 
  banner: 0x3e9a9a, glass: 0x5f7682,
});

export const LIBRARY_HALL = Object.freeze({
  colors: COLORS,
  brimThick: 0.6,
  west: Object.freeze({
    near: pair(-52, 250),
    wallX: -52.0,
    landing: Object.freeze({ top: 2.25, out: pair(0, 3.6), half: 5.6 }),
    stair: Object.freeze({ half: 5.0, count: 15, rise: 0.15, run: 0.3, rails: list(0.02, 0.5, 0.98), railHeight: 0.9 }),
    cheeks: list({ out: pair(3.6, 5.85), top: 1.5 }, { out: pair(5.85, 8.1), top: 0.75 }),
    wall: Object.freeze({ span: pair(-10.1, -5.6), y: pair(0, 15.0), out: pair(0, 1.0) }),
    pier: Object.freeze({ span: pair(5.6, 6.2), y: pair(0, 15.0), out: pair(0, 0.9) }),
    banner: Object.freeze({ span: pair(6.0, 8.9), y: pair(2.0, 14.0), out: pair(1.0, 1.06) }),
    door: Object.freeze({ span: pair(-3.4, 3.4), y: pair(2.25, 5.4), out: pair(0.17, 0.24), cols: 4 }),
    posts: Object.freeze({ at: list(-2.2, 2.0), size: 0.45, y: pair(2.25, 5.4), out: pair(1.2, 1.65) }),
    canopy: Object.freeze({ span: pair(-6.3, 6.0), profile: list(pair(0, 7.0), pair(0.25, 7.45), pair(0.5, 7.6), pair(0.75, 7.45), pair(1, 7.0)), depth: 3.4, thick: 0.3, edge: Object.freeze({ out: 0.08, thick: 0.35 }) }),
    planters: list({ span: pair(-10.1, -5.6), out: pair(1.0, 4.6), top: 1.6 }, { span: pair(5.6, 9.4), out: pair(0.9, 4.6), top: 1.6 }),
    well: Object.freeze({ span: pair(-27.5, -10.6), out: pair(2.6, 2.85), curb: 0.45, rail: 1.0, every: 1.6 }),
    roof: Object.freeze({ span: pair(-10.1, 8.4), y: pair(14.8, 18.6), out: pair(-14, 1.0) }),
    brim: Object.freeze({ out: 1.8, nears: list(pair(-52.1, 238), pair(-51.85, 259), pair(-51.75, 271)) }),
  }),
});
