import { coastPoint } from "./coastLine.js";

const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items);

export const GARDEN_COLORS = f({
  gardenWall: 0xd9d8d3,
  gardenPlaque: 0xe9e8e3,
  gardenSeam: 0x77756f,
  gardenWeb: 0x54474a,
  gardenRust: 0x7d4f33,
  gardenTimber: 0xa38a60,
  gardenBlue: 0x2c3560,
  gardenWire: 0x3a3735,
  gardenPlinth: 0xa5a39d,
  gardenGrass: 0x66803a,
  gardenIron: 0x33373a,
  gardenSheet: 0x868c93,
  gardenSheetRim: 0x6f757c,
  gardenPier: 0xa09f9b,
  gardenHall: 0xe9e4d6,
  gardenHallShade: 0xb9b19c,
  gardenTruss: 0x4d5560,
  petalRed: 0xb5483a,
  petalOrange: 0xd98a3d,
  petalYellow: 0xdcb63a,
  petalBlue: 0x5b7ba6,
  petalNavy: 0x4a5680,
  petalGrey: 0x8d93a0,
  petalGreen: 0x5c8e80,
});

export const WAVE = f({
  front: 14.2,
  thick: 0.26,
  step: 0.24,
  lowStep: 0.8,
  first: f([[3.4, 3.75], [3.52, 2.75], [3.8, 2.42], [4.8, 2.06], [5.6, 2.12], [6.8, 1.68], [7.9, 1.3]].map((point) => f(point))),
  joints: list(7.9, 15.9, 20.6, 28.7, 33.2, 41.3, 45.7, 53.7, 57.6, 65.8, 70.2, 78.4),
  crest: span(1.6, 1.32),
  dip: 0.32,
  long: f([[0, 1], [0.15, 0.22], [0.36, 0.9], [0.66, 0], [1, 1]].map((point) => f(point))),
  short: f([[0, 1], [0.5, 0], [1, 1]].map((point) => f(point))),
  seam: 0.035,
  material: "gardenWall",
});

export const PLAQUE = f({
  size: span(2.5, 0.6),
  y: 0.72,
  proud: 0.012,
  petals: 6,
  petal: f({ long: 0.16, wide: 0.036, inner: 0.02 }),
  at: f({ long: 0.66, short: 0.5, first: 0.52 }),
  spots: f([[-0.42, -0.16, 0.95], [-0.29, 0.14, 0.8], [-0.16, -0.27, 0.95], [-0.02, 0.02, 0.8], [0.13, 0.2, 0.95], [0.27, -0.12, 0.85], [0.41, 0.06, 0.9]].map((spot) => f(spot))),
  tints: list("petalRed", "petalBlue", "petalYellow", "petalGrey", "petalNavy", "petalRed", "petalOrange", "petalGreen", "petalBlue"),
});

export const PASSAGE = f({
  side: f({ s: span(3.4, 3.66), o: span(14.2, 20.9), top: 3.75 }),
  back: f({ s: span(0.7, 3.66), o: span(20.9, 21.16), top: 3.75 }),
  joints: list(1.35, 2.75),
  plaques: list(f({ kind: "back", at: 2.15 }), f({ kind: "side", at: 17.4 })),
  gate: f({ s: span(-5.2, 0.9), o: 24, top: 3.3, post: 0.09, every: 1.5, leaf: 1.15, material: "gardenIron" }),
});

export const DECKWAY = f({
  s: span(4.2, 76.45),
  o: span(15.1, 17.5),
  every: 6.02,
  top: span(3.75, 3.32),
  web: f({ high: 0.42, thick: 0.14 }),
  flange: f({ out: 0.12, high: 0.1 }),
  joists: f({ every: 3.01, size: span(0.16, 0.26) }),
  column: f({ flange: span(0.09, 0.24), core: span(0.2, 0.1), plinth: span(0.46, 1.5) }),
  post: f({ size: 0.11, every: 1.1, high: 1.3 }),
  wires: f({ heights: list(0.34, 0.66, 0.98), size: 0.03 }),
  cap: f({ high: 1.28, size: 0.055 }),
});

export const SILVER_FENCE = f({ s: span(4.2, 79), o: 18.4, band: span(2.4, 2.85), low: span(1, 2.4), rails: list(1.45, 1.97, 2.4, 2.85), rail: 0.05, post: 0.06, every: 3.01 });

export const BANK = f({ s: span(3.66, 78.4), o: span(14.4, 22.5), y: span(1.12, 0.92), material: "gardenGrass" });

export const GATES = f({
  o: 14.35,
  steps: f([[76.4, 77.2, 2.95], [77.2, 77.9, 2.3], [77.9, 78.6, 1.75]].map((step) => f(step))),
  stepsO: span(15, 17.4),
  iron: f({ s: span(79.5, 84.3), top: 2.4, every: 2.4 }),
  sheets: list(span(84.45, 85.85), span(86.85, 90.8)),
  sheet: f({ top: 2.32, low: 0.1, thick: 0.07, rim: 0.08, ribs: 1.3 }),
  piers: list(86.35),
  pier: f({ size: span(0.8, 0.55), top: 2.6, plate: f({ y: span(1.55, 2.2), wide: 0.42, material: "gardenHall" }) }),
});

export const COLONNADE = f({
  s: span(24, 75),
  front: 50.4,
  back: 53,
  top: 9.3,
  every: 3.4,
  column: span(0.46, 0.46),
  recess: 1.5,
  eave: f({ out: 0.5, high: 0.42 }),
  truss: f({ rise: 0.75, bar: 0.09, every: 1.7 }),
  porch: f({ s: span(30.4, 44.2), front: 48.4, top: 11.5, columns: list(32.6, 34.2, 40.4, 42), radius: 0.36, eave: 0.9, high: 0.45 }),
});

export const GARDEN_AT = f({ at: coastPoint(0, 0), toward: coastPoint(100, 0) });
const rect = ([s0, s1], [o0, o1]) => list(f([s0, -o0]), f([s1, -o0]), f([s1, -o1]), f([s0, -o1]));
export const GARDEN_SOLIDS = list(
  rect(span(3.4, 78.5), span(WAVE.front, 18.5)),
  rect(PASSAGE.side.s, span(18.4, 21)),
  rect(PASSAGE.back.s, PASSAGE.back.o),
  rect(PASSAGE.gate.s, span(23.9, 24.1)),
  rect(span(78.4, 90.9), span(14.1, 14.6)),
);

export const DECK_VINES = f([[39.4, 41.2, 0.7, 4.1], [43.6, 47.4, 0.8, 4], [47.2, 53, 1, 3.8], [52.6, 59, 0.9, 3.9], [58.6, 62.4, 1.1, 3.6], [62, 67, 1, 3.8], [66.6, 72.6, 1.1, 3.7], [72.2, 77.8, 1.5, 3.2]].map((clump) => f(clump)));
