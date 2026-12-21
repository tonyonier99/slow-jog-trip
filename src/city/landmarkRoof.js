import { LANDMARK_SHAPES as SHAPES } from "./landmarkConfig.js";
import { beam, box, grid, metricGrid } from "./landmarkParts.js";

const T = SHAPES.timber;
const BOTH = Object.freeze([-1, 1]);
const GABLE_STEPS = 12;
const MIN_ROWS = 2;

export const steps = (count, from = 0, to = 1) => Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
const spread = (from, to, spacing) => steps(Math.max(1, Math.round((to - from) / spacing)), from, to);
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
const lowered = (line, drop) => line.map(([x, y, z]) => [x, y - drop, z]);

function roofShape({ half: [a, b], base, rise, kind, curve, lift, gableAt = 1 }) {
  const inset = kind === "gable" ? 0 : kind === "irimoya" ? gableAt * b : b;
  const height = (run) => base + rise * ((1 - curve) * (run / b) + curve * (run / b) ** 2);
  const sweep = (s, run) => lift * Math.abs(s) ** T.liftPower * (1 - run / b) ** 2;
  const extent = (run) => (kind === "gable" ? a : a - Math.min(run, inset));
  return { a, b, kind, inset, height, sweep, extent };
}

export const roofHeightAt = (spec, run) => roofShape(spec).height(run);

function slopeLengths(shape, runs) {
  return runs.reduce((sums, run, index) => [...sums, index === 0 ? 0 : sums[index - 1] + Math.hypot(run - runs[index - 1], shape.height(run) - shape.height(runs[index - 1]))], []);
}

function slopeRuns(shape, rows) {
  if (shape.kind !== "irimoya") return steps(rows, 0, shape.b);
  const low = Math.max(MIN_ROWS, Math.round((rows * shape.inset) / shape.b));
  return [...steps(low, 0, shape.inset), ...steps(Math.max(MIN_ROWS, rows - low), shape.inset, shape.b).slice(1)];
}

function slope(shape, sign, [rows, cols]) {
  const runs = slopeRuns(shape, rows);
  const along = slopeLengths(shape, runs);
  const spots = steps(cols, -1, 1);
  const points = runs.map((run) => spots.map((s) => [s * shape.extent(run), shape.height(run) + shape.sweep(s, run), sign * (shape.b - run)]));
  return grid("kawara", points, runs.map((run, row) => spots.map((s) => [s * shape.extent(run), along[row]])), [0, 1, sign]);
}

function endSlope(shape, side, [rows, cols]) {
  const runs = steps(Math.max(MIN_ROWS, Math.round((rows * shape.inset) / shape.b)), 0, shape.inset);
  const along = slopeLengths(shape, runs);
  const spots = steps(cols, -1, 1);
  const points = runs.map((run) => spots.map((s) => [side * (shape.a - run), shape.height(run) + shape.sweep(s, run), s * (shape.b - run)]));
  return grid("kawara", points, runs.map((run, row) => spots.map((s) => [s * (shape.b - run), along[row]])), [side, 1, 0]);
}

function eaveEdges(shape, [ia, ib], soffit, cols) {
  const spots = steps(cols, -1, 1);
  const long = BOTH.map((sign) => ({
    line: spots.map((s) => [s * shape.a, shape.height(0) + shape.sweep(s, 0), sign * shape.b]),
    out: [0, 0, sign],
    inner: ([x]) => [clamp(x, ia), soffit, sign * ib],
  }));
  if (shape.kind === "gable") return long;
  const short = BOTH.map((side) => ({
    line: spots.map((s) => [side * shape.a, shape.height(0) + shape.sweep(s, 0), s * shape.b]),
    out: [side, 0, 0],
    inner: ([, , z]) => [side * ia, soffit, clamp(z, ib)],
  }));
  return [...long, ...short];
}

function eaves(shape, body, soffit, cols) {
  const { thick, fascia } = T.eave;
  return eaveEdges(shape, body, soffit, cols).flatMap(({ line, out, inner }) => [
    metricGrid("kawara", [line, lowered(line, thick)], out),
    metricGrid("white", [lowered(line, thick), lowered(line, thick + fascia)], out),
    metricGrid("lacquer", [lowered(line, thick + fascia), line.map(inner)], [0, -1, 0]),
  ]);
}

function rafter(from, to, scale = 1) {
  const size = T.rafter.size.map((value) => value * scale);
  const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const back = to.map((value, axis) => value + ((from[axis] - value) * T.rafter.tip) / length);
  return [beam("lacquer", from, to, size), beam("white", back, to, size.map((value) => value * T.rafter.swell))];
}

function rafters(shape, [ia, ib], soffit) {
  const { thick, fascia, inset } = T.eave;
  const under = soffit - T.rafter.size[1] / 2;
  const tipAt = (s) => shape.height(0) + shape.sweep(s, 0) - thick - fascia - T.rafter.size[1] / 2;
  const reach = shape.kind === "gable" ? shape.a - inset : ia;
  const long = BOTH.flatMap((sign) => spread(-reach, reach, T.rafter.spacing).flatMap((x) => rafter([x, under, sign * ib], [x, tipAt(x / shape.a), sign * (shape.b - inset)])));
  if (shape.kind === "gable") return long;
  const short = BOTH.flatMap((side) => spread(-ib, ib, T.rafter.spacing).flatMap((z) => rafter([side * ia, under, z], [side * (shape.a - inset), tipAt(z / shape.b), z])));
  const corners = BOTH.flatMap((sx) => BOTH.flatMap((sz) => rafter([sx * ia, under, sz * ib], [sx * (shape.a - inset), tipAt(1), sz * (shape.b - inset)], T.rafter.hip)));
  return [...long, ...short, ...corners];
}

