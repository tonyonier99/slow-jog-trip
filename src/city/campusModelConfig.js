// 規則見 docs/技術規範.md 第 9 節第 60、79 條（逢甲校舍專屬模型）。span 以 near 點為 0，正值是「面對這一面時的右手邊」。
import { REC_NORTH } from "./campusMassConfig.js";
import { libSecond, recSecond } from "./campusFacadeSecond.js";
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" && !Array.isArray(item) ? Object.freeze(item) : item)));
const pair = (a, b) => Object.freeze([a, b]);

// 見 docs/技術規範.md 第 9 節第 133 條「立面逐棟」：圖書館玻璃照 R03、B64 調深（原本偏淺灰藍）；行政大樓圓弧凸窗牆照 R07 偏米白。
const LIB = Object.freeze({ glass: 0x5f7682, bar: 0xc4c7c4, pier: 0xaeafab, wall: 0xa8a9a5, flank: 0xbdbcb6, canopy: 0x7d8388, canopyEdge: 0xc9cbcb, rail: 0xc8cdd0, step: 0xa9a8a3, podium: 0x9d9c97, banner: 0x3e9a9a, frame: 0xe9e8e3, westPier: 0xdedfda, westWall: 0xdcdcd7 });
// 見 docs/技術規範.md 第 9 節第 121 條「圖書館上框」：B64（2026）西面柱與門框牆是白的，西面另用 westPier／westWall；北面 B65（2010）是金屬柱，不改。
const LIB_NEAR = pair(-26, 221.5);
const LIB_EAST = pair(1, 250);
const LIB_WEST = pair(-52, 250);
// 見 docs/技術規範.md 第 9 節第 136 條「圖書館南牆」：南牆往北收後，東西兩面的玻璃格與墩柱南端跟著縮（東面正值朝北、西面正值朝南）。
const LIB_EAST_SPAN = pair(-26.7, 28);
const LIB_WEST_SPAN = pair(-28, 27.1);
export const LIB_WEST_STEPS = Object.freeze({ span: pair(-8, 8), count: 6, rise: 0.15, run: 0.35 });

// 見 docs/技術規範.md 第 9 節第 95 條「圖書館北面入口」（R03：大台階兩側沿台基的無障礙坡道＋不鏽鋼扶手、台基邊欄杆；東側照西側推測；高度改照第 97 條）。
// 見 docs/技術規範.md 第 9 節第 97 條「圖書館北面台階」：R03 數得到上段約 15 級、下段 4～5 級，台基約 2.85 公尺（原本 1.4）。
const LIB_STAIR = Object.freeze({ podium: 2.85, landing: 0.6, rise: 0.15, run: 0.34, upper: 15, lower: 4 });
const LIB_RAIL = Object.freeze({ height: 0.9, every: 1.5, post: 0.05, bar: 0.05, inset: 0.08, color: LIB.rail });
// 見 docs/技術規範.md 第 9 節第 133 條「坡道」：原本一段 19.1 公尺爬 2.25（11.8%）改成兩段折返＋轉折平台與頂端平台，兩段都 8%、兩側扶手（與 campusPlazaConfig.js 的 LIBRARY_RAMP_PADS 同一組尺寸）。
export const LIB_RAMP = Object.freeze({ inner: pair(4.5, 5.8), outer: pair(5.8, 7.1), turn: pair(7.4, 9.0), top: pair(19.6, 21.2), end: 26.5, mid: 2.0 });
const LIB_RAMP_RAIL = Object.freeze({ ...LIB_RAIL, both: true });
const libRamp = (span, rise, reach) => ({ kind: "ramp", near: LIB_NEAR, span, rise, out: reach, color: LIB.step, rail: LIB_RAMP_RAIL });
const libGuard = (span, level = LIB_STAIR.podium, t = 4.42) => ({ kind: "guard", near: LIB_NEAR, span, levels: list(level), t, height: 1.1, bar: 0.05, post: 0.05, every: 1.6, mid: 0.5, color: LIB.rail });
const libPad = (span, top, reach) => ({ kind: "panel", near: LIB_NEAR, span, y: pair(0, top), out: reach, color: LIB.step });
const mirror = ([a, b]) => pair(-b, -a);
function libRampSide(sign) {
  const { inner, outer, turn, top, end, mid } = LIB_RAMP;
  const side = (span) => (sign > 0 ? span : mirror(span));
  const rise = ([a, b]) => (sign > 0 ? pair(a, b) : pair(b, a));
  return [
    libRamp(side(pair(turn[1], end)), rise(pair(mid, LIB_STAIR.landing)), outer),
    libRamp(side(pair(turn[1], top[0])), rise(pair(mid, LIB_STAIR.podium)), inner),
    libPad(side(turn), mid, pair(inner[0], outer[1])),
    libPad(side(top), LIB_STAIR.podium, inner),
    libGuard(side(turn), mid, outer[1] - LIB_RAIL.inset),
    libGuard(side(top), LIB_STAIR.podium, inner[1] - LIB_RAIL.inset),
    libGuard(side(pair(7.4, top[0]))),
    libGuard(side(pair(top[1], end))),
  ];
}
const LIB_RAMPS = list(...libRampSide(1), ...libRampSide(-1));

