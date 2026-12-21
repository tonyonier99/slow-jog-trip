// 規則見 docs/技術規範.md 第 9 節第 89 條（逢甲 8 棟教學大樓的立體細節）。
import { RAMP_RAIL_BARS } from "./campusMassConfig.js";
import { ZQ_STAIR } from "./campusModelConfig.js";
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" && !Array.isArray(item) ? Object.freeze(item) : item)));
const pair = (a, b) => Object.freeze([a, b]);
const at = (x, z) => Object.freeze([x, z]);
const storeyTops = (count, first, offset) => Object.freeze(Array.from({ length: count }, (_, index) => (first + index) * 3.2 + offset));

const C = Object.freeze({
  steel: 0xc8cdd0, darkSteel: 0x3c4043, step: 0xb5b3ad, ramp: 0xb9b8b2, tank: 0xc3c7c9, tankLeg: 0x6d7072,
  brick: 0xa4473c, canopyDark: 0x45494c, canopyGrey: 0xa9aaa5, white: 0xe7e5df, sill: 0xf1eee6, cream: 0xe9e6dc, engLedge: 0xcfcabd,
  frame: 0xb4b5b0, glass: 0x5c6870, civilLedge: 0xc9c8c2, xuesiStep: 0xb2aca2, podium: 0x9d9c97,
  // 見 docs/技術規範.md 第 9 節第 133 條「立面逐棟」：理學西面入口雨遮照 R16 是木褐色（原本深灰）。
  sciCanopy: 0x7a5b40,
});

const RAIL = Object.freeze({ height: 0.9, every: 1.5, post: 0.05, bar: 0.05, inset: 0.08, color: C.steel });
const RAMP_RAIL = Object.freeze({ ...RAIL, bars: RAMP_RAIL_BARS });

const tank = (near, s, t, y, size = pair(2.4, 1.5)) => ({ kind: "tank", near, span: pair(s, s), t, y, size: Object.freeze([size[0], size[1], size[0]]), legs: 0.7, leg: 0.14, color: C.tank, legColor: C.tankLeg, fullOnly: true });
const steps = (near, span, count, from, run = 0.34) => ({ kind: "steps", near, span, count, rise: 0.15, run, from, color: C.step });
const handrails = (near, span, count, from, shares, run = 0.34) => ({ kind: "rails", near, span, at: list(...shares), count, rise: 0.15, run, from, height: RAIL.height, bar: RAIL.bar, post: RAIL.post, color: C.steel });
const ramp = (near, span, rise, reach) => ({ kind: "ramp", near, span, rise, out: reach, color: C.ramp, rail: RAMP_RAIL });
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
// 見 docs/技術規範.md 第 9 節第 145 條「學思樓字牆」：R01、R02 東面台階左上（南段）一整塊沒有窗的清水混凝土實牆，「學思樓」直書掛在上面。
const XUESI_NAME_WALL = Object.freeze({ span: pair(-8.4, -1.2), y: pair(1.5, 28.8), out: pair(0, 1.4), color: 0xbdb7aa });
// 見 docs/技術規範.md 第 9 節第 154 條「台階級深」：10 級×0.40 改×0.30，下緣（離牆 4.0）不動，門前平台 1.0。
const XUESI_STAIR = Object.freeze({ count: 10, rise: 0.15, run: 0.3, landing: 1.0 });
export const XUESI_STEPS_EXTRA = list(
  panel(XUESI_E, pair(-8, 8), pair(0, XUESI_STAIR.rise * XUESI_STAIR.count), pair(0, XUESI_STAIR.landing), C.xuesiStep),
  { kind: "steps", near: XUESI_E, span: pair(-8, 8), count: XUESI_STAIR.count, rise: XUESI_STAIR.rise, run: XUESI_STAIR.run, from: XUESI_STAIR.landing, color: C.xuesiStep },
  panel(XUESI_E, XUESI_NAME_WALL.span, XUESI_NAME_WALL.y, XUESI_NAME_WALL.out, XUESI_NAME_WALL.color),
);
export const xuesiTerrace = (south, levels, half = XUESI_TERRACE.half) =>
  list({ kind: "guard", near: south, span: pair(-half, half), levels: list(levels * 3.2), t: -XUESI_TERRACE.inset, height: XUESI_TERRACE.height, bar: 0.05, post: 0.05, every: XUESI_TERRACE.every, mid: 0.5, color: C.steel, fullOnly: true });

