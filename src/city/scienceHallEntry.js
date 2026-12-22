// 見 docs/技術規範.md 第 9 節第 183 條「第二輪：斜面入口與山牆」：內凹窗格、玻璃門、深褐雨庇、米白山牆與內凹直縫。
import { SCIENCE_BAND as B, SCIENCE_CANOPY as K, SCIENCE_COLORS as C, SCIENCE_DIAGONAL as D, SCIENCE_LEVELS as L, SCIENCE_PARTS as P, SCIENCE_SLOT as S } from "./scienceHallConfig.js";
import { block, coolerBox, pane, quad, range } from "./scienceHallFaces.js";

const coping = (face, out) => block(face, [0, face.length], [L.roof - L.coping, L.roof + 0.02], [0, out + 0.12], C.coping, "flrud");
const columns = () => [D.blank, ...D.posts.flatMap((s) => [s - D.post / 2, s + D.post / 2]), D.end];
const bays = () => range(D.posts.length + 1).map((index) => [columns()[index * 2], columns()[index * 2 + 1]]);

function gridFloor(face, floor, index) {
  const next = D.floors[index + 1] ?? D.top;
  const span = [D.blank, D.end];
  const head = next - D.beam - L.band;
  return [
    ...block(face, span, [floor, floor + D.sill], [0, D.recess - 0.3], C.creamShade, "fu"),
    ...block(face, span, [head, head + L.ledge], [0, D.recess - 0.1], C.white, "fud"),
    ...block(face, span, [head + L.ledge, next - D.beam], [0, D.recess - 0.35], C.maroon, "f"),
    ...block(face, span, [next - D.beam, next], [0, D.recess - 0.05], C.cream, "fd"),
    ...bays().flatMap((bay, at) => pane(face, bay, [floor + D.sill, head], B.glass, at === 1 ? 4 : 2, index * 5 + at * 3)),
    ...bays().slice(1).flatMap(([s0], at) => coolerBox(face, s0 + 0.15, floor + D.sill + (at === index % 2 ? 0.05 : 1.1), B.glass, B.unit)),
  ];
}

function doors(face) {
  const { head, bays: spans, leaf, top } = D.door;
  const base = P.podium.height;
  return spans.flatMap((span, index) => [
    ...pane(face, span, [base, head], B.glass, Math.max(2, Math.round((span[1] - span[0]) / leaf)), index * 4 + 1),
    ...block(face, span, [head, head + 0.45], [0, 0.12], C.maroon, "fd"),
    ...pane(face, span, [head + 0.45, top], B.glass, 3, index * 2),
  ]);
}

export function diagonalQuads(face) {
  const wall = (span) => block(face, span, [0, L.roof], [0, D.recess], C.cream, "flr");
  return [
    ...wall([0, D.blank]),
    ...wall([D.end, face.length]),
    ...block(face, [D.blank, D.end], [D.top, L.roof], [0, D.recess], C.cream, "fd"),
    ...D.posts.flatMap((s) => block(face, [s - D.post / 2, s + D.post / 2], [P.podium.height, D.top], [0, D.recess], C.cream, "f")),
    ...D.posts.flatMap((s) => block(face, [s - D.post / 2, s + D.post / 2], [P.podium.height, D.top], [0, D.recess], C.creamShade, "lr")),
    ...block(face, [D.blank, D.end], [D.door.top, D.floors[0]], [0, D.recess - 0.05], C.cream, "f"),
    ...D.floors.flatMap((floor, index) => gridFloor(face, floor, index)),
    ...doors(face),
    ...coping(face, D.recess),
    ...canopy(face),
    ...entryBlock(face),
  ];
}

function entryBlock(face) {
  const { span, depth, height } = P.podium.block;
  return block(face, span, [0, height], [0, depth], C.podium, "flru");
}

function canopy(face) {
  const { from, out, past, y: [low, high], lip, tuck, posts, post, postOut } = K;
  const to = face.length + past;
  const back = [to, 0];
  const deck = (y, sign, color) => quad(face, [[from, y, 0], [from, y, out], [to, y, out], [back[0], y, back[1]]], [0, sign, 0], color);
  return [
    deck(low, -1, C.canopyDark),
    deck(high, 1, C.canopy),
    ...block(face, [from, to], [low, lip], [0, out - 0.12], C.canopyDark, "flr"),
    ...block(face, [from, to], [lip, lip + 0.1], [0, out], C.canopyDark, "fd"),
    quad(face, [[from, lip + 0.1, out], [to, lip + 0.1, out], [to, high, out - tuck], [from, high, out - tuck]], [0, tuck, high - lip], C.canopy),
    ...block(face, [from, to], [lip + 0.1, high], [0, out - tuck], C.canopy, "lr"),
    ...posts.flatMap((s) => block(face, [s - post / 2, s + post / 2], [P.podium.height, low], [postOut - post, postOut], C.post, "flr")),
  ];
}

export function endWallQuads(face) {
  const [s0, s1] = S.span;
  const wall = (span) => block(face, span, [0, L.roof], [0, S.wall], C.cream, "flr");
  const front = (y, t, color) => block(face, S.span, y, [0, t], color, "f");
  const windows = [L.firstSill - 1.4, ...L.heads.map((head) => head + 0.9)].filter((y) => y + S.window < L.roof);
  return [
    ...wall([0, s0]),
    ...wall([s1, face.length]),
    ...front([0, L.roof], 0.03, C.slot),
    ...windows.flatMap((y) => pane(face, S.span, [y, y + S.window], 0.05, 1, Math.round(y))),
    ...block(face, [s1, s1 + S.pipe], [0, L.roof], [S.wall, S.wall + S.pipe], C.pipe, "flr"),
    ...coping(face, S.wall),
  ];
}

function eastWindows(face, spec) {
  return spec.windows.flatMap((span, column) => L.heads.flatMap((head, index) => [
    ...block(face, span, [head - spec.height, head], [0, 0.03], column === 1 && index % 2 ? C.slot : C.glassDeep, "f"),
    ...block(face, [span[0] - 0.05, span[1] + 0.05], [head - spec.height - 0.1, head - spec.height], [0, spec.sill], C.rib, "fud"),
  ]));
}

export function eastQuads(face, spec) {
  return [
    ...block(face, [0, face.length], [spec.plinth, L.roof], [0, 0.02], C.eastWall, "f"),
    ...block(face, [0, face.length], [0, spec.plinth], [0, 0.06], C.plinth, "flru"),
    ...eastWindows(face, spec),
    ...coping(face, 0.02),
  ];
}

