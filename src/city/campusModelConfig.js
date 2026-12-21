// 規則見 docs/技術規範.md 第 9 節第 60、79 條（逢甲校舍專屬模型）。span 以 near 點為 0，正值是「面對這一面時的右手邊」。
import { CAMPUS_LEVELS, RAMP_RAIL_BARS, REC_NORTH } from "./campusMassConfig.js";
import { libSecond, recSecond } from "./campusFacadeSecond.js";
import { LIB_EAST_BRICK } from "./campusBrickFaces.js";
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" && !Array.isArray(item) ? Object.freeze(item) : item)));
const pair = (a, b) => Object.freeze([a, b]);

// 見 docs/技術規範.md 第 9 節第 133 條「立面逐棟」：圖書館玻璃照 R03、B64 調深（原本偏淺灰藍）；行政大樓圓弧凸窗牆照 R07 偏米白。
// 見 docs/技術規範.md 第 9 節第 142 條「圖書館北面入口」：北面實牆、壁柱、屋頂實牆照 R03 改淺灰白。
const LIB = Object.freeze({ glass: 0x5f7682, bar: 0xc4c7c4, pier: 0xdcdcd7, wall: 0xe4e4df, flank: 0xeeece6, canopy: 0xb3b8bb, canopyEdge: 0xd6d9da, strut: 0x9ea3a6, rail: 0xc8cdd0, step: 0xa9a8a3, podium: 0x9d9c97, banner: 0x3e9a9a, frame: 0xe9e8e3, westPier: 0xdedfda, westWall: 0xdcdcd7, door: 0x353d43, doorBar: 0xa3a7a8, planter: 0xb9b8b2 });
// 見 docs/技術規範.md 第 9 節第 121 條「圖書館上框」：B64（2026）西面柱與門框牆是白的，西面另用 westPier／westWall；北面 B65（2010）是金屬柱，不改。
// 見 docs/技術規範.md 第 9 節第 145 條「圖書館北面」：北面整天背光，柱與上框改成自己一組色（campusSkinConfig.js 的 MODEL_LIFTS 用這兩個色認出來再提亮）。
// 見 docs/技術規範.md 第 9 節第 149 條「圖書館北面實牆」：門兩側到頂的實牆（flank）也認色提亮，另加 R03 的清水模板分割。
export const LIB_NORTH = Object.freeze({ pier: 0xf1f2ee, attic: 0xf3f4f0, flank: LIB.flank });
const LIB_NEAR = pair(-26, 221.5);
const LIB_WEST = pair(-52, 250);
// 見 docs/技術規範.md 第 9 節第 136 條「圖書館南牆」：南牆往北收後，西面的玻璃格與墩柱南端跟著縮（西面正值朝南）；東面第 149 條改紅磚（campusBrickFaces.js）。
const LIB_WEST_SPAN = pair(-28, 27.1);
// 見 docs/技術規範.md 第 9 節第 154 條「台階級深」：級深 0.35→0.30，總進深 2.1 不變，多出的 0.3 併進門前平台（landing）。
export const LIB_WEST_STEPS = Object.freeze({ span: pair(-8, 8), count: 6, rise: 0.15, run: 0.3, landing: 0.3 });

// 見 docs/技術規範.md 第 9 節第 95 條「圖書館北面入口」（R03：大台階兩側沿台基的無障礙坡道＋不鏽鋼扶手、台基邊欄杆；東側照西側推測；高度改照第 97 條）。
// 見 docs/技術規範.md 第 9 節第 97 條「圖書館北面台階」：R03 數得到上段約 15 級、下段 4～5 級，台基約 2.85 公尺（原本 1.4）。
// 見 docs/技術規範.md 第 9 節第 154 條「台階級深」：上段 15 級×0.34 改 17 級×0.30（級高 2.25/17），上下緣不動；下段 4 級×0.30，平台往外延 0.16（lowerFrom）。
const LIB_STAIR = Object.freeze({ podium: 2.85, landing: 0.6, rise: 0.15, run: 0.3, upper: 17, upperRise: (2.85 - 0.6) / 17, lower: 4, lowerFrom: 11.76 });
// 見 docs/技術規範.md 第 9 節第 142 條「圖書館北面入口」：台階收窄集中在門前（上段半寬 6.2、下段 11.5），兩側花台。與 campusPlazaConfig.js 的 LIBRARY_NORTH_PADS、campusGroundsConfig.js 的 LIB_PLANTERS 同一組。
export const LIB_STEPS = Object.freeze({ upper: 6.2, lower: 11.5, cheek: 7.4, planter: pair(11.5, 20), planterOut: pair(11.6, 12.9), planterTop: 0.75 });
const LIB_RAIL = Object.freeze({ height: 0.9, every: 1.5, post: 0.05, bar: 0.05, inset: 0.08, color: LIB.rail });
// 見 docs/技術規範.md 第 9 節第 133 條「坡道」：原本一段 19.1 公尺爬 2.25（11.8%）改成兩段折返＋轉折平台與頂端平台，兩段都 8%、兩側扶手（與 campusPlazaConfig.js 的 LIBRARY_RAMP_PADS 同一組尺寸）。
export const LIB_RAMP = Object.freeze({ inner: pair(4.5, 5.8), outer: pair(5.8, 7.1), turn: pair(7.4, 9.0), top: pair(19.6, 21.2), end: 26.5, mid: 2.0 });
const LIB_RAMP_RAIL = Object.freeze({ ...LIB_RAIL, bars: RAMP_RAIL_BARS, both: true });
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