// 見 docs/技術規範.md 第 9 節第 89 條「理學大樓西側」。
const SCI_W = at(-190.8, -10.9);
const SCI_FINS = at(-184.4, 4.5);
const SCI_N = at(-134.7, -32.2);
const SCI_SOUTH = Object.freeze({ near: at(-160, 10.15), span: pair(-24, 24), every: 1.8, width: 0.16, out: 0.6 });
export const SCIENCE_EXTRA = list(
  canopy(SCI_W, pair(-7, -1), pair(3.0, 3.3), pair(0, 2.8), C.sciCanopy),
  canopy(SCI_W, pair(-7, -1), pair(2.85, 3.42), pair(2.7, 2.85), C.sciCanopy),
  panel(SCI_W, pair(-7, -1), pair(0, 0.45), pair(0, 2.6), C.podium),
  steps(SCI_W, pair(-6.5, -1.5), 3, 2.6),
  // 見 docs/技術規範.md 第 9 節第 145 條「階梯側牆」：巡查 f22 三階台階兩端露空，補到最外一階的側牆。
  ...[pair(-7, -6.5), pair(-1.5, -1)].map((span) => panel(SCI_W, span, pair(0, 0.45), pair(2.6, 3.62), C.podium)),
  ramp(SCI_W, pair(-1, 8), pair(0.45, 0), pair(0, 1.5)),
  { kind: "piers", near: SCI_FINS, span: pair(-5.5, 5.5), y: pair(3.2, 16), every: 0.9, width: 0.12, out: 0.75, color: C.cream },
  // 見 docs/技術規範.md 第 9 節第 156 條「理學南面直鰭」：B54 南面二樓以上一整排白色直鰭（間距推測）。
  { kind: "piers", near: SCI_SOUTH.near, span: SCI_SOUTH.span, y: pair(3.2, 16), every: SCI_SOUTH.every, width: SCI_SOUTH.width, out: SCI_SOUTH.out, color: C.cream },
  tank(SCI_N, 4, -6, 16),
  tank(SCI_N, -20, -6, 16),
);

// 見 docs/技術規範.md 第 9 節第 89 條「忠勤樓」。
const ZQ_FRONT = at(-225, 208.4);
export const ZHONGQIN_EXTRA = list(
  handrails(ZQ_FRONT, pair(-7, 7), 6, ZQ_STAIR.from, [0.02, 0.5, 0.98], ZQ_STAIR.run),
  tank(at(-251, 208.9), 0, -5, 22.4),
  tank(at(-199, 207.8), 0, -5, 22.4),
);

