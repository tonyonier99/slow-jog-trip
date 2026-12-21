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

const ENG_E = at(-90.7, 176.3);
const ENG_PORCH = Object.freeze({ span: pair(-4.6, 4.6), y: pair(2.7, 3.15), out: pair(3.05, 3.3), color: 0x6e4a32 });
export const ENGINEERING_SECOND = list({ kind: "panel", near: ENG_E, span: ENG_PORCH.span, y: ENG_PORCH.y, out: ENG_PORCH.out, color: ENG_PORCH.color, fixed: true });

const REC = Object.freeze({ wall: pair(4.85, 8.5), strip: 0.6, stripOut: 0.28, stripColor: 0x9da1a3, grille: 0x56595b, grilleY: pair(5.0, 5.9), grilleOut: pair(0, 0.05), slat: 0.25, pipeOut: pair(1.25, 1.39) });
const recStrips = (near, span, every) => ({ kind: "piers", near, span, y: REC.wall, every, width: REC.strip, out: REC.stripOut, color: REC.stripColor, fixed: true });
const recGrille = (near, span) => ({ kind: "grid", near, span, y: REC.grilleY, out: REC.grilleOut, glass: REC.grille, barColor: REC.stripColor, bar: 0.05, cols: Math.round((span[1] - span[0]) / REC.slat), rows: 1, fixed: true, fullOnly: true });
const recPipes = (near, spots) => spots.map((s) => ({ ...box(near, pair(s - PIPE.size / 2, s + PIPE.size / 2), pair(0, REC.wall[1]), REC.pipeOut, PIPE.color), fixed: true }));
export const recSecond = (recAt) => list(
  recStrips(recAt(-233.65, 28.6), pair(-27.9, 27.9), 6.2),
  recGrille(recAt(-233.65, 28.6), pair(-21.5, -18.5)),
  recGrille(recAt(-233.65, 28.6), pair(9.2, 12.2)),
  ...recPipes(recAt(-233.65, 28.6), [-24.8, 15.5]),
);

const LIB = Object.freeze({ fin: 0xc4c7c4, levels: list(3.55, 6.75, 9.95), thick: 0.12, out: pair(0.16, 0.85) });
const libFins = (near, span) => ({ kind: "ledges", near, span, levels: LIB.levels, thick: LIB.thick, out: LIB.out, color: LIB.fin });
export const libSecond = (north, east, eastSpan) => list(
  libFins(north, pair(-26.5, -13.5)),
  libFins(north, pair(11.2, 26.5)),
  libFins(east, pair(eastSpan[0], -4)),
  libFins(east, pair(4, eastSpan[1])),
);
