// 規則見 docs/技術規範.md 第 9 節第 89 條（逢甲 8 棟教學大樓的立體細節）。
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" && !Array.isArray(item) ? Object.freeze(item) : item)));
const pair = (a, b) => Object.freeze([a, b]);
const at = (x, z) => Object.freeze([x, z]);
const storeyTops = (count, first, offset) => Object.freeze(Array.from({ length: count }, (_, index) => (first + index) * 3.2 + offset));

const C = Object.freeze({
  steel: 0xc8cdd0, darkSteel: 0x3c4043, step: 0xb5b3ad, ramp: 0xb9b8b2, tank: 0xc3c7c9, tankLeg: 0x6d7072,
  brick: 0xa4473c, canopyDark: 0x45494c, canopyGrey: 0xa9aaa5, white: 0xe7e5df, sill: 0xf1eee6, cream: 0xe9e6dc, engLedge: 0xcfcabd,
  frame: 0xb4b5b0, glass: 0x5c6870, civilLedge: 0xc9c8c2, xuesiStep: 0xb2aca2, podium: 0x9d9c97,
});

const RAIL = Object.freeze({ height: 0.9, every: 1.5, post: 0.05, bar: 0.05, inset: 0.08, color: C.steel });

const tank = (near, s, t, y, size = pair(2.4, 1.5)) => ({ kind: "tank", near, span: pair(s, s), t, y, size: Object.freeze([size[0], size[1], size[0]]), legs: 0.7, leg: 0.14, color: C.tank, legColor: C.tankLeg, fullOnly: true });
const steps = (near, span, count, from, run = 0.34) => ({ kind: "steps", near, span, count, rise: 0.15, run, from, color: C.step });
const handrails = (near, span, count, from, shares, run = 0.34) => ({ kind: "rails", near, span, at: list(...shares), count, rise: 0.15, run, from, height: RAIL.height, bar: RAIL.bar, post: RAIL.post, color: C.steel });
const ramp = (near, span, rise, reach) => ({ kind: "ramp", near, span, rise, out: reach, color: C.ramp, rail: RAIL });
const panel = (near, span, y, reach, color, extra = {}) => ({ kind: "panel", near, span, y, out: reach, color, ...extra });
// 見 docs/技術規範.md 第 9 節第 93 條「入口雨遮」：入口雨遮與柱照實際公尺（一層高），不跟樓高換算。
const canopy = (near, span, y, reach, color) => panel(near, span, y, reach, color, { fixed: true });

// 見 docs/技術規範.md 第 9 節第 89 條「土木水利館北面」。
const CIVIL_N = at(-237.6, -26.0);
export const CIVIL_EXTRA = list(
  { kind: "ledges", near: CIVIL_N, span: pair(-21.6, -3.2), levels: storeyTops(4, 1, -0.3), thick: 0.16, out: pair(0, 0.9), color: C.civilLedge, fullOnly: true },
  { kind: "ledges", near: CIVIL_N, span: pair(3.2, 21.7), levels: storeyTops(4, 1, -0.3), thick: 0.16, out: pair(0, 0.9), color: C.civilLedge, fullOnly: true },
  canopy(CIVIL_N, pair(-3.8, 3.8), pair(3.0, 3.28), pair(1.4, 3.6), C.civilLedge),
  steps(CIVIL_N, pair(-2.8, 2.8), 3, 1.4),
  tank(CIVIL_N, 12, -6, 16),
  tank(CIVIL_N, -14, -7, 16),
);