export const LIBRARY_MODELS = list(
  { kind: "grid", near: LIB_NEAR, span: pair(-26.5, 26.5), y: pair(0.4, 12.4), out: pair(0.06, 0.16), glass: LIB.glass, barColor: LIB.bar, bar: 0.09, cols: 24, rows: 6 },
  { kind: "piers", near: LIB_NEAR, span: pair(-26.5, 26.5), y: pair(0, 12.8), every: 4.4, width: 0.8, out: 0.95, color: LIB.pier },
  { kind: "panel", near: LIB_NEAR, span: pair(-13.5, -6.2), y: pair(0, 12.8), out: pair(0, 1.25), color: LIB.flank },
  { kind: "panel", near: LIB_NEAR, span: pair(6.4, 11.2), y: pair(0, 12.8), out: pair(0, 1.25), color: LIB.flank },
  { kind: "gull", near: LIB_NEAR, span: pair(-6.6, 6.6), profile: list(pair(0, 7.15), pair(0.22, 6.2), pair(0.5, 6.9), pair(0.78, 6.2), pair(1, 7.15)), depth: 5.2, thick: 0.16, color: LIB.canopy, edge: Object.freeze({ out: 0.12, thick: 0.32, color: LIB.canopyEdge }), post: 0.24, inset: 0.7, posts: list(0.08, 0.5, 0.92) },
  { kind: "rails", near: LIB_NEAR, span: pair(-7, 7), at: list(0.015, 0.5, 0.985), count: LIB_STAIR.upper, rise: LIB_STAIR.rise, run: LIB_STAIR.run, from: 4.5, base: LIB_STAIR.landing, height: 0.9, bar: 0.06, post: 0.05, color: LIB.rail },
  { kind: "panel", near: LIB_NEAR, span: pair(-26.5, 26.5), y: pair(0, LIB_STAIR.podium), out: pair(0, 4.5), color: LIB.podium },
  { kind: "steps", near: LIB_NEAR, span: pair(-7, 7), count: LIB_STAIR.upper, rise: LIB_STAIR.rise, run: LIB_STAIR.run, from: 4.5, base: LIB_STAIR.landing, color: LIB.step },
  { kind: "panel", near: LIB_NEAR, span: pair(-26.5, 26.5), y: pair(0, LIB_STAIR.landing), out: pair(4.5, 11.6), color: LIB.podium },
  { kind: "steps", near: LIB_NEAR, span: pair(-20, 20), count: LIB_STAIR.lower, rise: LIB_STAIR.rise, run: LIB_STAIR.run, from: 11.6, color: LIB.step },
  { kind: "panel", near: LIB_NEAR, span: pair(-7.4, -7), y: pair(0, 2.4), out: pair(4.5, 7.6), color: LIB.podium },
  { kind: "panel", near: LIB_NEAR, span: pair(7, 7.4), y: pair(0, 2.4), out: pair(4.5, 7.6), color: LIB.podium },
  { kind: "panel", near: LIB_NEAR, span: pair(-7.4, -7), y: pair(0, 1.5), out: pair(7.6, 9.6), color: LIB.podium },
  { kind: "panel", near: LIB_NEAR, span: pair(7, 7.4), y: pair(0, 1.5), out: pair(7.6, 9.6), color: LIB.podium },
  { kind: "grid", near: LIB_EAST, span: LIB_EAST_SPAN, y: pair(0.4, 12.4), out: pair(0.06, 0.16), glass: LIB.glass, barColor: LIB.bar, bar: 0.09, cols: 26, rows: 6 },
  { kind: "piers", near: LIB_EAST, span: LIB_EAST_SPAN, y: pair(0, 12.8), every: 4.4, width: 0.8, out: 0.95, color: LIB.pier },
  { kind: "panel", near: LIB_EAST, span: pair(-4, 4), y: pair(0, 12.8), out: pair(0, 0.62), color: LIB.wall },
  { kind: "grid", near: LIB_WEST, span: LIB_WEST_SPAN, y: pair(0.4, 12.4), out: pair(0.06, 0.16), glass: LIB.glass, barColor: LIB.bar, bar: 0.09, cols: 26, rows: 6 },
  { kind: "piers", near: LIB_WEST, span: LIB_WEST_SPAN, y: pair(0, 12.8), every: 4.4, width: 0.8, out: 0.95, color: LIB.westPier },
  { kind: "panel", near: LIB_WEST, span: pair(-4, 4), y: pair(0, 12.8), out: pair(0, 0.62), color: LIB.westWall },
  // 見 docs/技術規範.md 第 9 節第 123 條「圖書館西面台階」：B59（2026，原標科航北側，其實是圖書館西面入口）約 6 階、比門寬、不鏽鋼扶手。
  { kind: "steps", near: LIB_WEST, span: LIB_WEST_STEPS.span, count: LIB_WEST_STEPS.count, rise: LIB_WEST_STEPS.rise, run: LIB_WEST_STEPS.run, from: 0, color: LIB.step },
  { kind: "rails", near: LIB_WEST, span: LIB_WEST_STEPS.span, at: list(0.02, 0.5, 0.98), count: LIB_WEST_STEPS.count, rise: LIB_WEST_STEPS.rise, run: LIB_WEST_STEPS.run, from: 0, height: LIB_RAIL.height, bar: LIB_RAIL.bar, post: LIB_RAIL.post, color: LIB.rail },
  { kind: "panel", near: LIB_WEST, span: pair(-5.6, -5.0), y: pair(0, 8.0), out: pair(0, 1.2), color: LIB.frame },
  { kind: "panel", near: LIB_WEST, span: pair(5.0, 5.6), y: pair(0, 8.0), out: pair(0, 1.2), color: LIB.frame },
  { kind: "panel", near: LIB_WEST, span: pair(-5.6, 5.6), y: pair(7.3, 8.0), out: pair(0, 1.2), color: LIB.frame },
  // 見 docs/技術規範.md 第 9 節第 118 條「圖書館門廳」：B64 西面入口右側的藍綠色直幅（純色，不寫字）。
  { kind: "panel", near: LIB_WEST, span: pair(6.2, 8.2), y: pair(1.6, 11.2), out: pair(0.96, 1.02), color: LIB.banner },
  { kind: "panel", near: LIB_NEAR, span: pair(-15, 15), y: pair(12.8, 18.6), out: pair(-9, -3.2), color: LIB.wall },
  ...LIB_RAMPS,
  ...libSecond(LIB_NEAR, LIB_EAST, LIB_EAST_SPAN),
);