// 見 docs/技術規範.md 第 9 節第 89 條「行政二館東面」。
const ANNEX_E = at(-133.2, 266.4);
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
// 見 docs/技術規範.md 第 9 節第 149 條「工學館入口雨遮」：B35 入口是白色懸挑雨遮，靠牆上斜撐撐住、前面沒有落地柱（位置照原本門口）。
// 第 154 條「工學館雨遮下鏡頭穿模」：斜撐原本在雨遮下面（牆 1.5 公尺→前緣 2.78），第三人稱鏡頭貼牆時整根橫在畫面前；改成雨遮上方的斜拉桿（牆 4.4→前緣頂 3.05，推測）。
const ENG_STRUT = Object.freeze({ spots: list(-3.6, -1.2, 1.2, 3.6), wall: 4.4, tip: 3.05, reach: 2.9, size: 0.08 });
const ENG_EAST = Object.freeze({ wingStoreys: 4, mainStoreys: 5, mainFrom: 12.8, wingRoof: 12.8 });
const engLedges = (span, count) => ({ kind: "ledges", near: ENG_E, span, levels: storeyTops(count, 0, 2.75), thick: 0.12, out: pair(0, 0.6), color: C.engLedge });
const engStruts = () => list(...ENG_STRUT.spots.map((s) => ({ from: list(s, ENG_STRUT.wall, 0.05), to: list(s, ENG_STRUT.tip, ENG_STRUT.reach) })));
export const ENGINEERING_EXTRA = list(
  canopy(ENG_E, pair(-4.5, 4.5), pair(2.8, 3.05), pair(0, 3.2), C.sill),
  canopy(ENG_E, pair(-4.5, 4.5), pair(2.72, 2.8), pair(0.3, 3.2), C.white),
  { kind: "struts", near: ENG_E, span: pair(0, 0), struts: engStruts(), size: ENG_STRUT.size, color: C.sill, fixed: true },
  steps(ENG_E, pair(-3.5, 3.5), 3, 0, 0.35),
  // 見 docs/技術規範.md 第 9 節第 151 條「工學館東翼頂」：東翼四層（屋頂 15 公尺）、只有南端併進五層主段，五層的線腳、水塔、落水管不能浮在四層屋頂上。
  engLedges(pair(-25, -ENG_EAST.mainFrom), ENG_EAST.mainStoreys),
  engLedges(pair(-ENG_EAST.mainFrom, -5), ENG_EAST.wingStoreys),
  engLedges(pair(5, 25), ENG_EAST.wingStoreys),
  tank(ENG_E, -10, -10, ENG_EAST.wingRoof),
  tank(ENG_E, 14, -12, ENG_EAST.wingRoof),
);

