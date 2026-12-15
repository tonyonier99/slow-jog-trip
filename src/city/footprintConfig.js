// 規則見 docs/技術規範.md 第 9 節第 40 條（政府建物外框併進場地平面圖）。
export const FOOTPRINTS = Object.freeze({
  file: "buildings_gov.json",
  simplify: 0.6,
  minArea: 6,
  beyond: 16,
  sample: 1,
  overlapShare: 0.3,
  fixtureShare: 0.05,
  roadStep: 1,
  coverLevels: 1,
  levelsShare: 0.5,
  campusUse: "university",
  uses: Object.freeze({ 1: "house", 2: "house", 3: "terrace", 4: "apartments", 5: "apartments", 6: "tower" }),
  fallbackUse: "house",
  shed: Object.freeze({ frame: 3, maxLevels: 2, use: "shed" }),
  merge: Object.freeze({ snap: 0.2, areaSlack: 0.03, minWall: 2, uses: Object.freeze(["house", "terrace", "apartments"]), maxLevels: 5, maxUnits: 6 }),
  credit: "臺中市政府數位發展局「臺中市建物GIS圖資(114年版本_最新版)」（政府資料開放授權條款第1版）",
});

// 規則見 docs/技術規範.md 第 9 節第 45 條（各場地補充外框用哪份資料）。
export const FOOTPRINT_SOURCES = Object.freeze({
  fengchia: Object.freeze({ file: FOOTPRINTS.file, tag: "gov" }),
  meilun: Object.freeze({ file: "buildings_overture.json", tag: "overture" }),
});