const ADMIN = Object.freeze({ wall: 0xeceae4, bay: 0xe6dfcf, glass: 0x6f8290, frame: 0xf2f1ec, soffit: 0x8f8d88, column: 0xe6e4de, screen: 0xf0efea, step: 0xb5b2ab, door: 0x5a3a2c });
const ADMIN_NEAR = pair(-219.9, 249.8);
const ADMIN_ROWS = list(pair(3.7, 5.65), pair(6.95, 8.9));
const adminBay = (span) => ({ kind: "bay", near: ADMIN_NEAR, span, y: pair(0, 10.4), from: 0, bulge: 1.8, facets: 12, wall: ADMIN.bay, glass: ADMIN.glass, rows: ADMIN_ROWS, inset: 0.02, frames: Object.freeze({ color: ADMIN.frame, width: 0.07 }) });
const adminRibbon = ([low, high]) => ({ kind: "grid", near: ADMIN_NEAR, span: pair(-5.4, 5.4), y: pair(low, high), out: pair(1.4, 1.46), glass: ADMIN.glass, barColor: ADMIN.frame, bar: 0.07, cols: 9, rows: 2 });
const adminColumn = (s0) => ({ kind: "panel", near: ADMIN_NEAR, span: pair(s0, s0 + 0.34), y: pair(0.3, 3.1), out: pair(6.85, 7.19), color: ADMIN.column });