// 見 docs/技術規範.md 第 9 節第 139 條「圖書館入口」：R01 兩側實牆約占中央玻璃的四成、中央玻璃只有兩根細高柱、雨遮是兩端低兩峰高中間略凹的薄金屬波浪板，靠柱上斜撐懸挑。
// 見 docs/技術規範.md 第 9 節第 142 條「圖書館北面入口」：雨遮貼在大門正上方（台基上約一層樓）、寬只到中央開間，架在門前兩根細柱上；門頂一道橫樑、門扇深色；兩道實牆加寬加厚直通屋頂；屋頂實牆加寬加高、往前。
const LIB_ENTRY = Object.freeze({ flank: 5.4, glassHalf: pair(-6.2, 6.4), cols: list(-2.4, 2.0), col: 0.42, colOut: pair(0.16, 0.62), pierSide: 8.83, flankOut: pair(0, 1.6) });
const LIB_DOOR = Object.freeze({ y: pair(LIB_STAIR.podium, 5.85), lintel: pair(5.85, 6.2), out: pair(0.17, 0.24), lintelOut: pair(0, 0.4), cols: 6 });
const LIB_CANOPY = Object.freeze({ span: pair(-6.9, 7.1), profile: list(pair(0, 6.3), pair(0.25, 7.0), pair(0.5, 6.6), pair(0.75, 7.0), pair(1, 6.3)), depth: 3.6, thick: 0.08, edge: Object.freeze({ out: 0.06, thick: 0.14 }) });
const LIB_ATTIC = Object.freeze({ span: pair(-13.5, 13.5), y: pair(12.8, 18.2), out: pair(-8, -0.6) });
function canopyAt(s) {
  const [s0, s1] = LIB_CANOPY.span;
  const share = (s - s0) / (s1 - s0);
  const points = LIB_CANOPY.profile;
  const index = Math.max(1, points.findIndex(([at]) => at >= share));
  const [[a0, y0], [a1, y1]] = [points[index - 1], points[index]];
  return y0 + ((y1 - y0) * (share - a0)) / (a1 - a0);
}
const libStrut = (s, ds) => ({ from: [s, 5.4, 0.62], to: [s + ds, canopyAt(s + ds), 2.7] });
const LIB_ENTRY_MODELS = list(
  { kind: "piers", near: LIB_NEAR, span: pair(-26.5, -LIB_ENTRY.pierSide), y: pair(0, 12.8), every: 4.4, width: 0.8, out: 0.95, color: LIB_NORTH.pier },
  { kind: "piers", near: LIB_NEAR, span: pair(LIB_ENTRY.pierSide, 26.5), y: pair(0, 12.8), every: 4.4, width: 0.8, out: 0.95, color: LIB_NORTH.pier },
  { kind: "panel", near: LIB_NEAR, span: pair(LIB_ENTRY.glassHalf[0] - LIB_ENTRY.flank, LIB_ENTRY.glassHalf[0]), y: pair(0, 12.8), out: LIB_ENTRY.flankOut, color: LIB.flank },
  { kind: "panel", near: LIB_NEAR, span: pair(LIB_ENTRY.glassHalf[1], LIB_ENTRY.glassHalf[1] + LIB_ENTRY.flank), y: pair(0, 12.8), out: LIB_ENTRY.flankOut, color: LIB.flank },
  ...LIB_ENTRY.cols.map((s) => ({ kind: "panel", near: LIB_NEAR, span: pair(s - LIB_ENTRY.col / 2, s + LIB_ENTRY.col / 2), y: pair(0, 12.8), out: LIB_ENTRY.colOut, color: LIB_NORTH.pier })),
  { kind: "grid", near: LIB_NEAR, span: LIB_ENTRY.glassHalf, y: LIB_DOOR.y, out: LIB_DOOR.out, glass: LIB.door, barColor: LIB.doorBar, bar: 0.1, cols: LIB_DOOR.cols, rows: 1, fixed: true },
  { kind: "panel", near: LIB_NEAR, span: LIB_ENTRY.glassHalf, y: LIB_DOOR.lintel, out: LIB_DOOR.lintelOut, color: LIB.flank, fixed: true },
  { kind: "gull", near: LIB_NEAR, span: LIB_CANOPY.span, profile: LIB_CANOPY.profile, depth: LIB_CANOPY.depth, thick: LIB_CANOPY.thick, color: LIB.canopy, edge: Object.freeze({ ...LIB_CANOPY.edge, color: LIB.canopyEdge }), post: 0, inset: 0, posts: list(), fixed: true },
  { kind: "struts", near: LIB_NEAR, span: pair(0, 0), struts: list(...LIB_ENTRY.cols.flatMap((s) => [libStrut(s, -1.4), libStrut(s, 1.4)])), size: 0.09, color: LIB.strut, fullOnly: true, fixed: true },
);
const libPlanter = (sign) => ({ kind: "panel", near: LIB_NEAR, span: sign > 0 ? LIB_STEPS.planter : mirror(LIB_STEPS.planter), y: pair(0, LIB_STEPS.planterTop), out: LIB_STEPS.planterOut, color: LIB.planter });
const libCheek = (sign, y, out) => ({ kind: "panel", near: LIB_NEAR, span: sign > 0 ? pair(LIB_STEPS.upper, LIB_STEPS.cheek) : pair(-LIB_STEPS.cheek, -LIB_STEPS.upper), y, out, color: LIB.podium });

