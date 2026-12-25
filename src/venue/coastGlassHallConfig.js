const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items);
const so = (s, o) => f([90 - s, o - 33]);

export const GLASS_COLORS = f({
  bandWhite: 0xefeeea,
  deckStone: 0x8a8d92,
  stairStone: 0x9a979f,
  stepBrown: 0x8a7d71,
  finGrey: 0xc4c4c1,
  soffitWarm: 0xd9d2c1,
  wingWall: 0xc6c4be,
  wingShade: 0x7e8082,
  wingRail: 0xd9d8d3,
  wingGrey: 0x9c9ea1,
  wingDark: 0x3d4346,
  wingBlue: 0x86add0,
  wingCream: 0xd9ccb0,
  coolerWhite: 0xd4d5d2,
});

export const COAST_GLASS_HALL = f({
  outline: f([[88.7, 28.4], [91.4, 26.3], [94.2, 23.7], [96.7, 21.4], [99.5, 20.2], [102, 21], [103.8, 23.6], [105, 27], [105.6, 30.5], [105.4, 33.8], [104.7, 36.8]].map(([s, o]) => so(s, o))),
  middle: so(98.5, 29.5),
  back: list(so(100.5, 38), so(90.5, 34)),
  nook: f({ wall: "wingGrey", slab: 0.3, out: 1, units: list(1.1, 2.3), size: list(0.85, 0.65, 0.4), lift: 0.55, pile: 0.8, post: f({ size: 0.5, at: 3.9 }) }),
  step: 0.88,
  deck: f({ top: 6.2, thick: 0.6, out: f([[0, 1.9], [7, 1.8], [12, 1.3], [40, 1.3]].map((row) => f(row))), material: "deckStone" }),
  bands: f([span(8.1, 8.95), span(11.35, 12.05), span(14.75, 15.45)]),
  band: f({ out: 0.24, material: "bandWhite" }),
  glass: list(f({ y: span(6.2, 8.1), from: 5.2, to: 22.4 }), f({ y: span(8.95, 11.35), from: 0, to: null }), f({ y: span(12.05, 14.75), from: 0, to: null })),
  panes: list("glassAqua", "glassAquaPale", "glassAqua", "glassAquaDeep", "glassAquaSky", "glassAqua"),
  mullion: f({ width: 0.075, out: 0.1, material: "bandWhite" }),
  rails: f({ shares: list(0.2, 0.78), thick: 0.055, out: 0.05 }),
  porch: f({ ends: list(span(0, 5.2), span(22.4, null)), back: 2.2, material: "hallShade", columns: list(22.6, 26, 29.6), radius: 0.28 }),
  balcony: f({ out: 1.2, thick: 0.42, material: "bandWhite", spots: list(f({ from: 14.4, to: 18.6, y: 8.95 }), f({ from: 20.6, to: 25, y: 12.05 })) }),
  fin: f({ thick: 0.34, out: 0.9, deep: 1.6, y: span(5.6, 18.15), material: "finGrey" }),
  roof: f({ y: 17.8, thick: 0.32, out: f([[0, 0.3], [6, 0.5], [12, 1.05], [24, 1.05], [40, 0.8]].map((row) => f(row))), material: "bandWhite", soffit: "soffitWarm", posts: f({ every: 5.1, radius: 0.34, inset: 1.3 }), core: f({ inset: 3, material: "hallShade", door: f({ material: "wingDark", every: 3.2, wide: 1.5, y: span(15.6, 17.4) }) }) }),
  railing: f({ height: 1, bar: 0.07, material: "bandWhite", bars: "bars" }),
  base: f({
    grey: f({ from: 4.4, inset: 0.28, material: "deckStone" }),
    cream: f({ to: 4.4, inset: 1.2, material: "wingCream" }),
    windows: list(f({ from: 13.8, to: 17.8, y: span(2.7, 4.6) }), f({ from: 6.2, to: 10.2, y: span(3.6, 5) }), f({ from: 23, to: 25.6, y: span(2.1, 3.9) }), f({ from: 28.2, to: 31.6, y: span(2.1, 3.9) }), f({ from: 0.6, to: 3, y: span(2, 4.5) })),
  }),
  stair: f({ from: 1.6, to: 8, top: 6.1, foot: 0.8, width: 1.4, gap: 0.85, guard: 1.35, thick: 0.16, material: "stairStone" }),
  grand: f({ s: span(82.4, 96.2), o: span(16.3, 19.1), y: span(0.9, 6.2), steps: 28, landing: 99.6, material: "stepBrown", side: "deckStone", rail: 0.95, stringer: 0.75, bank: f({ foot: 14.9, base: 0.1, material: "bermGreen" }) }),
  lamps: f({ spots: f([[86.1, 16.1, 2.3], [88.1, 16.1, 3.1], [90.4, 16.1, 3.9], [92.3, 16.1, 4.7]].map((spot) => f(spot))), height: 1.75, radius: 0.08, globe: 0.2, material: "bandWhite" }),
});

export const GLASS_WING = f({
  at: so(100.6, 36),
  yaw: 0.1042,
  near: -6.8,
  long: 34.4,
  deep: 12,
  hall: 9.7,
  floors: list(6.2, 8.95, 12.05, 15.45),
  slab: 0.42,
  guard: f({ high: 0.95, thick: 0.16, material: "wingWall" }),
  column: f({ size: 0.5, every: 4.8, material: "wingWall" }),
  rooms: f({ door: span(0.6, 1.6), window: span(2.1, 4.3), sill: 0.9, head: 2.15, material: "wingDark" }),
  flights: f([[-10, -2.1, 6.2, 8.95], [-0.8, 6.8, 8.95, 12.05], [-0.6, 5, 12.05, 15.45]].map((row) => f(row))),
  landings: f([[-2.2, -0.7, 8.95, 1.7], [-5.2, -0.5, 12.05, 2.7], [6.7, 9.8, 12.05, 2.4], [-5.8, -0.9, 15.45, 3], [4.9, 9.2, 15.45, 2.4]].map((row) => f(row))),
  flight: f({ width: 1.5, thick: 0.34, material: "wingRail" }),
  rail: f({ height: 1, bar: 0.08, material: "wingRail", bars: "bars" }),
  street: f({
    wave: f({ near: 0.55, swing: 0.95, period: 11, step: 0.55 }),
    slab: 0.3,
    parapet: 0.95,
    cope: 0.09,
    material: "wingGrey",
    trim: "bandWhite",
    wall: "wingGrey",
    bay: f({ u: span(15, 24.7), out: 1.55, y: span(2.2, 15.45), material: "wingBlue", panes: 3, sill: 0.8, head: 2.45, frame: 0.09 }),
    windows: f({ every: 3.4, wide: 2.2, sill: 0.95, head: 2.3 }),
    coolers: f({ us: list(1.2, 3), size: list(0.85, 0.65, 0.4), lift: 0.75 }),
  }),
  roof: f({ y: 17.8, thick: 0.3, long: 30, inner: 5.4, core: span(1.6, 5) }),
});

const rect = (...points) => f(points.map(([s, o]) => so(s, o)));
export const GLASS_SOLIDS = list(
  rect([86, 27.6], [90.2, 24.8], [95, 20.4], [99.6, 18.8], [103, 20], [105, 23], [106.4, 27], [107, 30.5], [106.8, 34], [106, 37.4], [102.4, 39], [99, 70.4], [85, 69.4], [85, 34]),
  rect([82.3, 15.9], [99.8, 15.9], [99.8, 19.2], [82.3, 19.2]),
);