export const ADMIN_MODELS = list(
  { kind: "panel", near: ADMIN_NEAR, span: pair(-5.4, 5.4), y: pair(0, 10.4), out: pair(0, 1.4), color: ADMIN.wall },
  adminBay(pair(-8.6, -5.0)),
  adminBay(pair(5.0, 8.6)),
  ...ADMIN_ROWS.map(adminRibbon),
  { kind: "panel", near: ADMIN_NEAR, span: pair(-7.6, 7.6), y: pair(3.1, 3.62), out: pair(1.4, 7.6), color: ADMIN.wall },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-7.3, 7.3), y: pair(3.0, 3.1), out: pair(1.4, 7.3), color: ADMIN.soffit },
  ...[-7.15, -2.45, 2.11, 6.81].map(adminColumn),
  { kind: "panel", near: ADMIN_NEAR, span: pair(-7.25, -7.05), y: pair(0.3, 3.0), out: pair(1.4, 4.6), color: ADMIN.screen },
  { kind: "panel", near: ADMIN_NEAR, span: pair(7.05, 7.25), y: pair(0.3, 3.0), out: pair(1.4, 4.6), color: ADMIN.screen },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-7.9, 7.9), y: pair(0, 0.15), out: pair(1.4, 8.0), color: ADMIN.step },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-7.6, 7.6), y: pair(0.15, 0.3), out: pair(1.4, 7.6), color: ADMIN.step },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-1.6, 1.6), y: pair(0.3, 2.7), out: pair(1.4, 1.48), color: ADMIN.door },
);

const QIU_NEAR = pair(-93.5, 277.4);

// 見 docs/技術規範.md 第 9 節第 101 條「丘逢甲綠玻璃」：彩度照 B67 降一半。
const QIU = Object.freeze({ teal: 0x9fb8b4, topTeal: 0x89a29d, frame: 0xc4c8c4, ribbon: Object.freeze({ storey: 3.2, low: 0.95, high: 2.45, storeys: 4, cols: 40, door: 5.2, doorStorey: 1 }) });
const qiuRibbon = (storey) => {
  const { low, high, cols, door } = QIU.ribbon;
  const y = pair(storey * QIU.ribbon.storey + low, storey * QIU.ribbon.storey + high);
  const glass = { kind: "grid", near: QIU_NEAR, y, out: pair(0.04, 0.09), glass: QIU.teal, barColor: QIU.frame, bar: 0.06, rows: 2 };
  return storey === QIU.ribbon.doorStorey
    ? [{ ...glass, span: pair(-31.2, -door), cols: cols / 2 - 6 }, { ...glass, span: pair(door, 31.2), cols: cols / 2 - 6 }]
    : [{ ...glass, span: pair(-31.2, 31.2), cols }];
};