export const LIBRARY_MODELS = list(
  { kind: "grid", near: LIB_NEAR, span: pair(-26.5, 26.5), y: pair(0.4, 12.4), out: pair(0.06, 0.16), glass: LIB.glass, barColor: LIB.bar, bar: 0.09, cols: 24, rows: 6 },
  ...LIB_ENTRY_MODELS,
  { kind: "rails", near: LIB_NEAR, span: pair(-LIB_STEPS.upper, LIB_STEPS.upper), at: list(0.015, 0.5, 0.985), count: LIB_STAIR.upper, rise: LIB_STAIR.upperRise, run: LIB_STAIR.run, from: 4.5, base: LIB_STAIR.landing, height: 0.9, bar: 0.06, post: 0.05, color: LIB.rail },
  { kind: "panel", near: LIB_NEAR, span: pair(-26.5, 26.5), y: pair(0, LIB_STAIR.podium), out: pair(0, 4.5), color: LIB.podium },
  { kind: "steps", near: LIB_NEAR, span: pair(-LIB_STEPS.upper, LIB_STEPS.upper), count: LIB_STAIR.upper, rise: LIB_STAIR.upperRise, run: LIB_STAIR.run, from: 4.5, base: LIB_STAIR.landing, color: LIB.step },
  { kind: "panel", near: LIB_NEAR, span: pair(-26.5, 26.5), y: pair(0, LIB_STAIR.landing), out: pair(4.5, LIB_STAIR.lowerFrom), color: LIB.podium },
  { kind: "steps", near: LIB_NEAR, span: pair(-LIB_STEPS.lower, LIB_STEPS.lower), count: LIB_STAIR.lower, rise: LIB_STAIR.rise, run: LIB_STAIR.run, from: LIB_STAIR.lowerFrom, color: LIB.step },
  libCheek(-1, pair(0, 2.4), pair(4.5, 7.6)),
  libCheek(1, pair(0, 2.4), pair(4.5, 7.6)),
  libCheek(-1, pair(0, 1.5), pair(7.6, 9.6)),
  libCheek(1, pair(0, 1.5), pair(7.6, 9.6)),
  libPlanter(-1),
  libPlanter(1),
  ...LIB_EAST_BRICK,
  { kind: "grid", near: LIB_WEST, span: LIB_WEST_SPAN, y: pair(0.4, 12.4), out: pair(0.06, 0.16), glass: LIB.glass, barColor: LIB.bar, bar: 0.09, cols: 26, rows: 6 },
  { kind: "piers", near: LIB_WEST, span: LIB_WEST_SPAN, y: pair(0, 12.8), every: 4.4, width: 0.8, out: 0.95, color: LIB.westPier },
  { kind: "panel", near: LIB_WEST, span: pair(-4, 4), y: pair(0, 12.8), out: pair(0, 0.62), color: LIB.westWall },
  // 見 docs/技術規範.md 第 9 節第 123 條「圖書館西面台階」：B59（2026，原標科航北側，其實是圖書館西面入口）約 6 階、比門寬、不鏽鋼扶手。
  { kind: "panel", near: LIB_WEST, span: LIB_WEST_STEPS.span, y: pair(0, LIB_WEST_STEPS.rise * LIB_WEST_STEPS.count), out: pair(0, LIB_WEST_STEPS.landing), color: LIB.step },
  { kind: "steps", near: LIB_WEST, span: LIB_WEST_STEPS.span, count: LIB_WEST_STEPS.count, rise: LIB_WEST_STEPS.rise, run: LIB_WEST_STEPS.run, from: LIB_WEST_STEPS.landing, color: LIB.step },
  { kind: "rails", near: LIB_WEST, span: LIB_WEST_STEPS.span, at: list(0.02, 0.5, 0.98), count: LIB_WEST_STEPS.count, rise: LIB_WEST_STEPS.rise, run: LIB_WEST_STEPS.run, from: LIB_WEST_STEPS.landing, height: LIB_RAIL.height, bar: LIB_RAIL.bar, post: LIB_RAIL.post, color: LIB.rail },
  { kind: "panel", near: LIB_WEST, span: pair(-5.6, -5.0), y: pair(0, 8.0), out: pair(0, 1.2), color: LIB.frame },
  { kind: "panel", near: LIB_WEST, span: pair(5.0, 5.6), y: pair(0, 8.0), out: pair(0, 1.2), color: LIB.frame },
  { kind: "panel", near: LIB_WEST, span: pair(-5.6, 5.6), y: pair(7.3, 8.0), out: pair(0, 1.2), color: LIB.frame },
  // 見 docs/技術規範.md 第 9 節第 118 條「圖書館門廳」：B64 西面入口右側的藍綠色直幅（純色，不寫字）。
  { kind: "panel", near: LIB_WEST, span: pair(6.2, 8.2), y: pair(1.6, 11.2), out: pair(0.96, 1.02), color: LIB.banner },
  { kind: "panel", near: LIB_NEAR, span: LIB_ATTIC.span, y: LIB_ATTIC.y, out: LIB_ATTIC.out, color: LIB_NORTH.attic },
  ...LIB_RAMPS,
  ...libSecond(LIB_NEAR),
);

