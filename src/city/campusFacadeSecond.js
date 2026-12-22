// 見 docs/技術規範.md 第 9 節第 136 條「立面第二輪」。
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" && !Array.isArray(item) ? Object.freeze(item) : item)));
const pair = (a, b) => Object.freeze([a, b]);
const at = (x, z) => Object.freeze([x, z]);

const PIPE = Object.freeze({ size: 0.14, out: pair(0.04, 0.18), color: 0x9a9891 });
const STOREY = 3.2;

const box = (near, span, y, out, color) => ({ kind: "panel", near, span, y, out, color, fullOnly: true });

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

// 見 docs/技術規範.md 第 9 節第 139 條「立面第三輪」：電通北面 B26 每層一道白色水平遮陽板。
const floorTops = (count) => list(...Array.from({ length: count }, (_, index) => (index + 1) * STOREY - 0.3));
const SHADE = Object.freeze({ out: 0.75, thick: 0.18, color: 0xe4e2dc });
const LIB = Object.freeze({ fin: 0xc4c7c4, levels: list(3.55, 6.75, 9.95), thick: 0.12, out: pair(0.16, 0.85) });
const libFins = (near, span) => ({ kind: "ledges", near, span, levels: LIB.levels, thick: LIB.thick, out: LIB.out, color: LIB.fin });
// 見 docs/技術規範.md 第 9 節第 149 條「圖書館東面」：東面改紅磚，遮陽板只留北面。
export const libSecond = (north) => list(
  libFins(north, pair(-26.5, -13.5)),
  libFins(north, pair(11.2, 26.5)),
);
