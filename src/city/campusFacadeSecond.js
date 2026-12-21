// 見 docs/技術規範.md 第 9 節第 136 條「立面第二輪」。
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" && !Array.isArray(item) ? Object.freeze(item) : item)));
const pair = (a, b) => Object.freeze([a, b]);
const at = (x, z) => Object.freeze([x, z]);

const AC = Object.freeze({ width: 0.8, low: 0.3, high: 0.85, depth: 0.32, fan: 0.42, fanDepth: 0.02, inset: 0.06, foot: 0.06, lip: 0.04, body: 0xdcdcd5, grille: 0x4a4d50, bracket: 0x7d7f80 });
const PIPE = Object.freeze({ size: 0.14, out: pair(0.04, 0.18), color: 0x9a9891 });
const STOREY = 3.2;

const box = (near, span, y, out, color) => ({ kind: "panel", near, span, y, out, color, fullOnly: true });
const acUnit = (near, s, storey) => {
  const y0 = storey * STOREY;
  const half = AC.width / 2;
  const fan = AC.fan / 2;
  const mid = (AC.low + AC.high) / 2;
  return [
    box(near, pair(s - half, s + half), pair(y0 + AC.low, y0 + AC.high), pair(0, AC.depth), AC.body),
    box(near, pair(s - half + AC.inset, s - half + AC.inset + AC.fan), pair(y0 + mid - fan, y0 + mid + fan), pair(AC.depth, AC.depth + AC.fanDepth), AC.grille),
    box(near, pair(s - half, s + half), pair(y0 + AC.low - AC.foot, y0 + AC.low), pair(0, AC.depth + AC.lip), AC.bracket),
  ];
};
const acRows = (near, rows) => rows.flatMap(([storey, spots]) => spots.flatMap((s) => acUnit(near, s, storey)));
const pipes = (near, spots, top) => spots.map((s) => box(near, pair(s - PIPE.size / 2, s + PIPE.size / 2), pair(0, top), PIPE.out, PIPE.color));

const CIVIL_N = at(-237.6, -26.0);
export const CIVIL_SECOND = list(
  ...acRows(CIVIL_N, [
    [1, [-19.2, -13.6, 6.1, 16.9]],
    [2, [-16.4, -8.2, 11.5, 19.6]],
    [3, [-19.2, -5.4, 8.8]],
    [4, [-13.6, 14.2]],
  ]),
  ...pipes(CIVIL_N, [-21.3, 21.4], 16),
);

// 見 docs/技術規範.md 第 9 節第 142 條「工學館」：B35（人言廣場往西）東面入口正上方二樓到頂一道灰色直條格柵。
const ENG_E = at(-90.7, 176.3);
const ENG_SCREEN = Object.freeze({ span: pair(-2.1, 2.1), y: pair(3.4, 12.6), back: 0x6c7073, fin: 0xb9bab5, every: 0.24, width: 0.07, out: 0.3 });
export const ENGINEERING_SECOND = list(
  { kind: "panel", near: ENG_E, span: ENG_SCREEN.span, y: ENG_SCREEN.y, out: pair(0, 0.06), color: ENG_SCREEN.back },
  { kind: "piers", near: ENG_E, span: ENG_SCREEN.span, y: ENG_SCREEN.y, every: ENG_SCREEN.every, width: ENG_SCREEN.width, out: ENG_SCREEN.out, color: ENG_SCREEN.fin, fullOnly: true },
);

