// 規則見 docs/技術規範.md 第 9 節第 60、79 條（逢甲校舍專屬模型）。span 以 near 點為 0，正值是「面對這一面時的右手邊」。
import { wenhwaUpper } from "./wenhwaFins.js";
import { ZQ_COLORS } from "./zhongqinConfig.js";
import { CAMPUS_LEVELS, RAMP_RAIL_BARS, REC_NORTH } from "./campusMassConfig.js";
import { libSecond, recSecond } from "./campusFacadeSecond.js";
import { LIBRARY_HALL_MODELS } from "./libraryHallModels.js";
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
  { kind: "grid", near: LIB_WEST, span: LIB_WEST_SPAN, y: pair(0.4, 12.4), out: pair(0.06, 0.16), glass: LIB.glass, barColor: LIB.bar, bar: 0.09, cols: 26, rows: 6 },
  { kind: "piers", near: LIB_WEST, span: LIB_WEST_SPAN, y: pair(0, 12.8), every: 4.4, width: 0.8, out: 0.95, color: LIB.westPier },
  // 見 docs/技術規範.md 第 9 節第 180 條。
  ...LIBRARY_HALL_MODELS,
  { kind: "panel", near: LIB_NEAR, span: LIB_ATTIC.span, y: LIB_ATTIC.y, out: LIB_ATTIC.out, color: LIB_NORTH.attic },
  ...LIB_RAMPS,
  ...libSecond(LIB_NEAR),
);

const QIU_NEAR = pair(-93.5, 277.4);

// 見 docs/技術規範.md 第 9 節第 97 條「丘逢甲紀念館台階」（R13、R11：入口在半地下室上面約 3.3 公尺，窄的上段、平台、寬的下段、兩端石座；原本共 1.5）。
const QIU_STONE = 0xb2aca2;
const QIU_STAIR = Object.freeze({ top: 3.3, landing: 1.2, rise: 0.15, run: 0.3, upper: 14, lower: 8 });
// 牆面與門廊見 docs/技術規範.md 第 9 節第 193 條（qiuHall*.js）。
export const QIU_STAIRS = list(
  { kind: "panel", near: QIU_NEAR, span: pair(-5.5, 5.5), y: pair(0, QIU_STAIR.top), out: pair(0, 1), color: QIU_STONE },
  { kind: "steps", near: QIU_NEAR, span: pair(-5.5, 5.5), count: QIU_STAIR.upper, rise: QIU_STAIR.rise, run: QIU_STAIR.run, from: 1, base: QIU_STAIR.landing, color: QIU_STONE },
  { kind: "panel", near: QIU_NEAR, span: pair(-12, 12), y: pair(0, QIU_STAIR.landing), out: pair(5.2, 7.2), color: QIU_STONE },
  { kind: "steps", near: QIU_NEAR, span: pair(-12, 12), count: QIU_STAIR.lower, rise: QIU_STAIR.rise, run: QIU_STAIR.run, from: 7.2, color: QIU_STONE },
  { kind: "panel", near: QIU_NEAR, span: pair(-6.1, -5.5), y: pair(0, 2.4), out: pair(1, 5.2), color: QIU_STONE },
  { kind: "panel", near: QIU_NEAR, span: pair(5.5, 6.1), y: pair(0, 2.4), out: pair(1, 5.2), color: QIU_STONE },
  { kind: "panel", near: QIU_NEAR, span: pair(-13.3, -12), y: pair(0, 1), out: pair(6.5, 9.6), color: QIU_STONE },
  { kind: "panel", near: QIU_NEAR, span: pair(12, 13.3), y: pair(0, 1), out: pair(6.5, 9.6), color: QIU_STONE },
);

// 見 docs/技術規範.md 第 9 節第 193 條：科學與航太館的零件在 sciAero*.js。
export const SCI_TONE = 0x9e9f9a;

// 見 docs/技術規範.md 第 9 節第 164 條「第二輪比例」。
const WENHWA_NORTH = pair(-284.62, -72.15);
const WENHWA_SOUTH = pair(-278.96, -9.35);

// 見 docs/技術規範.md 第 9 節第 80 條：北段臨街是店面＋長花台＋鋁鰭片（A21、A23），南段是架空圓柱＋退縮玻璃店面＋上層陽台（A13、A18、A20）。
// 第 164 條「第三輪」：外框退 2.3 公尺，一樓店面與花台改由 venue/mosNorth.js 建，這裡只留二樓以上。
export const WENHWA_NORTH_MODELS = list(...wenhwaUpper(WENHWA_NORTH));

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

// 第 164 條「第三輪」：外框退 6.5 公尺，架空層與上層量體改由 venue/mosSouth.js 建，這裡只留南端戶外梯。
export const WENHWA_SOUTH_MODELS = list(...outdoorStair({ near: WENHWA_SOUTH, from: 29.6, to: 22.1, top: 4.6, out: pair(6.9, 8.3) }));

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
const ADMIN_STEP = 0xb5b2ab;
export const STEP_COLORS = Object.freeze({ library: Object.freeze([LIB.step]), others: Object.freeze([ADMIN_STEP, 0xb5b3ad, ZQ_COLORS.step, 0xb2aca2]), podium: Object.freeze([LIB.podium]) });