// 見 docs/技術規範.md 第 9 節第 142 條「行政大樓」：門廊實牆與柱照 R07 改白。
const ADMIN = Object.freeze({ wall: 0xf3f2ee, bay: 0xe6dfcf, glass: 0x6f8290, frame: 0xf2f1ec, soffit: 0x8f8d88, column: 0xf1f0eb, screen: 0xf0efea, step: 0xb5b2ab, door: 0x5a3a2c });
const ADMIN_NEAR = pair(-219.9, 249.8);
const ADMIN_ROWS = list(pair(3.95, 5.65), pair(6.95, 8.65));
// 見 docs/技術規範.md 第 9 節第 139 條「行政大樓入口」：R07、R15 中央是一座二、三樓的圓弧凸窗（每層 6 扇窗、頂上「行政大樓」字）夾在兩道凸出的實牆之間，一樓是四根細方柱撐的平頂門廊、門兩側鏤空花磚。
// 見 docs/技術規範.md 第 9 節第 156 條「行政大樓門廊」：B70 門廊寬約兩個窗開間、出挑約一個半開間（原本寬 15.2、出挑 6.4，比照片寬一倍），改寬 9.2、出挑 4.4（推測）。
export const ADMIN_FRONT = Object.freeze({ bay: 3.4, flank: 6.2, proud: 1.2, bulge: 2.2, top: 10.6, porch: 4.6, porchOut: 5.6, stepFrom: 1.4, columns: list(-4.25, -1.45, 1.45, 4.25), column: 0.32, slitHalf: pair(4.35, 5.25), screenHalf: pair(1.7, 2.6) });
const F = ADMIN_FRONT;
const adminColumn = (s) => ({ kind: "panel", near: ADMIN_NEAR, span: pair(s - F.column / 2, s + F.column / 2), y: pair(0.3, 3.1), out: pair(F.porchOut - 0.5, F.porchOut - 0.5 + F.column), color: ADMIN.column });
const adminSlit = (sign) => ({ kind: "grid", near: ADMIN_NEAR, span: sign > 0 ? F.slitHalf : mirror(F.slitHalf), y: pair(ADMIN_ROWS[0][0], ADMIN_ROWS[1][1]), out: pair(F.proud, F.proud + 0.06), glass: ADMIN.glass, barColor: ADMIN.frame, bar: 0.07, cols: 1, rows: 3 });
const adminScreen = (sign) => ({ kind: "grid", near: ADMIN_NEAR, span: sign > 0 ? F.screenHalf : mirror(F.screenHalf), y: pair(0.3, 2.9), out: pair(F.proud, F.proud + 0.08), glass: ADMIN.door, barColor: ADMIN.screen, bar: 0.09, cols: 3, rows: 8 });

export const ADMIN_MODELS = list(
  { kind: "panel", near: ADMIN_NEAR, span: pair(-F.flank, F.flank), y: pair(0, F.top), out: pair(0, F.proud), color: ADMIN.wall },
  { kind: "bay", near: ADMIN_NEAR, span: pair(-F.bay, F.bay), y: pair(3.62, F.top), from: F.proud, bulge: F.bulge, facets: 12, wall: ADMIN.bay, glass: ADMIN.glass, rows: ADMIN_ROWS, inset: 0.12, frames: Object.freeze({ color: ADMIN.frame, width: 0.07 }) },
  adminSlit(1),
  adminSlit(-1),
  { kind: "panel", near: ADMIN_NEAR, span: pair(-F.porch, F.porch), y: pair(3.1, 3.62), out: pair(F.proud, F.porchOut), color: ADMIN.wall },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-F.porch + 0.3, F.porch - 0.3), y: pair(3.0, 3.1), out: pair(F.proud, F.porchOut - 0.3), color: ADMIN.soffit },
  ...F.columns.map(adminColumn),
  adminScreen(1),
  adminScreen(-1),
  { kind: "panel", near: ADMIN_NEAR, span: pair(-F.porch - 0.3, F.porch + 0.3), y: pair(0, 0.15), out: pair(F.stepFrom, F.porchOut + 0.4), color: ADMIN.step },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-F.porch, F.porch), y: pair(0.15, 0.3), out: pair(F.stepFrom, F.porchOut), color: ADMIN.step },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-F.flank, F.flank), y: pair(0.15, 0.3), out: pair(F.proud, F.stepFrom), color: ADMIN.step },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-1.6, 1.6), y: pair(0.3, 2.7), out: pair(F.proud, F.proud + 0.08), color: ADMIN.door },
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
// 見 docs/技術規範.md 第 9 節第 162 條「科航四面一致」。
export const SCI_TONE = 0x9e9f9a;
const SCI = Object.freeze({ tile: 0xe3e4e0, glass: 0x2e383d, frame: 0x34383b, canopy: 0xa9c2bb, louver: 0x575c60, post: 0x868b8e });
// 見 docs/技術規範.md 第 9 節第 107 條：科航外框照政府圖資後北牆是一整道；第 145 條「R09 鏡射」：面對字牆時門廳在左、字牆在右，門廳改掛在字牆往東 24 公尺（x 約 18），整組左右翻過來。
const SCI_FACE = pair(-6, 286.7);
const SCI_LOBBY = SCI_FACE;
const SCI_LOBBY_AT = -24;
const lobbySpan = (from, to) => pair(SCI_LOBBY_AT - to, SCI_LOBBY_AT - from);

