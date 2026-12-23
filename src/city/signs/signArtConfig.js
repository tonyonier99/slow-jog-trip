// 規則見 docs/技術規範.md 第 9 節第 201 條（招牌圖集的格子、做舊與夜晚亮度）。
const list = (...items) => Object.freeze(items);
const spec = (value) => Object.freeze(value);
const group = (columns, rows, cell, top) => spec({ columns, rows, cell: list(...cell), top });

export const SHEET = spec({
  base: 4096,
  size: spec({ high: 4096, low: 2048 }),
  bleed: 4,
  anisotropy: 8,
  groups: spec({
    boards: group(4, 8, [1024, 208], 0),
    long: group(2, 2, [2048, 256], 1664),
    small: group(8, 4, [512, 128], 2176),
    blades: group(21, 1, [192, 768], 2688),
    posters: group(16, 1, [256, 384], 3456),
    strips: group(4, 1, [1024, 96], 3840),
    plates: group(16, 1, [256, 128], 3952),
  }),
});

export const FOOD = spec({ file: "food.jpg", cell: 256, order: list("chicken", "noodle", "rice", "beef", "tea", "ice") });

export const BUILD = spec({
  rim: 0.045,
  seamEvery: 420,
  ribEvery: 26,
  plank: 70,
  panelEvery: 300,
  extrude: 7,
  shadowBlur: 9,
  ledRows: 22,
  foldEvery: 74,
  eyelet: 5,
  slats: 30,
});

export const WEAR = spec({
  fade: 0.26,
  fadeTone: "214, 208, 190",
  dust: 0.42,
  dustTone: "74, 62, 44",
  streaks: 46,
  streakAlpha: 0.2,
  rust: 0.75,
  rustTone: "112, 58, 24",
  rustSpots: 26,
  peelFrom: 0.72,
  peel: 0.16,
  edge: 0.16,
});

export const LIGHT = spec({
  grid: list(48, 16),
  tube: spec({ low: 0.5, high: 1, width: 0.17, edge: 0.05, deadShare: 0.45, dead: 0.3 }),
  front: spec({ top: 0.34, bottom: 0.05 }),
  halo: spec({ base: 0.03, blur: 16, face: 0.92 }),
  modes: spec({ lightbox: "tube", letters: "halo", metal: "halo", tin: "front", wood: "front", cloth: "front", board: "front", paper: "none", chalk: "front", glass: "none", spray: "none", enamel: "none", led: "text", curtain: "none", shutter: "none" }),
});

export const SIGN_GLOW = spec({ level: 2.3 });