// 見 docs/技術規範.md 第 9 節第 97 條「丘逢甲紀念館台階」（R13、R11：入口在半地下室上面約 3.3 公尺，窄的上段、平台、寬的下段、兩端石座；原本共 1.5）。
const QIU_STONE = 0xb2aca2;
const QIU_STAIR = Object.freeze({ top: 3.3, landing: 1.2, rise: 0.15, run: 0.3, upper: 14, lower: 8, door: 0x2c3236, doorTop: 6.1 });
const QIU_STAIRS = list(
  { kind: "panel", near: QIU_NEAR, span: pair(-5.5, 5.5), y: pair(0, QIU_STAIR.top), out: pair(0, 1), color: QIU_STONE },
  { kind: "steps", near: QIU_NEAR, span: pair(-5.5, 5.5), count: QIU_STAIR.upper, rise: QIU_STAIR.rise, run: QIU_STAIR.run, from: 1, base: QIU_STAIR.landing, color: QIU_STONE },
  { kind: "panel", near: QIU_NEAR, span: pair(-12, 12), y: pair(0, QIU_STAIR.landing), out: pair(5.2, 7.2), color: QIU_STONE },
  { kind: "steps", near: QIU_NEAR, span: pair(-12, 12), count: QIU_STAIR.lower, rise: QIU_STAIR.rise, run: QIU_STAIR.run, from: 7.2, color: QIU_STONE },
  { kind: "panel", near: QIU_NEAR, span: pair(-6.1, -5.5), y: pair(0, 2.4), out: pair(1, 5.2), color: QIU_STONE },
  { kind: "panel", near: QIU_NEAR, span: pair(5.5, 6.1), y: pair(0, 2.4), out: pair(1, 5.2), color: QIU_STONE },
  { kind: "panel", near: QIU_NEAR, span: pair(-13.3, -12), y: pair(0, 1), out: pair(6.5, 9.6), color: QIU_STONE },
  { kind: "panel", near: QIU_NEAR, span: pair(12, 13.3), y: pair(0, 1), out: pair(6.5, 9.6), color: QIU_STONE },
  { kind: "panel", near: QIU_NEAR, span: pair(-5.2, 5.2), y: pair(QIU_STAIR.top, QIU_STAIR.doorTop), out: pair(0.02, 0.12), color: QIU_STAIR.door, fixed: true },
);

export const QIU_MODELS = list(
  { kind: "grid", near: QIU_NEAR, span: pair(-31.2, 31.2), y: pair(13.05, 15.55), out: pair(0.06, 0.12), glass: QIU.topTeal, barColor: QIU.frame, bar: 0.07, cols: 32, rows: 1 },
  ...Array.from({ length: QIU.ribbon.storeys }, (_, storey) => qiuRibbon(storey)).flat(),
  ...QIU_STAIRS,
);

// 見 docs/技術規範.md 第 9 節第 121 條「科航門廳」：雨棚柱照 B59 改鋼灰（原本跟窗框同色近黑）。
const SCI = Object.freeze({ tile: 0xe3e4e0, glass: 0x2e383d, frame: 0x34383b, canopy: 0xa9c2bb, louver: 0x575c60, post: 0x868b8e });
// 見 docs/技術規範.md 第 9 節第 107 條：科航外框照政府圖資後北牆是一整道，門廳掛在北牆中點、往西 SCI_LOBBY_AT 公尺（x 約 −30）。
const SCI_FACE = pair(-6, 286.7);
const SCI_LOBBY = SCI_FACE;
const SCI_LOBBY_AT = 24;
const lobbySpan = (from, to) => pair(SCI_LOBBY_AT + from, SCI_LOBBY_AT + to);

export const SCI_MODELS = list(
  { kind: "grid", near: SCI_LOBBY, span: lobbySpan(-4.2, 4.2), y: pair(0, 8.2), out: pair(0.05, 0.14), glass: SCI.glass, barColor: SCI.frame, bar: 0.12, cols: 6, rows: 6 },
  { kind: "panel", near: SCI_LOBBY, span: lobbySpan(-4.6, 6.4), y: pair(7.6, 7.85), out: pair(0, 3.2), color: SCI.canopy },
  { kind: "panel", near: SCI_LOBBY, span: lobbySpan(-4.6, -4.25), y: pair(0, 7.6), out: pair(2.8, 3.15), color: SCI.post },
  { kind: "panel", near: SCI_FACE, span: pair(-3.6, 3.6), y: pair(3.1, 3.8), out: pair(0.02, 0.12), color: SCI.louver },
  { kind: "panel", near: SCI_FACE, span: pair(-3.6, 3.6), y: pair(6.5, 7.2), out: pair(0.02, 0.12), color: SCI.louver },
  { kind: "panel", near: SCI_FACE, span: pair(-3.4, 3.4), y: pair(9.6, 10.6), out: pair(0.02, 0.1), color: 0x4a5257 },
);