// 見 docs/技術規範.md 第 9 節第 89 條「資訊電機館」。
const EE_W = at(-13.1, 168);
const EE_E = at(90.6, 177.8);
const EE_S = at(41.2, 198.2);
export const EE_EXTRA = list(
  panel(EE_W, pair(-3.8, 3.8), pair(0, 0.75), pair(0, 2.2), C.podium),
  steps(EE_W, pair(-3.2, 3.2), 5, 2.2, 0.32),
  handrails(EE_W, pair(-3.2, 3.2), 5, 2.2, [0.03, 0.97], 0.32),
  // 見 docs/技術規範.md 第 9 節第 133 條「坡道」：8 公尺爬 0.75（9.4%）加長到 9.2 公尺（8.2%），兩側扶手。
  { ...ramp(EE_W, pair(3.8, 13.0), pair(0.75, 0), pair(0, 1.5)), rail: Object.freeze({ ...RAMP_RAIL, both: true }) },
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

// 見 docs/技術規範.md 第 9 節第 101 條「立面元素」：照片有、遊戲原本沒有的凸出物（位置推測的在規範表裡註明）。
const F = Object.freeze({ arcade: 0xeeede8, plant: 0xd6d5cf, archFrame: 0xe9e8e2, bizLedge: 0xd2d1cb, bizRust: 0x8a4e3c, eeLedge: 0xd9d8d2, roseTile: 0x9a4a3a, porchPost: 0x3a3330 });
const plantRoom = (near, span, reach, roof, height = 2.8) => panel(near, span, pair(roof, roof + height), reach, F.plant, { fullOnly: true });
const slabLines = (near, span, count, color, reach = pair(0, 0.5)) => ({ kind: "ledges", near, span, levels: storeyTops(count, 1, -0.3), thick: 0.16, out: reach, color });
const BIZ_REACH = pair(0, 0.8);
const VAULT = Object.freeze({ spring: 2.9, radius: 1.5, reach: 2.4, post: 0.3 });
const vaults = (near, centres) => [
  ...centres.map((c) => ({ kind: "vault", near, span: pair(c - VAULT.radius, c + VAULT.radius), y: VAULT.spring, out: pair(0, VAULT.reach), sides: 10, color: F.arcade, fixed: true })),
  ...[...centres.map((c) => c - VAULT.radius), centres[centres.length - 1] + VAULT.radius].map((s) => canopy(near, pair(s - VAULT.post / 2, s + VAULT.post / 2), pair(0, VAULT.spring), pair(VAULT.reach - VAULT.post, VAULT.reach), F.arcade)),
];

const LANG_S = at(-217, 141.45);
export const LANGUAGE_EXTRA = list(...vaults(LANG_S, [-6.4, -3.2, 0, 3.2, 6.4]), plantRoom(LANG_S, pair(-14, -7), pair(-12, -6), 16), tank(LANG_S, 12, -8, 16));

const ARCH_W = at(-260.6, 140);
export const ARCH_EXTRA = list(
  panel(ARCH_W, pair(-3.4, -2.8), pair(0, 7.2), pair(0, 1.2), F.archFrame),
  panel(ARCH_W, pair(2.8, 3.4), pair(0, 7.2), pair(0, 1.2), F.archFrame),
  panel(ARCH_W, pair(-3.4, 3.4), pair(6.4, 7.2), pair(0, 1.2), F.archFrame),
  plantRoom(ARCH_W, pair(-4, 4), pair(-14, -7), 16),
);

const BIZ_N = at(58, 273.4);
const BIZ_NE = at(79, 272.3);
const BIZ_S = at(58.7, 303.25);
const BIZ_E = at(92.65, 292.5);
export const BUSINESS_EXTRA = list(
  slabLines(BIZ_N, pair(-12.5, 25), 10, F.bizLedge, BIZ_REACH),
  slabLines(BIZ_NE, pair(-8, 8), 10, F.bizLedge, BIZ_REACH),
  slabLines(BIZ_S, pair(-29.5, 14.5), 10, F.bizLedge, BIZ_REACH),
  slabLines(BIZ_S, pair(20, 34), 10, F.bizLedge, BIZ_REACH),
  panel(BIZ_E, pair(-9, 9), pair(34.6, 35.2), pair(0, 0.2), F.bizRust),
  plantRoom(BIZ_S, pair(-6, 6), pair(-20, -12), 35.2, 3.2),
  tank(BIZ_S, 12, -16, 35.2),
  tank(BIZ_S, -14, -14, 35.2),
);

const EE_SOUTH = at(41.2, 198.2);
export const EE_SLABS = list(slabLines(EE_SOUTH, pair(-49, 49), 5, F.eeLedge, pair(0, 0.45)));

const COMMS_N = at(64.5, 112.3);
export const COMMS_EXTRA = list(plantRoom(COMMS_N, pair(-18, -12), pair(-12, -6), 16), tank(COMMS_N, 10, -8, 16));

// 見 docs/技術規範.md 第 9 節第 104 條「立面元素補完」：頂層半圓拱窗用階梯方塊拼出拱頂（牆色底塊蓋住原本的方窗、外圈淺色框、內圈深色玻璃）；位置對齊立面著色器的窗格（邊長 41.7 公尺切 16 格，見 facadeLayout.js baysOf）。
const ARCH_WINDOW = Object.freeze({ sill: 7.36, top: 9.02, radius: 0.72, frame: 0.1, steps: 5, glass: 0x34393d, trim: 0xe7e4dd, patch: 0x8a6253, patchHalf: 0.9, patchOut: pair(0, 0.03), trimOut: pair(0, 0.05), out: pair(0, 0.07) });
const archShape = (near, centre, radius, spring, out, color) => [
  panel(near, pair(centre - radius, centre + radius), pair(ARCH_WINDOW.sill - (ARCH_WINDOW.radius + ARCH_WINDOW.frame - radius), spring), out, color),
  ...Array.from({ length: ARCH_WINDOW.steps }, (_, index) => {
    const [y0, y1] = [index, index + 1].map((step) => (step / ARCH_WINDOW.steps) * radius);
    const half = Math.sqrt(radius * radius - y0 * y0);
    return panel(near, pair(centre - half, centre + half), pair(spring + y0, spring + y1), out, color);
  }),
];
const archWindow = (near, centre) => {
  const { sill, top, radius, frame, glass, trim, patch, patchHalf, patchOut, trimOut, out } = ARCH_WINDOW;
  const spring = top - radius;
  return [
    panel(near, pair(centre - patchHalf, centre + patchHalf), pair(sill - frame, top + frame), patchOut, patch),
    ...archShape(near, centre, radius + frame, spring, trimOut, trim),
    ...archShape(near, centre, radius, spring, out, glass),
  ];
};
const INNO_BAYS = Object.freeze({ bay: 41.7 / 16, offset: 9.5, count: 16 });

const INNO_N = at(78, -110.75);
export const INNO_EXTRA = list(
  panel(INNO_N, pair(-2.25, 2.25), pair(3.0, 3.5), pair(0, 1.4), F.roseTile),
  panel(INNO_N, pair(-2.15, -2.05), pair(0, 3.0), pair(1.25, 1.35), F.porchPost),
  panel(INNO_N, pair(2.05, 2.15), pair(0, 3.0), pair(1.25, 1.35), F.porchPost),
  ...Array.from({ length: INNO_BAYS.count }, (_, index) => archWindow(INNO_N, (index + 0.5) * INNO_BAYS.bay - INNO_BAYS.offset)).flat(),
);

// 見 docs/技術規範.md 第 9 節第 104 條「立面元素補完」：電通北面西端的玻璃樓梯間（B26）、行政二館北面花磚牆（B61、B63，蓋在原本 blocks 的 screen 面前，把粗的方洞換成細格）、外牆落水管；位置推測。
const COMMS_STAIR = at(64.5, 112.3);
export const COMMS_STAIR_EXTRA = list(
  panel(COMMS_STAIR, pair(17.9, 23.1), pair(0, 16.4), pair(0, 0.5), C.frame),
  { kind: "grid", near: COMMS_STAIR, span: pair(18.2, 22.8), y: pair(0.4, 16), out: pair(0.5, 0.56), glass: C.glass, barColor: C.frame, bar: 0.08, cols: 2, rows: 10 },
);
const BREEZE = Object.freeze({ void: 0x3b3a36, block: 0xd9d5c9, bar: 0.11, cell: 0.4 });
const breezeWall = (near, span, y) => ({ kind: "grid", near, span, y, out: pair(0.5, 0.53), glass: BREEZE.void, barColor: BREEZE.block, bar: BREEZE.bar, cols: Math.round((span[1] - span[0]) / BREEZE.cell), rows: Math.round((y[1] - y[0]) / BREEZE.cell) });
const ANNEX_N = at(-153, 249.3);
export const ANNEX_BREEZE_EXTRA = list(breezeWall(ANNEX_N, pair(-3.65, 3.65), pair(4.1, 13.2)));
const PIPE = Object.freeze({ size: 0.14, color: 0x8e8c86 });
const pipes = (near, spots, top) => spots.map((s) => panel(near, pair(s - PIPE.size / 2, s + PIPE.size / 2), pair(0, top), pair(0.04, 0.04 + PIPE.size), PIPE.color, { fullOnly: true }));
export const PIPE_EXTRA = Object.freeze({
  ee: list(...pipes(at(41.2, 198.2), [-41, -25, -9, 9, 25, 41], 18.3)),
  business: list(...pipes(at(58.7, 303.25), [-28.5, -4, 24], 34.6)),
  engineering: list(...pipes(at(-90.7, 176.3), [23], ENG_EAST.wingRoof), ...pipes(at(-90.7, 176.3), [-23], 16)),
});