// 見 docs/技術規範.md 第 9 節第 149 條「育樂館比例」：B13 上半牆分割線間距約 4.1 公尺（原本 6.2）、板帶上緣改 5.4。
const REC = Object.freeze({ wall: pair(5.4, 8.5), strip: 0.6, stripOut: 0.28, stripColor: 0x9da1a3, every: 4.1, grille: 0x56595b, grilleY: pair(5.6, 6.5), grilleOut: pair(0, 0.05), slat: 0.25, pipeOut: pair(1.25, 1.39) });
const recStrips = (near, span, every) => ({ kind: "piers", near, span, y: REC.wall, every, width: REC.strip, out: REC.stripOut, color: REC.stripColor, fixed: true });
const recGrille = (near, span) => ({ kind: "grid", near, span, y: REC.grilleY, out: REC.grilleOut, glass: REC.grille, barColor: REC.stripColor, bar: 0.05, cols: Math.round((span[1] - span[0]) / REC.slat), rows: 1, fixed: true, fullOnly: true });
const recPipes = (near, spots) => spots.map((s) => ({ ...box(near, pair(s - PIPE.size / 2, s + PIPE.size / 2), pair(0, REC.wall[1]), REC.pipeOut, PIPE.color), fixed: true }));
export const recSecond = (recAt) => list(
  recStrips(recAt(-233.65, 28.6), pair(-27.9, 27.9), REC.every),
  recGrille(recAt(-233.65, 28.6), pair(-21.5, -18.5)),
  recGrille(recAt(-233.65, 28.6), pair(9.2, 12.2)),
  ...recPipes(recAt(-233.65, 28.6), [-24.8, 15.5]),
);

// 見 docs/技術規範.md 第 9 節第 139 條「立面第三輪」：建築館北面 B33 是白牆＋每層橫向遮陽板、沒有紅色窗下牆；電通北面 B26 每層一道白色水平遮陽板。
const floorTops = (count) => list(...Array.from({ length: count }, (_, index) => (index + 1) * STOREY - 0.3));
const SHADE = Object.freeze({ out: 0.75, thick: 0.18, color: 0xe4e2dc });
const ARCH_N = at(-251, 119.3);
export const ARCH_NORTH_SKIP = list({ at: ARCH_N, within: 4 });
// 見 docs/技術規範.md 第 9 節第 156 條「建築館北面」：B33 北面西端（正值朝西）一整道到頂的深灰實牆量體，遮陽板只到它旁邊。
const ARCH_CORE = Object.freeze({ span: pair(4.6, 9.8), y: pair(0, 16.6), out: pair(0, 0.9), color: 0x76797b });
export const ARCH_SECOND = list(
  { kind: "ledges", near: ARCH_N, span: pair(-9.4, ARCH_CORE.span[0]), levels: floorTops(4), thick: SHADE.thick, out: pair(0, SHADE.out), color: SHADE.color },
  { kind: "panel", near: ARCH_N, span: ARCH_CORE.span, y: ARCH_CORE.y, out: ARCH_CORE.out, color: ARCH_CORE.color },
);
const COMMS_N = at(64.5, 112.3);
// 見 docs/技術規範.md 第 9 節第 142 條「電通館」：B26 東半（正值朝西，負值是東半）二到四樓窗下是暗紅帶；西端樓梯間玻璃旁一段整面實牆、沒有窗。
const COMMS_RED = Object.freeze({ span: pair(-24.5, -1.5), storeys: list(1, 2, 3), share: 0.3, out: pair(0.03, 0.07), color: 0x8e4f4c });
const COMMS_BLANK = Object.freeze({ span: pair(11.9, 17.9), y: pair(0, 16.4), out: pair(0, 0.08), color: 0xe4e2dc });
const commsRed = (storey) => ({ kind: "panel", near: COMMS_N, span: COMMS_RED.span, y: pair(storey * STOREY, (storey + COMMS_RED.share) * STOREY), out: COMMS_RED.out, color: COMMS_RED.color });
export const COMMS_SECOND = list(
  { kind: "ledges", near: COMMS_N, span: pair(-24, 11.9), levels: floorTops(4), thick: SHADE.thick, out: pair(0, SHADE.out), color: SHADE.color },
  ...COMMS_RED.storeys.map(commsRed),
  { kind: "panel", near: COMMS_N, span: COMMS_BLANK.span, y: COMMS_BLANK.y, out: COMMS_BLANK.out, color: COMMS_BLANK.color },
);

const LIB = Object.freeze({ fin: 0xc4c7c4, levels: list(3.55, 6.75, 9.95), thick: 0.12, out: pair(0.16, 0.85) });
const libFins = (near, span) => ({ kind: "ledges", near, span, levels: LIB.levels, thick: LIB.thick, out: LIB.out, color: LIB.fin });
// 見 docs/技術規範.md 第 9 節第 149 條「圖書館東面」：東面改紅磚，遮陽板只留北面。
export const libSecond = (north) => list(
  libFins(north, pair(-26.5, -13.5)),
  libFins(north, pair(11.2, 26.5)),
);
