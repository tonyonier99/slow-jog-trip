import { wenhwaUpper } from "./wenhwaFins.js";
import { ZQ_COLORS } from "./zhongqinConfig.js";
import { CAMPUS_LEVELS, RAMP_RAIL_BARS, REC_NORTH } from "./campusMassConfig.js";
import { libSecond, recSecond } from "./campusFacadeSecond.js";
import { LIBRARY_HALL_MODELS } from "./libraryHallModels.js";
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" && !Array.isArray(item) ? Object.freeze(item) : item)));
const pair = (a, b) => Object.freeze([a, b]);

const LIB = Object.freeze({ glass: 0x5f7682, bar: 0xc4c7c4, pier: 0xdcdcd7, wall: 0xe4e4df, flank: 0xeeece6, canopy: 0xb3b8bb, canopyEdge: 0xd6d9da, strut: 0x9ea3a6, rail: 0xc8cdd0, step: 0xa9a8a3, podium: 0x9d9c97, banner: 0x3e9a9a, frame: 0xe9e8e3, westPier: 0xdedfda, westWall: 0xdcdcd7, door: 0x353d43, doorBar: 0xa3a7a8, planter: 0xb9b8b2 });
export const LIB_NORTH = Object.freeze({ pier: 0xf1f2ee, attic: 0xf3f4f0, flank: LIB.flank });
const LIB_NEAR = pair(-26, 221.5);
const LIB_WEST = pair(-52, 250);
const LIB_WEST_SPAN = pair(-28, 27.1);

const LIB_STAIR = Object.freeze({ podium: 2.85, landing: 0.6, rise: 0.15, run: 0.3, upper: 17, upperRise: (2.85 - 0.6) / 17, lower: 4, lowerFrom: 11.76 });
export const LIB_STEPS = Object.freeze({ upper: 6.2, lower: 11.5, cheek: 7.4, planter: pair(11.5, 20), planterOut: pair(11.6, 12.9), planterTop: 0.75 });
const LIB_RAIL = Object.freeze({ height: 0.9, every: 1.5, post: 0.05, bar: 0.05, inset: 0.08, color: LIB.rail });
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
  ...LIBRARY_HALL_MODELS,
  { kind: "panel", near: LIB_NEAR, span: LIB_ATTIC.span, y: LIB_ATTIC.y, out: LIB_ATTIC.out, color: LIB_NORTH.attic },
  ...LIB_RAMPS,
  ...libSecond(LIB_NEAR),
);

const QIU_NEAR = pair(-93.5, 277.4);

const QIU_STONE = 0xb2aca2;
const QIU_STAIR = Object.freeze({ top: 3.3, landing: 1.2, rise: 0.15, run: 0.3, upper: 14, lower: 8 });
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

export const SCI_TONE = 0x9e9f9a;

const WENHWA_NORTH = pair(-284.62, -72.15);
const WENHWA_SOUTH = pair(-278.96, -9.35);

export const WENHWA_NORTH_MODELS = list(...wenhwaUpper(WENHWA_NORTH));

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

export const WENHWA_SOUTH_MODELS = list(...outdoorStair({ near: WENHWA_SOUTH, from: 29.6, to: 22.1, top: 4.6, out: pair(6.9, 8.3) }));

export const BUSINESS_MODELS = list({ kind: "columns", near: pair(76, 302.8), span: pair(0, 0), at: list(0), t: 0.7, radius: 2.3, y: pair(0, 36.2), sides: 18, color: 0xc7d1cf });

const REC = Object.freeze({ band: pair(3.4, 5.4), out: pair(0, 1.2), panel: 0xcfd2d2, joint: 0xb3b8ba, glass: 0x56656c, frame: 0x8e9192, shop: pair(0.15, 2.9) });
const recBand = (near, span) => [
  { kind: "panel", near, span, y: REC.band, out: REC.out, color: REC.panel },
  { kind: "piers", near, span, y: REC.band, every: 6.2, width: 0.22, out: REC.out[1] + 0.06, color: REC.joint },
];
const recAt = (x, z) => pair(x, z - REC_NORTH);
const recShop = (span, cols) => ({ kind: "grid", near: recAt(-233.65, 28.6), span, y: REC.shop, out: pair(0.02, 0.1), glass: REC.glass, barColor: REC.frame, bar: 0.08, cols, rows: 2 });
const REC_SHOP = Object.freeze({ sign: pair(2.9, 3.4), signOut: pair(0, 0.26), signColor: 0xb3352d, shutter: pair(0.15, 1.1), shutterOut: pair(0.1, 0.16), shutterColor: 0xb0583c });
const recSign = (span) => ({ kind: "panel", near: recAt(-233.65, 28.6), span, y: REC_SHOP.sign, out: REC_SHOP.signOut, color: REC_SHOP.signColor, fixed: true });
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

const ADMIN_STEP = 0xb5b2ab;
export const STEP_COLORS = Object.freeze({ library: Object.freeze([LIB.step]), others: Object.freeze([ADMIN_STEP, 0xb5b3ad, ZQ_COLORS.step, 0xb2aca2]), podium: Object.freeze([LIB.podium]) });