// 見 docs/技術規範.md 第 9 節第 142 條「科航館」：R09 字牌那面牆幾乎沒有窗（只有上下兩道寬約 4.8 公尺的橫向百葉＋頂上一道窗），百葉是淺框深色橫條；門廳上方每層一道外伸遮陽板。
// 見 docs/技術規範.md 第 9 節第 145 條「科航字牆」：外推 0.13 蓋過窗框與窗台，字牆上只剩百葉；字牌（campusGroundsConfig.js 的 sciName）跟著外移。
// 見 docs/技術規範.md 第 9 節第 149 條「科航字牆窗台痕」：窗台零件伸出 0.16，字牆 0.13 蓋不住，外推到 0.2。
const SCI_WALL = Object.freeze({ span: pair(-9, 9), y: pair(0, 12.6), out: pair(0, 0.2), color: 0xf1f1ed });
const SCI_GRILLE = Object.freeze({ span: pair(-2.4, 2.4), bar: 0xb4b7b6, rows: 5, out: pair(0.21, 0.31) });
const sciGrille = (y, glass = SCI.louver, rows = SCI_GRILLE.rows) => ({ kind: "grid", near: SCI_FACE, span: SCI_GRILLE.span, y, out: SCI_GRILLE.out, glass, barColor: SCI_GRILLE.bar, bar: 0.06, cols: 1, rows });
// 見 docs/技術規範.md 第 9 節第 156 條「科航斜撐」：B01 巷內右手邊（科航北面西段，正值朝西）每層一個 X 形鋼斜撐的開間，後面深色玻璃（開間數、寬度推測）。
// 見 docs/技術規範.md 第 9 節第 159 條「科航層數」：斜撐開間跟著樓層數一路到頂（一樓 4.2、每層 3.6）。
const SCI_STOREYS = Object.freeze({ first: 4.2, each: 3.6, base: 0.6 });
const sciBraceLevels = (storeys) => list(SCI_STOREYS.base, ...Array.from({ length: storeys }, (_, index) => SCI_STOREYS.first + index * SCI_STOREYS.each));
const SCI_BRACE = Object.freeze({ bays: list(pair(12.6, 18.8), pair(18.8, 25)), levels: sciBraceLevels(CAMPUS_LEVELS.科學與航太館), out: 0.45, size: 0.2, glass: 0x394147, steel: 0x9ea3a6, post: 0.32, beam: 0.28 });
const braceStruts = (width) => list(...SCI_BRACE.levels.slice(1).flatMap((top, index) => {
  const bottom = SCI_BRACE.levels[index];
  return [{ from: list(0, bottom, SCI_BRACE.out), to: list(width, top, SCI_BRACE.out) }, { from: list(width, bottom, SCI_BRACE.out), to: list(0, top, SCI_BRACE.out) }];
}));
function sciBraceBay([s0, s1]) {
  const { levels, out, size, glass, steel, post, beam } = SCI_BRACE;
  const [low, high] = [levels[0], levels[levels.length - 1]];
  const steelPanel = (span, y) => ({ kind: "panel", near: SCI_FACE, span, y, out: pair(0, out + size), color: steel, fixed: true });
  return [
    { kind: "grid", near: SCI_FACE, span: pair(s0, s1), y: pair(low, high), out: pair(0.02, 0.1), glass, barColor: steel, bar: 0.08, cols: 2, rows: levels.length - 1, fixed: true },
    steelPanel(pair(s0 - post / 2, s0 + post / 2), pair(0, high + beam)),
    steelPanel(pair(s1 - post / 2, s1 + post / 2), pair(0, high + beam)),
    ...levels.slice(1).map((y) => steelPanel(pair(s0, s1), pair(y, y + beam))),
    { kind: "struts", near: SCI_FACE, span: pair(s0, s1), struts: braceStruts(s1 - s0), size, color: steel, fixed: true },
  ];
}
// 見 docs/技術規範.md 第 9 節第 159 條「科航南面」：A65（96 巷往北）南面是灰色清水框架，每層一道外凸陽台板＋實心欄牆（開間、出挑推測）。
const SCI_SOUTH = Object.freeze({ near: pair(-3, 300), span: pair(-31, 31), color: 0x9d9e99, slab: Object.freeze({ thick: 0.22, out: pair(0, 1.3) }), rail: Object.freeze({ thick: 0.95, out: pair(1.18, 1.32) }), pier: Object.freeze({ every: 6.2, width: 0.5 }) });
const sciSouthLevels = (lift) => list(...SCI_BRACE.levels.slice(1, -1).map((y) => y + lift));
const SCI_SOUTH_MODELS = [
  { kind: "ledges", near: SCI_SOUTH.near, span: SCI_SOUTH.span, levels: sciSouthLevels(-SCI_SOUTH.slab.thick), thick: SCI_SOUTH.slab.thick, out: SCI_SOUTH.slab.out, color: SCI_SOUTH.color, fixed: true },
  { kind: "ledges", near: SCI_SOUTH.near, span: SCI_SOUTH.span, levels: sciSouthLevels(0), thick: SCI_SOUTH.rail.thick, out: SCI_SOUTH.rail.out, color: SCI_SOUTH.color, fixed: true },
  { kind: "piers", near: SCI_SOUTH.near, span: SCI_SOUTH.span, y: pair(0, SCI_BRACE.levels[SCI_BRACE.levels.length - 1]), every: SCI_SOUTH.pier.every, width: SCI_SOUTH.pier.width, out: SCI_SOUTH.rail.out[1], color: SCI_SOUTH.color, fixed: true },
];
export const SCI_MODELS = list(
  ...SCI_SOUTH_MODELS,
  { kind: "grid", near: SCI_LOBBY, span: lobbySpan(-4.2, 4.2), y: pair(0, 8.2), out: pair(0.05, 0.14), glass: SCI.glass, barColor: SCI.frame, bar: 0.12, cols: 6, rows: 6 },
  { kind: "panel", near: SCI_LOBBY, span: lobbySpan(-4.6, 6.4), y: pair(7.6, 7.85), out: pair(0, 3.2), color: SCI.canopy },
  { kind: "panel", near: SCI_LOBBY, span: lobbySpan(-4.6, -4.25), y: pair(0, 7.6), out: pair(2.8, 3.15), color: SCI.post },
  { kind: "ledges", near: SCI_LOBBY, span: lobbySpan(-5.4, 5.4), levels: list(9.4, 12.6), thick: 0.14, out: pair(0, 0.85), color: SCI.tile },
  { kind: "panel", near: SCI_FACE, span: SCI_WALL.span, y: SCI_WALL.y, out: SCI_WALL.out, color: SCI_WALL.color },
  sciGrille(pair(3.1, 3.8)),
  sciGrille(pair(6.5, 7.2)),
  sciGrille(pair(9.6, 10.6), 0x4a5257, 2),
  ...SCI_BRACE.bays.flatMap(sciBraceBay),
);