// 見 docs/技術規範.md 第 9 節第 89 條「學思樓」。
const XUESI_FLOORS = 11;
const XUESI_E = at(-238.7, -65.9);
const XUESI_SOUTH = list(at(-231.7, -73.75), at(-221.7, -74.1), at(-209.4, -74.5));
const XUESI_LENGTH = Object.freeze([12.6, 7.2, 17.3]);
const XUESI_END = at(-200.9, -83.2);
const xuesiGuard = (near, index) => ({ kind: "guard", near, span: pair(-XUESI_LENGTH[index] / 2, XUESI_LENGTH[index] / 2), levels: storeyTops(XUESI_FLOORS, 1, 0.32), t: 1.08, height: 1.1, bar: 0.05, post: 0.05, every: 1.6, mid: 0.5, color: C.steel, fullOnly: true });
const xuesiStruts = Object.freeze(storeyTops(XUESI_FLOORS, 1, 0.32).flatMap((y) => [0.3, 8.8].map((s) => Object.freeze({ from: Object.freeze([s, y, 1.1]), to: Object.freeze([s, y - 2.6, 0.05]) }))));
export const XUESI_EXTRA = list(
  ...XUESI_SOUTH.map(xuesiGuard),
  { kind: "struts", near: XUESI_END, span: pair(-4.55, 4.55), struts: xuesiStruts, size: 0.16, color: C.darkSteel, fullOnly: true },
  tank(at(-230, -84), 0, -6, 38.4),
);

// 見 docs/技術規範.md 第 9 節第 90 條「學思樓分段」：南翼三段，東面大台階掛在北段（第 95 條改，原本中段），每段屋頂南緣一道欄杆。
const XUESI_TERRACE = Object.freeze({ inset: 0.35, height: 1.1, every: 1.6, half: 5.2 });
export const XUESI_STEPS_EXTRA = list({ kind: "steps", near: XUESI_E, span: pair(-8, 8), count: 10, rise: 0.15, run: 0.4, from: 0, color: C.xuesiStep });
export const xuesiTerrace = (south, levels, half = XUESI_TERRACE.half) =>
  list({ kind: "guard", near: south, span: pair(-half, half), levels: list(levels * 3.2), t: -XUESI_TERRACE.inset, height: XUESI_TERRACE.height, bar: 0.05, post: 0.05, every: XUESI_TERRACE.every, mid: 0.5, color: C.steel, fullOnly: true });

// 見 docs/技術規範.md 第 9 節第 89 條「理學大樓西側」。
const SCI_W = at(-190.8, -10.9);
const SCI_FINS = at(-184.4, 4.5);
const SCI_N = at(-134.7, -32.2);
export const SCIENCE_EXTRA = list(
  canopy(SCI_W, pair(-7, -1), pair(3.0, 3.3), pair(0, 2.8), C.canopyDark),
  canopy(SCI_W, pair(-7, -1), pair(2.85, 3.42), pair(2.7, 2.85), C.canopyDark),
  panel(SCI_W, pair(-7, -1), pair(0, 0.45), pair(0, 2.6), C.podium),
  steps(SCI_W, pair(-6.5, -1.5), 3, 2.6),
  ramp(SCI_W, pair(-1, 8), pair(0.45, 0), pair(0, 1.5)),
  { kind: "piers", near: SCI_FINS, span: pair(-5.5, 5.5), y: pair(3.2, 16), every: 0.9, width: 0.12, out: 0.75, color: C.cream },
  tank(SCI_N, 4, -6, 16),
  tank(SCI_N, -20, -6, 16),
);

// 見 docs/技術規範.md 第 9 節第 89 條「忠勤樓」。
const ZQ_FRONT = at(-225, 208.4);
export const ZHONGQIN_EXTRA = list(
  handrails(ZQ_FRONT, pair(-7, 7), 6, 5.0, [0.02, 0.5, 0.98], 0.36),
  tank(at(-251, 208.9), 0, -5, 22.4),
  tank(at(-199, 207.8), 0, -5, 22.4),
);

// 見 docs/技術規範.md 第 9 節第 89 條「行政二館東面」。
const ANNEX_E = at(-136.7, 270.9);
export const ANNEX_EXTRA = list(
  canopy(ANNEX_E, pair(-2.2, 2.2), pair(2.8, 3.0), pair(0, 1.6), C.canopyGrey),
  steps(ANNEX_E, pair(-1.8, 1.8), 2, 0),
  tank(ANNEX_E, 6, -8, 12.8),
);