const WENHWA = Object.freeze({ glass: 0x3f494e, frame: 0x8e9192, band: 0x3b3e41, fin: 0xc7c9c9, wall: 0xb4b5b1, shop: 0x30363a, column: 0xb7b8b3, slab: 0xaaaba6, parapet: 0xb0b1ac });
const WENHWA_NORTH = pair(-272.73, -72.15);
const WENHWA_NORTH_SPAN = pair(-25.1, 24.7);
const WENHWA_SOUTH = pair(-270.56, -9.35);

// 見 docs/技術規範.md 第 9 節第 80 條：北段臨街是店面＋長花台＋鋁鰭片（A21、A23），南段是架空圓柱＋退縮玻璃店面＋上層陽台（A13、A18、A20）。
export const WENHWA_NORTH_MODELS = list(
  { kind: "panel", near: WENHWA_NORTH, span: WENHWA_NORTH_SPAN, y: pair(0, 1.05), out: pair(0.6, 2.5), color: WENHWA.wall },
  { kind: "grid", near: WENHWA_NORTH, span: WENHWA_NORTH_SPAN, y: pair(1.05, 4.0), out: pair(0.04, 0.12), glass: WENHWA.glass, barColor: WENHWA.frame, bar: 0.08, cols: 28, rows: 2 },
  { kind: "panel", near: WENHWA_NORTH, span: pair(-1.9, 11.1), y: pair(4.0, 4.75), out: pair(0, 0.35), color: WENHWA.band },
  { kind: "panel", near: WENHWA_NORTH, span: WENHWA_NORTH_SPAN, y: pair(4.75, 5.05), out: pair(0, 1.4), color: WENHWA.wall },
  { kind: "piers", near: WENHWA_NORTH, span: WENHWA_NORTH_SPAN, y: pair(5.05, 12.4), every: 1.25, width: 0.07, out: 0.55, color: WENHWA.fin, fullOnly: true },
);

export const WENHWA_SOUTH_MODELS = list(
  { kind: "grid", near: WENHWA_SOUTH, span: pair(-20.6, 19.6), y: pair(0.2, 3.4), out: pair(0.02, 0.1), glass: WENHWA.shop, barColor: WENHWA.frame, bar: 0.08, cols: 16, rows: 1 },
  { kind: "columns", near: WENHWA_SOUTH, span: pair(-22.1, 22.1), at: list(2.4, 9.6, 16.8, 24, 31.2, 38.4), t: 1.75, radius: 0.32, y: pair(0, 3.6), sides: 12, color: WENHWA.column },
  { kind: "panel", near: WENHWA_SOUTH, span: pair(-22.1, 22.1), y: pair(3.6, 4.1), out: pair(0, 2.2), color: WENHWA.slab },
  { kind: "panel", near: WENHWA_SOUTH, span: pair(-17.5, -9.5), y: pair(6.4, 6.62), out: pair(0, 1.3), color: WENHWA.slab },
  { kind: "panel", near: WENHWA_SOUTH, span: pair(-17.5, -9.5), y: pair(6.62, 7.05), out: pair(1.18, 1.3), color: WENHWA.parapet },
  { kind: "panel", near: WENHWA_SOUTH, span: pair(5.5, 13.5), y: pair(6.4, 6.62), out: pair(0, 1.3), color: WENHWA.slab },
  { kind: "panel", near: WENHWA_SOUTH, span: pair(5.5, 13.5), y: pair(6.62, 7.05), out: pair(1.18, 1.3), color: WENHWA.parapet },
);

const ZHONGQIN = Object.freeze({ column: 0xeeeeea, canopy: 0xe6e6e1, step: 0xb5b3ad, lobby: 0x343a3e });
const ZHONGQIN_FRONT = pair(-225, 208.4);