const WENHWA = Object.freeze({ glass: 0x3f494e, frame: 0x8e9192, band: 0x3b3e41, fin: 0xc7c9c9, wall: 0xb4b5b1, shop: 0x30363a, column: 0xb7b8b3, slab: 0xaaaba6, parapet: 0xb0b1ac });
const WENHWA_NORTH = pair(-272.73, -72.15);
const WENHWA_NORTH_SPAN = pair(-25.1, 24.7);
const WENHWA_SOUTH = pair(-270.56, -9.35);

// 見 docs/技術規範.md 第 9 節第 80 條：北段臨街是店面＋長花台＋鋁鰭片（A21、A23），南段是架空圓柱＋退縮玻璃店面＋上層陽台（A13、A18、A20）。
export const WENHWA_NORTH_MODELS = list(
  { kind: "panel", near: WENHWA_NORTH, span: WENHWA_NORTH_SPAN, y: pair(0, 1.05), out: pair(0.6, 2.5), color: WENHWA.wall },
  // 第 156 條「文華北面玻璃」：玻璃往外移到窗台外，窗台不再穿出玻璃閃爍。
  { kind: "grid", near: WENHWA_NORTH, span: WENHWA_NORTH_SPAN, y: pair(1.05, 4.0), out: pair(0.2, 0.28), glass: WENHWA.glass, barColor: WENHWA.frame, bar: 0.08, cols: 28, rows: 2 },
  { kind: "panel", near: WENHWA_NORTH, span: pair(-1.9, 11.1), y: pair(4.0, 4.75), out: pair(0, 0.35), color: WENHWA.band },
  { kind: "panel", near: WENHWA_NORTH, span: WENHWA_NORTH_SPAN, y: pair(4.75, 5.05), out: pair(0, 1.4), color: WENHWA.wall },
  // 見 docs/技術規範.md 第 9 節第 164 條「北段鋁鰭片」：A15 鰭片整面密排、看不到後面的窗，原本每 1.25 公尺一片 7 公分寬只像幾條細線。
  { kind: "piers", near: WENHWA_NORTH, span: WENHWA_NORTH_SPAN, y: pair(5.05, 12.4), every: 0.55, width: 0.16, out: 0.6, color: WENHWA.fin, fullOnly: true },
);

// 見 docs/技術規範.md 第 9 節第 159 條「戶外梯」：沿牆面平行的一跑直梯（一級一塊）＋兩側斜扶手與立柱；from 是地面那端、to 是上端（span 座標）。
// 見 docs/技術規範.md 第 9 節第 162 條「扶手高度」。
const OUTDOOR_STAIR = Object.freeze({ rise: 0.17, tread: 0.12, rail: 0.9, post: 1.6, bar: 0.05, stringer: 0.14, step: 0xc4c3bd, railColor: 0xe9e9e5 });
const stairStep = ({ near, from, to, top, out }, index, count) => {
  const [a, b] = [from + ((to - from) * index) / count, from + ((to - from) * (index + 1)) / count];
  const y = (top * (index + 1)) / count;
  return { kind: "panel", near, span: pair(Math.min(a, b), Math.max(a, b)), y: pair(Math.max(0, y - OUTDOOR_STAIR.tread), y), out, color: OUTDOOR_STAIR.step, fixed: true };
};
const stairStringers = ({ near, from, to, top, out }) => ({ kind: "struts", near, span: pair(0, 0), struts: list(...out.map((t) => ({ from: [from, 0, t], to: [to, top - OUTDOOR_STAIR.tread, t] }))), size: OUTDOOR_STAIR.stringer, color: OUTDOOR_STAIR.step, fixed: true });
const stairRail = ({ from, to, top }, t) => {
  const posts = Math.max(1, Math.round(Math.abs(to - from) / OUTDOOR_STAIR.post));
  const at = (k) => [from + ((to - from) * k) / posts, (top * k) / posts];
  const uprights = Array.from({ length: posts + 1 }, (_, k) => ({ from: [at(k)[0], at(k)[1], t], to: [at(k)[0], at(k)[1] + OUTDOOR_STAIR.rail, t] }));
  return [{ from: [from, OUTDOOR_STAIR.rail, t], to: [to, top + OUTDOOR_STAIR.rail, t] }, ...uprights];
};
const outdoorStair = (spec) => {
  const count = Math.round(spec.top / OUTDOOR_STAIR.rise);
  const rails = spec.out.flatMap((t) => stairRail(spec, t));
  return [
    ...Array.from({ length: count }, (_, index) => stairStep(spec, index, count)),
    stairStringers(spec),
    { kind: "struts", near: spec.near, span: pair(0, 0), struts: list(...rails), size: OUTDOOR_STAIR.bar, color: OUTDOOR_STAIR.railColor, fixed: true },
  ];
};

