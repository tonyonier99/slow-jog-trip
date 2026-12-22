// 規則見 docs/技術規範.md 第 9 節第 180 條「東面第三輪」：弧頂門廊、往外走下來的扇形台階、獨立斜牆與坡道、花台（數字在 libraryEastConfig.js）。
import { LIB_EAST, LIB_EAST_COLORS } from "./libraryEastConfig.js";
import { box, pair, quads } from "./libraryEastParts.js";

const E = LIB_EAST;
const C = LIB_EAST_COLORS;
const P = E.porch;
const steps = (list) => list.slice(1).map((to, index) => [list[index], to]);

function arch() {
  const [middle, half] = [(P.s[0] + P.s[1]) / 2, (P.s[1] - P.s[0]) / 2];
  const points = P.arch.map(([share, y]) => [middle + share * half, y]);
  const [t0, t1] = P.t;
  const { reach, thick } = P.eave;
  const front = steps(points).map(([a, b]) => ({ points: [[a[0], P.lintel, t1], [b[0], P.lintel, t1], [b[0], b[1], t1], [a[0], a[1], t1]], color: C.brick }));
  const lip = steps(points).map(([a, b]) => ({ points: [[a[0], a[1], t1 + reach], [b[0], b[1], t1 + reach], [b[0], b[1] + thick, t1 + reach], [a[0], a[1] + thick, t1 + reach]], color: C.wallBrick }));
  const roof = steps(points).map(([a, b]) => ({ points: [[a[0], a[1] + thick, t1 + reach], [b[0], b[1] + thick, t1 + reach], [b[0], b[1] + thick, t0], [a[0], a[1] + thick, t0]], color: C.wallBrick }));
  const soffit = { points: [[P.s[0], P.lintel, t0], [P.s[1], P.lintel, t0], [P.s[1], P.lintel, t1], [P.s[0], P.lintel, t1]], color: C.soffit };
  const cheeks = [P.s[0], P.s[1]].map((s) => ({ points: [[s, P.lintel, t0], [s, P.lintel, t1], [s, P.arch[0][1] + thick, t1], [s, P.arch[0][1] + thick, t0]], color: C.brick }));
  return quads([...front, ...lip, ...roof, soffit, ...cheeks]);
}

function porch() {
  const [s0, s1] = P.s;
  const [t0, t1] = P.t;
  const rise = pair(P.floor, P.lintel);
  const { s, top, leaf, cols } = P.door;
  const posts = [pair(s0, s0 + P.pier), pair(s1 - P.pier, s1)];
  return [
    box(P.s, pair(0, P.floor), pair(E.gap.t, t1), C.brick),
    ...posts.map((span) => box(span, rise, pair(t1 - P.pier, t1), C.brick)),
    ...posts.map((span) => box(span, rise, pair(t0, t0 + P.backPier), C.brick)),
    { kind: "grid", near: E.near, span: s, y: pair(P.floor, top), out: pair(E.gap.t + 0.06, E.gap.t + 0.14), glass: C.door, barColor: C.frame, bar: 0.07, cols, rows: 1, fixed: true },
    box(s, pair(P.floor, leaf), pair(E.gap.t + 0.14, E.gap.t + 0.17), C.doorLeaf),
    arch(),
  ];
}

const bend = ([from, spread], share) => from + spread * share * share;
const riseOf = () => P.floor / E.stair.count;

function stair() {
  const { count, run, from, left, right, pale, paleSpan, paleRun } = E.stair;
  const rise = riseOf();
  const brickSteps = count - pale;
  const flight = Array.from({ length: brickSteps }, (_, step) => {
    const share = (step + 1) / brickSteps;
    return box(pair(bend(left, share), bend(right, share)), pair(0, P.floor - rise * (step + 1)), pair(from + run * step, from + run * (step + 1)), C.stepBrick);
  });
  const end = from + run * brickSteps;
  const treads = Array.from({ length: pale }, (_, step) => box(paleSpan, pair(0, rise * (pale - step)), pair(end - paleRun, end + paleRun * (step + 1)), C.paleStep));
  return [...flight, ...treads];
}