function ridge(shape) {
  const half = shape.extent(shape.b);
  if (half <= 0) return [];
  const top = shape.height(shape.b);
  const { width, height, cap, end } = T.ridge;
  return [
    box("tile", [half * 2, height, width], [0, top - height * 0.3, 0]),
    box("tile", [half * 2, cap, width * 0.6], [0, top + height * 0.7, 0]),
    ...BOTH.map((side) => box("tile", [end, height * 1.5, width * 1.3], [side * (half - end / 2), top - height * 0.4, 0])),
  ];
}

function ridgeChain(runs, point) {
  return BOTH.flatMap((sx) => BOTH.flatMap((sz) => runs.slice(1).map((run, index) => beam("tile", point(sx, sz, runs[index]), point(sx, sz, run), T.ridge.hip))));
}

function slopeRidges(shape) {
  if (shape.kind === "gable") return [];
  const hips = ridgeChain(steps(T.ridge.steps, 0, shape.inset), (sx, sz, run) => [sx * (shape.a - run), shape.height(run) + shape.sweep(1, run) + T.ridge.lift, sz * (shape.b - run)]);
  if (shape.kind !== "irimoya") return hips;
  const edge = shape.a - shape.inset;
  return [...hips, ...ridgeChain(steps(T.ridge.steps, shape.inset, shape.b), (sx, sz, run) => [sx * edge, shape.height(run) + T.ridge.lift, sz * (shape.b - run)])];
}

function gableFrame(shape, side, face, floor) {
  const { board, post, ties, struts, pendant, scan } = T.gable;
  const span = shape.b - shape.inset;
  const top = shape.height(shape.b) - board;
  const reach = (y) => steps(scan, 0, span).filter((z) => shape.height(shape.b - z) - board >= y).at(-1);
  const levels = ties.map((share) => floor + (top - floor) * share);
  const [low, high] = levels;
  const [wide, tall, thick] = pendant;
  return [
    ...levels.map((y) => box("lacquer", [post, post, reach(y + post) * 2], [face, y, 0])),
    box("lacquer", [post, top - floor, post], [face, floor, 0]),
    ...struts.flatMap((share) => BOTH.map((sign) => box("lacquer", [post, high - low, post], [face, low, sign * reach(high + post) * share]))),
    box("white", [thick, tall, wide], [face + side * (post / 2 + thick / 2), top - tall, 0]),
  ];
}

// 見 docs/技術規範.md 第 9 節第 174 條。
function hipGables(shape, plain = false) {
  if (shape.kind !== "irimoya") return [];
  const { recess, board, proud } = T.gable;
  const spots = steps(GABLE_STEPS, shape.inset - shape.b, shape.b - shape.inset);
  const floor = shape.height(shape.inset);
  const roofline = (z) => shape.height(shape.b - Math.abs(z));
  return BOTH.flatMap((side) => {
    const x = side * (shape.a - shape.inset - recess);
    const face = x + side * proud;
    return [
      metricGrid("plaster", [spots.map((z) => [x, floor, z]), spots.map((z) => [x, roofline(z), z])], [side, 0, 0]),
      metricGrid("lacquer", [spots.map((z) => [face, Math.max(floor, roofline(z) - board), z]), spots.map((z) => [face, roofline(z), z])], [side, 0, 0]),
      metricGrid("kawara", [spots.map((z) => [x, floor, z]), spots.map((z) => [side * (shape.a - shape.inset), floor, z])], [0, 1, 0]),
      ...(plain ? [] : gableFrame(shape, side, face, floor)),
    ];
  });
}

function vergeEnds(shape, [ia, ib], soffit, rows) {
  if (shape.kind !== "gable") return [];
  const { board, post } = T.gable;
  const { thick } = T.eave;
  const profile = (x, drop, reach) => steps(rows * 2, -reach, reach).map((z) => [x, shape.height(shape.b - Math.abs(z)) + shape.sweep(x / shape.a, shape.b - Math.abs(z)) - drop, z]);
  return BOTH.flatMap((side) => {
    const wall = profile(side * ia, thick, ib);
    return [
      metricGrid("lacquer", [profile(side * shape.a, 0, shape.b), profile(side * shape.a, board, shape.b)], [side, 0, 0]),
      metricGrid("lacquer", [profile(side * shape.a, thick, shape.b), profile(side * ia, thick, shape.b)], [0, -1, 0]),
      metricGrid("plaster", [wall.map(([x, , z]) => [x, soffit, z]), wall.map(([x, y, z]) => [x, Math.max(soffit, y), z])], [side, 0, 0]),
      box("lacquer", [post, shape.height(shape.b) - thick - soffit, post], [side * (ia + post / 2), soffit, 0]),
      box("lacquer", [post, post, ib * 2], [side * (ia + post / 2), soffit, 0]),
    ];
  });
}

export function tiledRoof(spec) {
  const shape = roofShape(spec);
  const size = spec.steps ?? T.roofSteps;
  return [
    ...BOTH.map((sign) => slope(shape, sign, size)),
    ...(shape.kind === "gable" ? [] : BOTH.map((side) => endSlope(shape, side, size))),
    ...eaves(shape, spec.body, spec.soffit, size[1]),
    ...rafters(shape, spec.body, spec.soffit),
    ...ridge(shape),
    ...slopeRidges(shape),
    ...hipGables(shape, spec.plainGable),
    ...vergeEnds(shape, spec.body, spec.soffit, size[0]),
  ];
}
