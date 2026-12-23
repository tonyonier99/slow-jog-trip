const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const f = (spec) => Object.freeze(spec);

export const GATE_DRESS = f({
  spots: list(at(-114, -108), at(-98, -105)),
  hoarding: f({ line: list(at(-110.6, -107.05), at(-112.1, -107.45), at(-113.6, -108.2), at(-115.8, -109.45)), y: pair(1.16, 1.81), off: 0.085 }),
  notices: list(f({ at: at(-111.05, -107.62), y: pair(0.42, 0.98), wide: 0.42 }), f({ at: at(-111.6, -107.76), y: pair(0.5, 0.94), wide: 0.34 })),
  pier: f({ at: at(-110.35, -107.15), size: list(0.5, 1.34, 0.5) }),
  tealBoard: f({ at: at(-109.2, -104.6), size: list(0.75, 0.95, 0.06), low: 0.75 }),
  shade: f({ x: pair(-100.9, -94.6), z: pair(-104.2, -100.6), low: 2.72, high: 3.05, thick: 0.09, post: 0.08 }),
  barriers: list(at(-101.6, -106.5), at(-99.8, -106.7)),
  barrier: f({ wide: 1.35, high: 0.95, board: 0.24, stripes: 6, foot: 0.5 }),
});

const BAYS = list(-90.4, -82.7, -75, -67.3, -59.6, -51.9, -44.2, -36.5, -28.8, -22.8);
export const HALL_DRESS = f({
  spots: list(at(-88, -106), at(-55, -106), at(-14, -106)),
  bays: BAYS,
  glass: f({ y: pair(2.52, 5.98), z: -103.035, inset: 0 }),
  hopper: f({ y: pair(2.55, 3.32), out: 0.26, bays: list(0, 1, 3, 5, 7), at: pair(0.4, 0.62), bar: 0.035 }),
  ledge: f({ y: pair(2.36, 2.5), out: 0.34 }),
  entry: f({ x: pair(-22.05, -13.65), z: -105.485, floors: list(0.2, 2.35, 4.85, 7.35, 9.7), high: 1.95 }),
  board: f({ x: pair(-21.6, -18.0), y: pair(0.3, 2.05), z: -105.86 }),
  wood: f({ x: pair(-12.9, -11.3), y: pair(0.2, 3), z: -105.72, every: 0.16 }),
});

export const YARD_DRESS = f({
  spots: list(at(38, -106)),
  cabin: f({ x: pair(29.5, 43.3), y: pair(0.12, 3.18), z: -102.05 }),
  unit: f({ x: pair(43.6, 45.0), y: pair(0.05, 1.5), z: pair(-102.6, -101.6) }),
  fences: list(f({ from: at(45.3, -102.8), to: at(43.5, -102.8) }), f({ from: at(29.2, -102.4), to: at(9.6, -102.4) })),
  fence: f({ high: 2.35, every: 2.4, post: 0.06 }),
});

export const INNO_DRESS = f({
  spots: list(at(66, -112), at(82, -112)),
  face: -111,
  first: 45.6,
  bay: 3.5,
  last: 87.6,
  posts: list(0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12),
  post: f({ wide: 0.6, out: 0.45, y: pair(0.04, 6.83), joint: 0.3, line: 0.012, proud: 0.004 }),
  westUnit: f({ x: 45.6, z: -107.6, y: 5.75 }),
  notices: list(f({ at: at(77.35, -111.33), y: pair(1.25, 1.85), wide: 0.36 })),
  roofs: list(f({ x: pair(73.5, 80.95), y: pair(4.19, 3.09), out: 1.92 }), f({ x: pair(59.95, 62.7), y: pair(3.39, 2.79), out: 1.27 }), f({ x: pair(45.95, 48.7), y: pair(3.39, 2.79), out: 1.27 })),
  ramps: list(pair(78.6, 82.4), pair(62.0, 65.2)),
  ramp: f({ z: pair(-115.15, -113.9), y: pair(0.055, 0.15) }),
});
