import { LIB_SOUTH } from "./librarySouthConfig.js";

const S = LIB_SOUTH;
const C = S.colors;
const pair = (a, b) => Object.freeze([a, b]);
const box = (span, y, out, color) => ({ kind: "panel", near: S.near, span, y, out, color, fixed: true });
const grid = (span, y, front, spec) => ({ kind: "grid", near: S.near, span, y, out: pair(front - 0.06, front), barColor: C.bar, bar: S.bar, fixed: true, ...spec });
const flat = ([s0, s1], [y0, y1], [t0, t1], color) => ({ points: [[s0, y0, t0], [s1, y0, t0], [s1, y1, t1], [s0, y1, t1]], color });
const colsFor = ([s0, s1], pitch) => Math.max(1, Math.round((s1 - s0) / pitch));

const half = S.piers.width / 2;
const bays = S.piers.at.slice(1).map((at, index) => pair(S.piers.at[index] + half, at - half));
const isTower = ([s0]) => Math.abs(s0 - S.tower.span[0]) < half;

function slopeGlass(bay) {
  const { y, t, pitch, bar } = S.slope;
  const count = colsFor(bay, pitch);
  const step = (bay[1] - bay[0]) / count;
  const ribs = Array.from({ length: count - 1 }, (_, index) => bay[0] + step * (index + 1));
  const lifted = t.map((value) => value + 0.03);
  return { kind: "quads", near: S.near, span: pair(0, 0), fixed: true, quads: [flat(bay, y, t, C.slope), ...ribs.map((s) => flat([s - bar / 2, s + bar / 2], y, lifted, C.bar))] };
}

const glassBay = (bay) => [
  ...S.tiers.map(({ y, rows, pitch, tone }) => grid(bay, y, S.face, { glass: C[tone], cols: colsFor(bay, pitch), rows })),
  box(bay, S.brow.y, pair(S.face, S.face + S.brow.reach), C.brow),
  box(bay, S.band.y, pair(0, S.face + S.band.reach), C.concrete),
  box(bay, S.recess.y, pair(0, S.recess.t), C.recess),
  slopeGlass(bay),
  box(bay, pair(0, S.base.top), pair(0, S.base.out), C.base),
];

const towerBay = () => [
  box(S.tower.span, pair(0, S.tower.y[0]), pair(0, S.face + S.tower.reach), C.base),
  grid(S.tower.span, S.tower.y, S.face + S.tower.reach, { glass: C.tower, cols: S.tower.cols, rows: S.tower.rows, bar: S.bar / 2 }),
];

export function librarySouthModels() {
  const { at, reach, top } = S.piers;
  return [
    box(S.span, pair(S.recess.y[1], top), pair(0, S.face - 0.1), C.recess),
    ...at.map((s) => box(pair(s - half, s + half), pair(0, top), pair(0, S.face + reach), C.concrete)),
    ...S.slabs.map((y) => box(S.span, y, pair(0, S.face + 0.12), C.concrete)),
    ...bays.flatMap((bay) => (isTower(bay) ? towerBay() : glassBay(bay))),
  ];
}