// 見 docs/技術規範.md 第 9 節第 89 條「人文社會館北入口」。
const HUM_N = at(10, 112.4);
export const HUMANITIES_EXTRA = list(
  panel(HUM_N, pair(-9, -3.3), pair(0, 0.75), pair(0, 2.6), C.brick),
  panel(HUM_N, pair(3.3, 9), pair(0, 0.75), pair(0, 2.6), C.brick),
  panel(HUM_N, pair(-3.3, 3.3), pair(0, 0.75), pair(0, 2.6), C.podium),
  panel(HUM_N, pair(-9.05, 9.05), pair(0.75, 0.79), pair(0, 2.65), C.podium),
  steps(HUM_N, pair(-3.2, 3.2), 5, 2.6, 0.32),
  handrails(HUM_N, pair(-3.2, 3.2), 5, 2.6, [0.03, 0.97], 0.32),
  { kind: "guard", near: HUM_N, span: pair(-9, -3.4), levels: list(0.75), t: 2.5, height: 1.1, bar: 0.05, post: 0.05, every: 1.4, mid: 0.5, color: C.steel },
  { kind: "guard", near: HUM_N, span: pair(3.4, 9), levels: list(0.75), t: 2.5, height: 1.1, bar: 0.05, post: 0.05, every: 1.4, mid: 0.5, color: C.steel },
  tank(HUM_N, -12, -7, 12.8),
);

// 見 docs/技術規範.md 第 9 節第 89 條「工學館東面」。
const ENG_E = at(-90.7, 176.3);
export const ENGINEERING_EXTRA = list(
  canopy(ENG_E, pair(-4.5, 4.5), pair(2.8, 3.05), pair(0, 3.2), C.sill),
  canopy(ENG_E, pair(-4.4, -4.1), pair(0, 2.8), pair(2.8, 3.1), C.sill),
  canopy(ENG_E, pair(4.1, 4.4), pair(0, 2.8), pair(2.8, 3.1), C.sill),
  steps(ENG_E, pair(-3.5, 3.5), 3, 0, 0.35),
  { kind: "ledges", near: ENG_E, span: pair(-25, -5), levels: storeyTops(5, 0, 2.75), thick: 0.12, out: pair(0, 0.6), color: C.engLedge },
  { kind: "ledges", near: ENG_E, span: pair(5, 25), levels: storeyTops(5, 0, 2.75), thick: 0.12, out: pair(0, 0.6), color: C.engLedge },
  tank(ENG_E, -10, -10, 16),
  tank(ENG_E, 14, -12, 16),
);

// 見 docs/技術規範.md 第 9 節第 89 條「資訊電機館」。
const EE_W = at(-13.1, 168);
const EE_E = at(90.6, 177.8);
const EE_S = at(41.2, 198.2);
export const EE_EXTRA = list(
  panel(EE_W, pair(-3.8, 3.8), pair(0, 0.75), pair(0, 2.2), C.podium),
  steps(EE_W, pair(-3.2, 3.2), 5, 2.2, 0.32),
  handrails(EE_W, pair(-3.2, 3.2), 5, 2.2, [0.03, 0.97], 0.32),
  ramp(EE_W, pair(3.8, 11.8), pair(0.75, 0), pair(0, 1.5)),
  canopy(EE_E, pair(-4, 4), pair(2.95, 3.25), pair(0, 3.2), C.canopyGrey),
  canopy(EE_E, pair(-3.9, -3.6), pair(0, 2.95), pair(2.8, 3.1), C.canopyGrey),
  canopy(EE_E, pair(3.6, 3.9), pair(0, 2.95), pair(2.8, 3.1), C.canopyGrey),
  steps(EE_E, pair(-3, 3), 3, 0),
  panel(EE_E, pair(-17, -12), pair(0, 21.4), pair(0, 1.6), C.frame),
  { kind: "grid", near: EE_E, span: pair(-15, -14), y: pair(1.5, 19), out: pair(1.6, 1.66), glass: C.glass, barColor: C.frame, bar: 0.08, cols: 1, rows: 6 },
  panel(EE_S, pair(-49, 49), pair(18.3, 18.5), pair(0, 1.3), C.white),
  tank(EE_S, -30, -8, 19.2),
  tank(EE_S, 20, -10, 19.2),
);
