const list = (...items) => Object.freeze(items);
const sizes = (value) => Object.freeze(value);

export const DRESS = Object.freeze({
  windows: sizes({ win08: 0.8, win12: 1.2, win19: 1.9, win26: 2.6, win41: 4.1, win41t: 4.1 }),
  windowHigh: 1.45,
  sashes: sizes({ win08: 1, win12: 2, win19: 2, win26: 2, win41: 6, win41t: 6, dark12: 2, dark19: 2 }),
  darkWindows: sizes({ dark12: 1.2, dark19: 1.9 }),
  transom: sizes({ win41t: 0.5 / 1.45 }),
  bar: 0.03,
  cages: sizes({ cageA12: 1.2, cageA20: 2.0, cageA29: 2.9, cageB12: 1.2, cageB20: 2.0, cageC20: 2.0 }),
  cageHigh: 1.7,
  hoods: sizes({ hood14: 1.4, hood22: 2.2, hood31: 3.1 }),
  coolers: sizes({ acA: list(0.82, 0.56), acB: list(0.9, 1.18), acC: list(0.72, 0.5), acW: list(0.62, 0.4) }),
  run: Object.freeze({ cells: list("runA", "runB", "runC"), span: 4 }),
  foot: Object.freeze({ cells: list("footA", "footB", "footC"), span: 4 }),
  film: Object.freeze({ out: 0.012, strength: 0.55 }),
  marks: Object.freeze({ sill: Object.freeze({ high: list(0.55, 1.15), strength: list(0.45, 0.95), drip: 0.8 }), head: 0.22 }),
});

const kind = (share, fields) => Object.freeze({ share, ...fields });
export const HOUSES = Object.freeze({
  flush: Object.freeze({ t: 0.05, deep: 0.35, pane: 0.016 }),
  cage: Object.freeze({
    margin: 0.08, deep: 0.85,
    kinds: list(kind(0.5, { parts: list("cageA12", "cageA20", "cageA29") }), kind(0.32, { parts: list("cageB12", "cageB20") }), kind(0.18, { parts: list("cageC20") })),
    tints: list(0xffffff, 0xd8d4c6, 0x5d8a74, 0x6f93ad, 0xb9a48a),
  }),
  cooler: Object.freeze({ drop: 0.24, inset: 0.1, kinds: list(kind(0.46, { part: "acA" }), kind(0.38, { part: "acC" }), kind(0.16, { part: "acB" })) }),
  hood: Object.freeze({ rise: 0.12, margin: 0.14 }),
  runs: Object.freeze({ least: 2, top: Object.freeze({ high: list(1.6, 3), strength: list(0.25, 0.85) }), storey: Object.freeze({ share: 0.4, high: 1.1, strength: 0.35 }), foot: Object.freeze({ high: 0.9, strength: 0.7 }) }),
  drain: Object.freeze({ inset: 0.22, long: 3, share: 0.75 }),
  cables: Object.freeze({ inset: 0.45, long: 3, share: 0.4, from: 3 }),
  sag: Object.freeze({ share: 0.6, over: 0.42, long: 7, short: 4 }),
  box: Object.freeze({ share: 0.3, y: 3.6 }),
  vent: Object.freeze({ share: 0.12, over: 0.3 }),
  roller: Object.freeze({ wide: 3, high: 2.62 }),
  meters: Object.freeze({ y: 1.25 }),
});