export const WENHWA_SOUTH_MODELS = list(
  ...outdoorStair({ near: WENHWA_SOUTH, from: 29.6, to: 22.1, top: 4.6, out: pair(0.4, 1.8) }),
  { kind: "grid", near: WENHWA_SOUTH, span: pair(-20.6, 19.6), y: pair(0.2, 3.4), out: pair(0.02, 0.1), glass: WENHWA.shop, barColor: WENHWA.frame, bar: 0.08, cols: 16, rows: 1 },
  { kind: "columns", near: WENHWA_SOUTH, span: pair(-22.1, 22.1), at: list(2.4, 9.6, 16.8, 24, 31.2, 38.4), t: 1.75, radius: 0.32, y: pair(0, 3.6), sides: 12, color: WENHWA.column },
  { kind: "panel", near: WENHWA_SOUTH, span: pair(-22.1, 22.1), y: pair(3.6, 4.1), out: pair(0, 2.2), color: WENHWA.slab },
  { kind: "panel", near: WENHWA_SOUTH, span: pair(-17.5, -9.5), y: pair(6.4, 6.62), out: pair(0, 1.3), color: WENHWA.slab },
  { kind: "panel", near: WENHWA_SOUTH, span: pair(-17.5, -9.5), y: pair(6.62, 7.05), out: pair(1.18, 1.3), color: WENHWA.parapet },
  { kind: "panel", near: WENHWA_SOUTH, span: pair(5.5, 13.5), y: pair(6.4, 6.62), out: pair(0, 1.3), color: WENHWA.slab },
  { kind: "panel", near: WENHWA_SOUTH, span: pair(5.5, 13.5), y: pair(6.62, 7.05), out: pair(1.18, 1.3), color: WENHWA.parapet },
);

const ZHONGQIN = Object.freeze({ column: 0xeeeeea, canopy: 0xe6e6e1, step: 0xb5b3ad, lobby: 0x4f5c66, mullion: 0xc4c7c5, bar: 0.1, cols: 8, rows: 3 });
const ZHONGQIN_FRONT = pair(-225, 208.4);
// 見 docs/技術規範.md 第 9 節第 154 條「台階級深」：6 級×0.36 改×0.30，下緣（離牆 7.16）不動，平台往外延到 5.36。
export const ZQ_STAIR = Object.freeze({ from: 5.36, run: 0.3 });
// 見 docs/技術規範.md 第 9 節第 139 條「忠勤門廊」：R06、r22 門廊是成對的方柱、兩柱之間中段一道橫樑（原本圓柱）。
const ZHONGQIN_PAIRS = list(pair(-7.3, -6.2), pair(-2.1, -1.0), pair(1.0, 2.1), pair(6.2, 7.3));
const ZQ_COL = Object.freeze({ half: 0.36, t: pair(3.84, 4.56), y: pair(0.9, 7.6), tie: pair(4.0, 4.55) });
const zqPair = ([a, b]) => [
  ...[a, b].map((s) => ({ kind: "panel", near: ZHONGQIN_FRONT, span: pair(s - ZQ_COL.half, s + ZQ_COL.half), y: ZQ_COL.y, out: ZQ_COL.t, color: ZHONGQIN.column })),
  { kind: "panel", near: ZHONGQIN_FRONT, span: pair(a, b), y: ZQ_COL.tie, out: pair(ZQ_COL.t[0] + 0.08, ZQ_COL.t[1] - 0.08), color: ZHONGQIN.column },
];

export const ZHONGQIN_MODELS = list(
  // 見 docs/技術規範.md 第 9 節第 151 條「忠勤門廳」：門廳整片近黑色板看起來像黑牆，改成帶分格框的深色玻璃（分格推測）。
  { kind: "grid", near: ZHONGQIN_FRONT, span: pair(-8, 8), y: pair(0, 6.6), out: pair(0, 0.08), glass: ZHONGQIN.lobby, barColor: ZHONGQIN.mullion, bar: ZHONGQIN.bar, cols: ZHONGQIN.cols, rows: ZHONGQIN.rows },
  ...ZHONGQIN_PAIRS.flatMap(zqPair),
  { kind: "panel", near: ZHONGQIN_FRONT, span: pair(-9.2, 9.2), y: pair(7.6, 8.4), out: pair(0, 5.2), color: ZHONGQIN.canopy },
  { kind: "panel", near: ZHONGQIN_FRONT, span: pair(-9.2, 9.2), y: pair(0, 0.9), out: pair(0, ZQ_STAIR.from), color: ZHONGQIN.step },
  { kind: "steps", near: ZHONGQIN_FRONT, span: pair(-7, 7), count: 6, rise: 0.15, run: ZQ_STAIR.run, from: ZQ_STAIR.from, color: ZHONGQIN.step },
);


// 見 docs/技術規範.md 第 9 節第 80 條：商學大樓南面圓筒玻璃磚樓梯間（A55、B05，位置推測在東段）。土木水利館樓梯塔見第 178 條（venue/civilHallConfig.js）。
export const BUSINESS_MODELS = list({ kind: "columns", near: pair(76, 302.8), span: pair(0, 0), at: list(0), t: 0.7, radius: 2.3, y: pair(0, 36.2), sides: 18, color: 0xc7d1cf });

