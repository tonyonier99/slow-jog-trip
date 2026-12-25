const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);

export const LIB_SOUTH = f({
  near: pair(-25, 277.4),
  span: pair(-26.6, 25.4),
  face: 0.45,
  piers: f({ at: list(-26.2, -18.9, -10.7, -2.5, 5.7, 10.3, 17.7, 25.0), width: 0.75, reach: 0.35, top: 14.6 }),
  base: f({ top: 0.8, out: 0.85 }),
  slope: f({ y: pair(0.8, 1.4), t: pair(0.82, 0.5), pitch: 1.8, bar: 0.06 }),
  recess: f({ y: pair(1.4, 1.8), t: 0.5 }),
  band: f({ y: pair(1.8, 2.2), reach: 0.2 }),
  brow: f({ y: pair(3.9, 4.02), reach: 0.7 }),
  slabs: list(pair(7.6, 7.95), pair(11.3, 11.65), pair(14.4, 14.8)),
  tiers: list(
    f({ y: pair(2.2, 3.9), rows: 1, pitch: 1.9, tone: "low" }),
    f({ y: pair(4.02, 7.6), rows: 2, pitch: 1.9, tone: "low" }),
    f({ y: pair(7.95, 11.3), rows: 2, pitch: 1.9, tone: "high" }),
    f({ y: pair(11.65, 14.4), rows: 2, pitch: 1.9, tone: "high" }),
  ),
  bar: 0.08,
  tower: f({ span: pair(6.1, 9.95), y: pair(0.25, 14.4), reach: 0.25, cols: 4, rows: 14 }),
  colors: f({ concrete: 0x8f867b, base: 0x7d7166, slope: 0x8fa39d, bar: 0x8b9190, recess: 0x26292a, brow: 0x9aa0a0, low: 0x232b2e, high: 0x55666f, tower: 0x34393d }),
});
