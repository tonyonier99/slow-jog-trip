const span = (from, to) => Object.freeze([from, to]);

// 見 docs/技術規範.md 第 9 節第 171 條「第三輪：藤架與廣場」（H04、H12；高度由 H12 反推）。
export const PERGOLA = Object.freeze({
  depth: 2.8,
  height: 3.3,
  postEvery: 3.2,
  post: 0.18,
  wood: "pergolaWood",
  rail: Object.freeze({ y: 2.2, size: span(0.12, 0.3) }),
  top: Object.freeze({ size: span(0.12, 0.2) }),
  rafter: Object.freeze({ every: 0.8, size: span(0.08, 0.14), over: 0.5 }),
  vines: Object.freeze({ style: "pergola", view: 130, box: Object.freeze({ width: 3.3, height: 0.5, lift: 3.3 }) }),
  stop: 0.25,
});

// 藤架後面那條白色拱廊（H03、H04、H12；開間與高度推測）。
export const CORRIDOR = Object.freeze({ depth: 2.6, height: 3.5, bay: 2.7, pier: 0.32, thick: 0.3, crown: 3.1, segments: 6, lowSegments: 3, roof: Object.freeze({ out: 0.4, thick: 0.18, material: "hotelSash" }), back: Object.freeze({ height: 3.4, material: "hallCream" }), material: "hallWhite" });

export const PLAZA_LAMP = Object.freeze({ height: 3.4, radius: 0.05, foot: Object.freeze([0.16, 0.5]), head: Object.freeze([0.3, 0.42]), material: "lampBlack", stop: 0.2 });