// 見 docs/技術規範.md 第 9 節第 130 條「育樂館一樓」：B13、B15 一樓開口上緣約 3 公尺，上面是外凸的分段金屬板帶（兼雨遮），一樓在陰影裡。
// 育樂館一樓 5.0 跟全校 4.2 不同，這組照實際公尺寫、不用 lifted 換算。
// 見 docs/技術規範.md 第 9 節第 149 條「育樂館比例」：B13 用門高 2.1 當尺規（板縫 6.3 公尺對得上），板帶下緣 3.5、高約 2.2。
// 見 docs/技術規範.md 第 9 節第 151 條「育樂館店面玻璃」：一樓在板帶陰影裡，0x2f383d 的玻璃看起來是整片黑板，調亮成反光的灰綠玻璃（推測）。
const REC = Object.freeze({ band: pair(3.4, 5.4), out: pair(0, 1.2), panel: 0xcfd2d2, joint: 0xb3b8ba, glass: 0x56656c, frame: 0x8e9192, shop: pair(0.15, 2.9) });
const recBand = (near, span) => [
  { kind: "panel", near, span, y: REC.band, out: REC.out, color: REC.panel },
  { kind: "piers", near, span, y: REC.band, every: 6.2, width: 0.22, out: REC.out[1] + 0.06, color: REC.joint },
];
const recAt = (x, z) => pair(x, z - REC_NORTH);
const recShop = (span, cols) => ({ kind: "grid", near: recAt(-233.65, 28.6), span, y: REC.shop, out: pair(0.02, 0.1), glass: REC.glass, barColor: REC.frame, bar: 0.08, cols, rows: 2 });
// 見 docs/技術規範.md 第 9 節第 156 條「育樂館一樓店面」：B13 北面兩端是店面（玻璃上一道紅色招牌板，素面不寫字），中段格窗下一道鐵捲門。
const REC_SHOP = Object.freeze({ sign: pair(2.9, 3.4), signOut: pair(0, 0.26), signColor: 0xb3352d, shutter: pair(0.15, 1.1), shutterOut: pair(0.1, 0.16), shutterColor: 0xb0583c });
const recSign = (span) => ({ kind: "panel", near: recAt(-233.65, 28.6), span, y: REC_SHOP.sign, out: REC_SHOP.signOut, color: REC_SHOP.signColor, fixed: true });
// 見 docs/技術規範.md 第 9 節第 159 條「育樂館西面」：G3、B15 西面一樓是深色店面＋素面白招牌板，二樓下半是分段白板、上半一道深色凹窗帶（每段寬、招牌位置推測）。
const REC_WEST = Object.freeze({ near: recAt(-260.1, 67.7), span: pair(-36.5, 36.5), strip: pair(7.0, 8.15), stripOut: pair(0.13, 0.19), stripGlass: 0x3e484e, cols: 24, shops: list(pair(-31, -20.5), pair(-14, -3.5), pair(4.5, 15), pair(21.5, 30)), sign: pair(2.95, 3.35), signOut: pair(0.04, 0.12), signColor: 0xe6e4dd });
const recWestShop = (span) => [
  { kind: "grid", near: REC_WEST.near, span, y: REC.shop, out: pair(0.02, 0.1), glass: REC.glass, barColor: REC.frame, bar: 0.08, cols: 4, rows: 2 },
  { kind: "panel", near: REC_WEST.near, span: pair(span[0] + 1, span[1] - 1), y: REC_WEST.sign, out: REC_WEST.signOut, color: REC_WEST.signColor, fixed: true },
];
const REC_WEST_MODELS = [
  { kind: "grid", near: REC_WEST.near, span: REC_WEST.span, y: REC_WEST.strip, out: REC_WEST.stripOut, glass: REC_WEST.stripGlass, barColor: REC.joint, bar: 0.12, cols: REC_WEST.cols, rows: 1 },
  ...REC_WEST.shops.flatMap(recWestShop),
  ...outdoorStair({ near: REC_WEST.near, from: 28.6, to: 36.4, top: 5.0, out: pair(1.3, 2.5) }),
];
export const REC_MODELS = list(
  ...recBand(recAt(-233.65, 28.6), pair(-27.9, 27.9)),
  ...REC_WEST_MODELS,
  ...recBand(recAt(-260.1, 67.7), pair(-37.5, 37.5)),
  ...recBand(recAt(-204.3, 65.5), pair(-37.5, 37.5)),
  recShop(pair(-26.5, -13), 6),
  recShop(pair(-11, -5.5), 3),
  recShop(pair(20, 26.5), 3),
  recSign(pair(-26.5, -13)),
  recSign(pair(20, 26.5)),
  { kind: "panel", near: recAt(-233.65, 28.6), span: pair(-11, -5.5), y: REC_SHOP.shutter, out: REC_SHOP.shutterOut, color: REC_SHOP.shutterColor, fixed: true },
  ...recSecond(recAt),
);

// 見 docs/技術規範.md 第 9 節第 82 條：台階與台座的石材面（顏色要跟上面 steps／panel 的 color 完全一樣才會套到）。
export const STEP_COLORS = Object.freeze({ library: Object.freeze([LIB.step]), others: Object.freeze([ADMIN.step, ZHONGQIN.step, 0xb2aca2]), podium: Object.freeze([LIB.podium]) });
