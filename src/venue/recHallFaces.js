import { R, SKIN, bars, faceBox, prism, rows, spans, steps } from "./recHallKit.js";

// 見 docs/技術規範.md 第 9 節第 177 條「育樂館專屬建模」（三面共用的外廊、屋簷與西面一樓）。
const shifted = (t, back) => [back + t[0], back + t[1]];

function galleryPieces({ face, span, y: [y0, y1], lean, joints, look }) {
  const { thick, fin, proud, cap, spill } = R.band;
  const cuts = [span[0] + fin / 2, ...joints, span[1] - fin / 2];
  const leaf = [[lean - thick, y0], [lean, y0], [0, y1], [-thick, y1]];
  const post = [[lean - thick - proud, y0 - spill], [lean + proud, y0 - spill], [proud, y1 + spill], [-thick - proud, y1 + spill]];
  return [
    ...spans(cuts).flatMap(([a, b]) => [...prism(face, look, [a + fin / 2, b - fin / 2], leaf), faceBox(face, "recEave", [a + fin / 2, b - fin / 2], [y1, y1 + cap / 2], [-thick - cap / 2, cap / 2])]),
    ...cuts.flatMap((s) => prism(face, "recFin", [s - fin / 2, s + fin / 2], post)),
  ];
}

function northBeams() {
  const { y, t, thick } = R.beams.north;
  return t.map((at) => faceBox("north", "recSoffit", R.galleries[0].span, y, [at - thick / 2, at + thick / 2]));
}

export function galleries() {
  return [...R.galleries.flatMap(galleryPieces), ...R.decks.map(({ face, s, y, t }) => faceBox(face, "recSoffit", s, y, t)), ...northBeams()];
}

function eaveOn(face) {
  const { s, profile, inner, beam, rafter } = R.eave;
  const wall = face === "west" ? -R.hallRoof.x[0] : R.hallRoof.x[1] - R.size[0];
  return [
    ...prism(face, "recEave", s, profile),
    ...prism(face, "recEave", s, [[inner.t, inner.y[0]], [inner.t, inner.y[1]], [wall, inner.y[1] + inner.rise], [wall, inner.y[0] + inner.rise]]),
    faceBox(face, "recCream", s, beam.y, beam.t),
    ...bars(face, "recFin", s, rafter.y, [inner.t, profile[0][0]], rafter.every, rafter.wide),
  ];
}

function postsOn(face) {
  const { radius, t, top, at } = R.posts;
  return at.map((s) => faceBox(face, "recSteel", [s - radius, s + radius], [0, top], [t - radius, t + radius]));
}

export const eaves = () => [...eaveOn("west"), ...eaveOn("east"), ...postsOn("west")];

function upperBay(face, start) {
  const { back, bay, window: { inset, y, every, bar, head }, pier, unit } = R.upper;
  const [a, b] = [start + inset[0], start + bay - inset[1]];
  const front = shifted([SKIN, SKIN * 2 + 0.04], back);
  return [
    faceBox(face, "recGlass", [a, b], y, shifted([0, SKIN], back)),
    ...bars(face, "recFrame", [a, b], y, front, every, bar),
    ...rows(face, "recFrame", [a, b], [y[0], head, y[1]], front, bar),
    faceBox(face, "recCream", [start - pier.wide / 2, start + pier.wide / 2], [R.decks[1].y[1], R.eave.beam.y[1]], shifted([0, pier.out], back)),
    faceBox(face, "recFin", [start + unit.at - unit.size / 2, start + unit.at + unit.size / 2], unit.y, shifted([0, unit.out], back)),
  ];
}

export function upperWall(face) {
  const { span, bay } = R.upper;
  const count = Math.floor((span[1] - span[0]) / bay);
  return Array.from({ length: count }, (_, index) => span[0] + index * bay).flatMap((start) => upperBay(face, start));
}

const w = (look, s, y, t) => faceBox("west", look, s, y, shifted(t, R.west.back));
const FRONT = [SKIN, SKIN + 0.05];
const westBars = (look, s, y, every, bar) => bars("west", look, s, y, shifted(FRONT, R.west.back), every, bar);
const westRows = (look, s, heights, bar) => rows("west", look, s, heights, shifted(FRONT, R.west.back), bar);

function windowAt(s) {
  const { dado, y, every, bar, head } = R.west.window;
  return [w("recBrick", s, dado, [0, 0.08]), w("recGlass", s, y, [0, SKIN]), ...westBars("recFrame", s, y, every, bar), ...westRows("recFrame", s, [y[0], head, y[1]], bar)];
}

function doorAt(s) {
  const { top, light } = R.west.door;
  return [w("recWood", s, [0.05, top], [0, 0.05]), w("recGlass", s, light, [0, SKIN])];
}

function doorsAt([a, b]) {
  const { top } = R.west.door;
  const { y, bar } = R.west.window;
  const third = (b - a) / 3;
  return [...windowAt([a, a + third]), ...windowAt([b - third, b]), w("recGlass", [a + third, b - third], [0.1, y[1]], [0, SKIN]), ...westBars("recWood", [a + third, b - third], [0.1, y[1]], third / 2, bar * 1.6), ...westRows("recWood", [a + third, b - third], [0.75, top], bar * 1.6)];
}

function entranceAt([a, b]) {
  const { side, top, head, block } = R.west.entrance;
  const inner = [a + side, b - side];
  const cells = [[a, a + side], [b - side, b]].flatMap(([p, q]) => [w("recWhite", [p, q], [0.1, head], [0, 0.12]), ...steps([0.4, top], 0.5).map((y) => w("recGlass", [(p + q - block) / 2, (p + q + block) / 2], [y, y + block], [0.12, 0.14]))]);
  return [...cells, w("recDark", inner, [0.05, top], [0, SKIN]), w("recGlass", inner, [top, head], [0, SKIN]), ...westRows("recFrame", inner, [top, head], 0.08), ...westBars("recFrame", inner, [0.05, head], (inner[1] - inner[0]) / 2, 0.07)];
}

function shutterAt(s) {
  const { y, every, bar } = R.west.shutter;
  return [w("recShutter", s, y, [0, 0.06]), ...rows("west", "recSteel", s, steps(y, every), shifted([0.06, 0.08], R.west.back), bar)];
}

const WEST_KINDS = Object.freeze({ window: windowAt, door: doorAt, doors: doorsAt, entrance: entranceAt, shutter: shutterAt, brick: (s) => [w("recBrick", s, [0.05, 2.9], [0, 0.06])] });

function boardAt({ s: [a, b], look }) {
  const { y: [y0, y1], t, rim } = R.west.board;
  return [faceBox("west", "recFin", [a, b], [y0, y1], t), faceBox("west", look, [a + rim, b - rim], [y0 + rim, y1 - rim], [t[1], t[1] + 0.02])];
}

export function westPieces() {
  const { ground, boards, skirting } = R.west;
  return [...ground.flatMap(({ kind, s }) => WEST_KINDS[kind](s)), ...boards.flatMap(boardAt), w("recDark", [R.north.back, R.south.span[0]], [0, skirting], [0, 0.02]), ...upperWall("west")];
}