function cheekLine() {
  const { count, run, from, right, pale } = E.stair;
  const { parts, lift, tail } = E.cheek;
  const length = run * (count - pale);
  const curve = Array.from({ length: parts + 1 }, (_, index) => {
    const share = index / parts;
    return { s: bend(right, share), t: from + length * share, y: P.floor * (1 - share) + lift[0] + (lift[1] - lift[0]) * share };
  });
  const last = curve[parts];
  return [...curve, { s: last.s + tail[0], t: last.t + tail[1], y: E.planter.height }];
}

function cheek() {
  const { width, cap } = E.cheek;
  const wall = steps(cheekLine()).flatMap(([a, b]) => {
    const side = (shift, color) => ({ points: [[a.s + shift, 0, a.t], [b.s + shift, 0, b.t], [b.s + shift, b.y, b.t], [a.s + shift, a.y, a.t]], color });
    const lid = (y0, y1, color) => ({ points: [[a.s - 0.05, a.y + y0, a.t], [b.s - 0.05, b.y + y0, b.t], [b.s + width + 0.05, b.y + y1, b.t], [a.s + width + 0.05, a.y + y1, a.t]], color });
    const edge = { points: [[a.s - 0.05, a.y, a.t], [b.s - 0.05, b.y, b.t], [b.s - 0.05, b.y + cap, b.t], [a.s - 0.05, a.y + cap, a.t]], color: C.coping };
    return [side(0, C.brick), side(width, C.brick), lid(cap, cap, C.coping), edge];
  });
  return quads(wall);
}

function slantWall() {
  const { t, profile, cap } = E.wall;
  const [t0, t1] = [t[0] - cap.reach, t[1] + cap.reach];
  const runs = steps(profile).flatMap(([a, b]) => {
    const side = (depth) => ({ points: [[a[0], 0, depth], [b[0], 0, depth], [b[0], b[1], depth], [a[0], a[1], depth]], color: C.wallBrick });
    const lip = (depth) => ({ points: [[a[0], a[1], depth], [b[0], b[1], depth], [b[0], b[1] + cap.thick, depth], [a[0], a[1] + cap.thick, depth]], color: C.coping });
    const lid = { points: [[a[0], a[1] + cap.thick, t1], [b[0], b[1] + cap.thick, t1], [b[0], b[1] + cap.thick, t0], [a[0], a[1] + cap.thick, t0]], color: C.coping };
    return [side(t[0]), side(t[1]), lip(t0), lip(t1), lid];
  });
  const ends = [profile[0], profile[profile.length - 1]].map(([s, y]) => ({ points: [[s, 0, t[0]], [s, 0, t[1]], [s, y + cap.thick, t[1]], [s, y + cap.thick, t[0]]], color: C.wallBrick }));
  return quads([...runs, ...ends]);
}

const ramp = () => [
  box(E.landing.s, pair(0, P.floor), E.landing.t, C.brick),
  { kind: "ramp", near: E.near, span: E.ramp.s, rise: pair(0, P.floor), out: E.ramp.t, color: C.coping, rail: { every: 1.8, post: 0.05, bar: 0.04, inset: 1.5, bars: pair(0.85, 0.65), both: false, color: C.rail }, fixed: true },
];

const planters = () => E.planters.flatMap(({ s, t }) => {
  const { height, cap, reach } = E.planter;
  return [box(s, pair(0, height), t, C.wallBrick), box(pair(s[0] - reach, s[1] + reach), pair(height, height + cap), pair(t[0], t[1] + reach), C.coping)];
});

export function libraryPorchModels() {
  return [...porch(), ...stair(), cheek(), slantWall(), ...ramp(), ...planters()];
}
