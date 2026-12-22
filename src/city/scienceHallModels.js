// 見 docs/技術規範.md 第 9 節第 183 條「第二輪」：理學大樓各面組成（四邊形用遊戲座標，坡道、台階、水塔沿用共用零件）。
import { SCIENCE_COLORS as C, SCIENCE_EDGES as E, SCIENCE_FACES as F, SCIENCE_LEVELS as L, SCIENCE_PARTS as P, SCIENCE_TANKS as T } from "./scienceHallConfig.js";
import { diagonalQuads, eastQuads, endWallQuads } from "./scienceHallEntry.js";
import { bandFace, block, faceOf, pane, pointOn, range } from "./scienceHallFaces.js";
import { westQuads } from "./scienceHallWest.js";

const pair = (a, b) => Object.freeze([a, b]);
const fix = (spec) => Object.freeze({ ...spec, fixed: true });
const FACE = Object.freeze(Object.fromEntries(Object.entries(E).map(([name, edge]) => [name, faceOf(edge)])));

function southFins(face, { span: [s0, s1], count, width, out }) {
  const step = (s1 - s0) / (count - 1);
  return range(count).flatMap((index) => block(face, [s0 + step * index, s0 + step * index + width], [0, L.roof + 0.25], [0, out], C.rib, "flr"));
}

function corridorQuads(face, { posts, out, slab, rail, post }) {
  const span = [0, face.length];
  const floors = [L.base, ...L.heads.map((head) => head + 0.4)];
  const count = Math.round(face.length / posts);
  return [
    ...block(face, span, [0, L.roof], [0, 0.02], C.eastWall, "f"),
    ...floors.flatMap((y, index) => block(face, span, [y - slab, index === floors.length - 1 ? L.roof : y + rail], [0, out], C.white, "flrud")),
    ...floors.slice(0, -1).flatMap((y, storey) => range(count * 2).flatMap((bay) => pane(face, [bay * (posts / 2) + 0.5, bay * (posts / 2) + 2.9], [y + rail, y + 2.7], 0.04, 2, bay + storey))),
    ...range(count + 1).flatMap((index) => block(face, [index * ((face.length - post) / count), index * ((face.length - post) / count) + post], [0, L.roof], [out - post, out - 0.02], C.rib, "flr")),
  ];
}

const QUADS = Object.freeze([
  ...bandFace(FACE.north, F.north),
  ...diagonalQuads(FACE.diagonal),
  ...endWallQuads(FACE.endWall),
  ...westQuads(FACE.west),
  ...bandFace(FACE.notch, F.notch),
  ...bandFace(FACE.setback, F.setback),
  ...bandFace(FACE.south, F.south),
  ...southFins(FACE.south, F.south.fins),
  ...bandFace(FACE.inner, F.inner),
  ...corridorQuads(FACE.corridor, F.corridor),
  ...eastQuads(FACE.east, F.east),
  ...block(FACE.south, P.roofBox.span, [L.roof, L.roof + P.roofBox.height], P.roofBox.depth, C.roofBox, "flru"),
]);

function tank(s) {
  const { size: [width, height], legs, leg } = P.tank;
  return fix({ kind: "tank", near: T.near, span: pair(s, s), t: T.t, y: L.roof, size: Object.freeze([width, height, width]), legs, leg, color: C.tank, legColor: C.tankLeg });
}

const entryAt = FACE.diagonal.length - P.podium.center;

function entryModels() {
  const { podium, steps } = P;
  const near = Object.freeze(pointOn(FACE.diagonal, entryAt, 0));
  const inner = pair(-podium.half + podium.cheek, podium.half - podium.cheek);
  const front = podium.depth + steps.run * steps.count;
  const panel = (span, out) => fix({ kind: "panel", near, span, y: pair(0, podium.height), out, color: C.podium });
  return [
    panel(pair(-podium.half, podium.half), pair(0, podium.depth)),
    fix({ kind: "steps", near, span: inner, count: steps.count, rise: steps.rise, run: steps.run, from: podium.depth, color: C.step }),
    ...[pair(-podium.half, inner[0]), pair(inner[1], podium.half)].map((cheek) => panel(cheek, pair(podium.depth, front))),
  ];
}

function rampModel() {
  const { ramp, podium } = P;
  const middle = FACE.endWall.length / 2;
  const near = Object.freeze(pointOn(FACE.endWall, middle, 0));
  const rail = Object.freeze({ height: ramp.rail, every: 1.5, post: 0.05, bar: 0.05, inset: 0.08, color: C.steel, both: true, bars: Object.freeze([0.85, 0.65]) });
  return fix({ kind: "ramp", near, span: pair(ramp.from - middle, ramp.to - middle), rise: pair(podium.height, 0), out: pair(ramp.inset, ramp.inset + ramp.width), color: C.ramp, rail });
}

export const SCIENCE_MODELS = Object.freeze([
  fix({ kind: "world", near: E.north[0], span: pair(0, 0), boxes: Object.freeze([]), quads: QUADS }),
  ...entryModels(),
  rampModel(),
  ...T.at.map(tank),
]);

export const SCIENCE_ENTRY = Object.freeze({ along: FACE.diagonal.along, out: FACE.diagonal.out, entry: pointOn(FACE.diagonal, entryAt, 0) });
export const SCIENCE_FACE = FACE;
