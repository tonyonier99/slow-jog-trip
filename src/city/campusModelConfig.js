// 規則見 docs/技術規範.md 第 9 節第 60 條（逢甲校舍專屬模型）。span 以 near 點為 0，正值是「面對這一面時的右手邊」。
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" && !Array.isArray(item) ? Object.freeze(item) : item)));
const pair = (a, b) => Object.freeze([a, b]);

const LIB = Object.freeze({ glass: 0x7f9098, bar: 0xc4c7c4, pier: 0xaeafab, wall: 0xa8a9a5, canopy: 0x8a8f93, step: 0xa9a8a3 });
const LIB_NEAR = pair(-26, 221.5);

export const LIBRARY_MODELS = list(
  { kind: "grid", near: LIB_NEAR, span: pair(-26.5, 26.5), y: pair(0.4, 12.4), out: pair(0.06, 0.16), glass: LIB.glass, barColor: LIB.bar, bar: 0.09, cols: 24, rows: 6 },
  { kind: "piers", near: LIB_NEAR, span: pair(-26.5, 26.5), y: pair(0, 12.8), every: 4.4, width: 0.8, out: 0.95, color: LIB.pier },
  { kind: "panel", near: LIB_NEAR, span: pair(-13.5, -6), y: pair(0, 12.8), out: pair(0, 0.62), color: LIB.wall },
  { kind: "panel", near: LIB_NEAR, span: pair(6.5, 10.5), y: pair(0, 12.8), out: pair(0, 0.62), color: LIB.wall },
  { kind: "gull", near: LIB_NEAR, span: pair(-5.6, 5.6), low: 5.9, high: 4.9, depth: 4.2, thick: 0.18, color: LIB.canopy, post: 0.22 },
  { kind: "steps", near: LIB_NEAR, span: pair(-6.5, 6.5), count: 8, rise: 0.18, run: 0.34, from: 0, color: LIB.step },
  { kind: "panel", near: LIB_NEAR, span: pair(-15, 15), y: pair(12.8, 18.6), out: pair(-9, -3.2), color: LIB.wall },
);

const ADMIN = Object.freeze({ wall: 0xeceae4, bay: 0xeeece6, glass: 0x8796a0, soffit: 0x8f8d88, column: 0xdcdad3, door: 0x5a3a2c });
const ADMIN_NEAR = pair(-223.4, 254.3);

export const ADMIN_MODELS = list(
  { kind: "panel", near: ADMIN_NEAR, span: pair(-5.6, 5.6), y: pair(0, 9.9), out: pair(0, 1.4), color: ADMIN.wall },
  { kind: "bay", near: ADMIN_NEAR, span: pair(-3.7, 3.7), y: pair(3.2, 9.9), from: 1.4, bulge: 1.5, facets: 10, wall: ADMIN.bay, glass: ADMIN.glass, rows: list(pair(3.8, 5.5), pair(6.8, 8.5)), inset: 0.14 },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-5.05, -4.2), y: pair(3.9, 5.5), out: pair(1.4, 1.45), color: ADMIN.glass },
  { kind: "panel", near: ADMIN_NEAR, span: pair(4.2, 5.05), y: pair(3.9, 5.5), out: pair(1.4, 1.45), color: ADMIN.glass },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-5.05, -4.2), y: pair(7.0, 8.6), out: pair(1.4, 1.45), color: ADMIN.glass },
  { kind: "panel", near: ADMIN_NEAR, span: pair(4.2, 5.05), y: pair(7.0, 8.6), out: pair(1.4, 1.45), color: ADMIN.glass },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-6.2, 6.2), y: pair(2.95, 3.35), out: pair(1.4, 6.2), color: ADMIN.wall },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-5.9, 5.9), y: pair(2.85, 2.95), out: pair(1.4, 5.9), color: ADMIN.soffit },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-4.75, -4.3), y: pair(0, 2.85), out: pair(5.3, 5.75), color: ADMIN.column },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-1.85, -1.4), y: pair(0, 2.85), out: pair(5.3, 5.75), color: ADMIN.column },
  { kind: "panel", near: ADMIN_NEAR, span: pair(1.4, 1.85), y: pair(0, 2.85), out: pair(5.3, 5.75), color: ADMIN.column },
  { kind: "panel", near: ADMIN_NEAR, span: pair(4.3, 4.75), y: pair(0, 2.85), out: pair(5.3, 5.75), color: ADMIN.column },
  { kind: "panel", near: ADMIN_NEAR, span: pair(-1.6, 1.6), y: pair(0, 2.4), out: pair(1.4, 1.48), color: ADMIN.door },
);

const QIU_NEAR = pair(-97, 281.9);

export const QIU_MODELS = list(
  { kind: "grid", near: QIU_NEAR, span: pair(-31.2, 31.2), y: pair(16.25, 18.75), out: pair(0.06, 0.12), glass: 0x4f6169, barColor: 0x3b3f43, bar: 0.07, cols: 32, rows: 1 },
  { kind: "panel", near: QIU_NEAR, span: pair(-31.2, -5.2), y: pair(0.2, 2.9), out: pair(0.02, 0.06), color: 0x50565a },
  { kind: "panel", near: QIU_NEAR, span: pair(5.2, 31.2), y: pair(0.2, 2.9), out: pair(0.02, 0.06), color: 0x50565a },
  { kind: "steps", near: QIU_NEAR, span: pair(-5, 5), count: 4, rise: 0.16, run: 0.38, from: 3.2, color: 0xb2aca2 },
);

const SCI = Object.freeze({ tile: 0xe3e4e0, glass: 0x2e383d, frame: 0x34383b, canopy: 0xa9c2bb, louver: 0x575c60 });
const SCI_LOBBY = pair(-36, 287.8);
const SCI_FACE = pair(-6, 292.8);

export const SCI_MODELS = list(
  { kind: "grid", near: SCI_LOBBY, span: pair(-4.2, 4.2), y: pair(0, 8.2), out: pair(0.05, 0.14), glass: SCI.glass, barColor: SCI.frame, bar: 0.12, cols: 6, rows: 6 },
  { kind: "panel", near: SCI_LOBBY, span: pair(-4.6, 6.4), y: pair(7.6, 7.85), out: pair(0, 3.2), color: SCI.canopy },
  { kind: "panel", near: SCI_LOBBY, span: pair(-4.6, -4.25), y: pair(0, 7.6), out: pair(2.8, 3.15), color: SCI.frame },
  { kind: "panel", near: SCI_FACE, span: pair(-3.6, 3.6), y: pair(3.1, 3.8), out: pair(0.02, 0.12), color: SCI.louver },
  { kind: "panel", near: SCI_FACE, span: pair(-3.6, 3.6), y: pair(6.5, 7.2), out: pair(0.02, 0.12), color: SCI.louver },
  { kind: "panel", near: SCI_FACE, span: pair(-3.4, 3.4), y: pair(9.6, 10.6), out: pair(0.02, 0.1), color: 0x4a5257 },
);

export const ELEC_MODELS = list({ kind: "lines", heights: list(0.95, 1.12, 2.55, 2.72), perStorey: 3.2, thick: 0.07, proud: 0.03, color: 0xe7e1d3 });