export const ZHONGQIN_MODELS = list(
  { kind: "panel", near: ZHONGQIN_FRONT, span: pair(-8, 8), y: pair(0, 6.6), out: pair(0, 0.08), color: ZHONGQIN.lobby },
  { kind: "columns", near: ZHONGQIN_FRONT, span: pair(-8.5, 8.5), at: list(1.2, 2.3, 6.4, 7.5, 9.5, 10.6, 14.7, 15.8), t: 4.2, radius: 0.42, y: pair(0.9, 7.6), sides: 12, color: ZHONGQIN.column },
  { kind: "panel", near: ZHONGQIN_FRONT, span: pair(-9.2, 9.2), y: pair(7.6, 8.4), out: pair(0, 5.2), color: ZHONGQIN.canopy },
  { kind: "panel", near: ZHONGQIN_FRONT, span: pair(-9.2, 9.2), y: pair(0, 0.9), out: pair(0, 5.0), color: ZHONGQIN.step },
  { kind: "steps", near: ZHONGQIN_FRONT, span: pair(-7, 7), count: 6, rise: 0.15, run: 0.36, from: 5.0, color: ZHONGQIN.step },
);


// 見 docs/技術規範.md 第 9 節第 80 條：商學大樓南面圓筒玻璃磚樓梯間（A55、B05，位置推測在東段）；土木水利館北面中央凸出、比屋頂高的樓梯塔（B19）。
export const BUSINESS_MODELS = list({ kind: "columns", near: pair(76, 302.8), span: pair(0, 0), at: list(0), t: 0.7, radius: 2.3, y: pair(0, 36.2), sides: 18, color: 0xc7d1cf });
export const CIVIL_MODELS = list(
  { kind: "panel", near: pair(-237.6, -26.0), span: pair(-3.2, 3.2), y: pair(0, 19.6), out: pair(0, 1.4), color: 0xd3d2cc },
  { kind: "grid", near: pair(-237.6, -26.0), span: pair(-1.1, 1.1), y: pair(3.4, 15.4), out: pair(1.4, 1.46), glass: 0x5c6870, barColor: 0xd3d2cc, bar: 0.08, cols: 1, rows: 4 },
);

// 見 docs/技術規範.md 第 9 節第 130 條「育樂館一樓」：B13、B15 一樓開口上緣約 3 公尺，上面是外凸的分段金屬板帶（兼雨遮），一樓在陰影裡。
// 育樂館一樓 5.0 跟全校 4.2 不同，這組照實際公尺寫、不用 lifted 換算。
const REC = Object.freeze({ band: pair(3.0, 4.85), out: pair(0, 1.2), panel: 0xcfd2d2, joint: 0xb3b8ba, glass: 0x2f383d, frame: 0x8e9192, shop: pair(0.15, 2.9) });
const recBand = (near, span) => [
  { kind: "panel", near, span, y: REC.band, out: REC.out, color: REC.panel },
  { kind: "piers", near, span, y: REC.band, every: 6.2, width: 0.22, out: REC.out[1] + 0.06, color: REC.joint },
];
const recAt = (x, z) => pair(x, z - REC_NORTH);
const recShop = (span, cols) => ({ kind: "grid", near: recAt(-233.65, 28.6), span, y: REC.shop, out: pair(0.02, 0.1), glass: REC.glass, barColor: REC.frame, bar: 0.08, cols, rows: 2 });
export const REC_MODELS = list(
  ...recBand(recAt(-233.65, 28.6), pair(-27.9, 27.9)),
  ...recBand(recAt(-260.1, 67.7), pair(-37.5, 37.5)),
  ...recBand(recAt(-204.3, 65.5), pair(-37.5, 37.5)),
  recShop(pair(-26.5, -13), 6),
  recShop(pair(-11, -5.5), 3),
  ...recSecond(recAt),
);

// 見 docs/技術規範.md 第 9 節第 82 條：台階與台座的石材面（顏色要跟上面 steps／panel 的 color 完全一樣才會套到）。
export const STEP_COLORS = Object.freeze({ library: Object.freeze([LIB.step]), others: Object.freeze([ADMIN.step, ZHONGQIN.step, 0xb2aca2]), podium: Object.freeze([LIB.podium]) });
