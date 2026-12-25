const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items);

export const SEVENTH_TILES = list("campusBrick", "campusEave", "campusPost", "flatRed", "flatBeige", "flatDeep");
export const SEVENTH_COLORS = f({
  campusBrick: 0x6f4a48, campusEave: 0x7a4a45, campusPost: 0x82463a, flatRed: 0x86382a, flatBeige: 0x9b9180, flatDeep: 0x6e2c22,
  campusWhite: 0xc9c5bd, campusCope: 0xd2ccc3, campusCeil: 0xa89f97, campusSash: 0xd6d6d0, campusShade: 0x5b4543, campusRoof: 0xb4bcc0,
  mauveWall: 0xb09aa0, mauveDark: 0x8c777d, mauveTin: 0x8b6a66, wallPale: 0xb4b4ae, wallStain: 0x55565a, wallCap: 0x8a8a84, gutterGrey: 0x6c6c68,
  gateTan: 0xa39a8c, wireSteel: 0x9da2a6, signalDark: 0x22262a, signalRed: 0xc23a30, lampGrey: 0x9aa3a8, stopGrey: 0x3a3f44,
  shedBlue: 0x2f6c9e, shedBlueDark: 0x24547d, shedWall: 0x8f8a7e, shedEave: 0x4c443e, shedTin: 0xa06a4c, shedRust: 0x8f8a7e, shedRoof: 0x7a2f2c, boardGreen: 0x8fb09c, boardWhite2: 0xd8ddd6, vineWall: 0x77756c,
  flatDark: 0x35302e, flatFrame: 0xdcdad2, flatGlass: 0x59646a, coolerWhite: 0xdedfd9, gateBrown: 0x86683a,
});

const FLOORS = f([4, 7.6]);
const TOP = 11.2;
export const CAMPUS = f({
  x: span(-21.5, -5.6), z: span(14.5, 47), top: TOP, floors: FLOORS,
  eave: f({ out: 2.3, y: span(TOP, TOP + 1.5), lip: 0.16 }),
  columns: f({ size: 0.55, front: list(-21.2, -16.6, -12, -7.4), x: -4.75, zs: list(14.8, 19.6, 24.2, 28.8, 33.4, 38, 42.6, 46.6) }),
  band: f({ out: 1.75, thick: 0.14, y: span(-0.45, 0.72), cope: 0.18, from: 16.2, block: 0.2 }),
  corridor: f({ solid: 1, window: span(0.8, 2.75), door: span(0, 2.25), inset: 0.55 }),
  front: f({ window: span(0.8, 2.75), inset: 0.7, sill: 0.12, band: f({ out: 0.9, y: span(-0.35, 0.6) }) }),
});

export const MAUVE = f({
  x: span(12.6, 18.8), z: span(11.1, 17.4), high: 3.7, seam: 1.55, window: f({ x: span(12.7, 14.6), y: span(1.15, 2.45) }), brick: 0.45,
  tall: f({ x: span(8.4, 19), z: span(20.4, 24.2), high: 5.1, roof: f({ y: span(5.9, 6.7), out: 0.8 }) }),
});

export const YARD = f({
  u: 8.2, thick: 0.2, high: 1.36, top: 2.45, runs: list(span(10.7, 13.8), span(14.9, 28.5)), turn: list(span(28.5, 8.2), span(30.1, 13.9)),
  door: f({ x: span(13.8, 14.9), y: span(0.12, 1.55) }), stains: 150, post: 0.05, every: 0.13, postEvery: 1.6,
  wire: f({ radius: 0.14, pitch: 0.42, sides: 7, thick: 0.014 }),
  gate: f({ x: span(7.05, 10.05), y: span(0.1, 1.85), frame: 0.06 }), pillars: list(span(6.4, 7.0), span(10.1, 10.7)), pillar: f({ deep: 0.6, high: 1.75, cap: f([0.08, 0.2]) }),
  grates: list(span(4, 5.1), span(12.4, 13.6)), grateU: span(4.75, 5.3), gutter: f({ x: span(5.4, 29), u: span(5.32, 5.6) }),
});

export const FLATS = f({
  x: span(-54.5, -41.5), z: span(-55, -11), floors: list(4.3, 7.6, 10.9), top: 14.2, parapet: 15.6,
  bays: list(list(-16.1, -12.5, 0.55), list(-23.3, -16.1, 1.6), list(-33.9, -26.7, 1.6), list(-37.5, -33.9, 0.55), list(-42.6, -39, 0.55), list(-49.8, -42.6, 1.6)),
  bay: f({ rail: span(-0.35, 1), cap: 0.08, slab: 0.3, glass: span(0.15, 2.45), inset: 0.35 }),
  tower: f({ zs: list(span(-26.7, -23.3), span(-53.2, -49.8)), out: 1.75, top: 16.9, fin: 0.4, finTop: 18.2, grow: 0.5, window: span(1.2, 2.2) }), hut: f({ x: span(-53, -46), high: 2.6 }),
  side: f({ windows: list(2.2, 5.6, 8.9, 11.6), wide: 1.0, y: span(0.9, 2.3), course: 0.3, cooler: list(1.0, 0.55, 0.45) }),
  wing: f({ x: span(-68, -55.3), z: span(-21.4, -11.8), top: 13.6 }), pilaster: f({ x: span(-55.3, -54.5), top: 14 }),
  wall: f({ x: -39.9, z: span(-34, -10.4), high: 1.6, thick: 0.18 }), gate: f({ x: span(-45.6, -41.7), z: -8.9, high: 1.9, post: 0.35 }), shade: f({ x: span(-54, -46), y: 3.1, out: 2.4 }),
});

export const SHED = f({
  x: span(4, 10.8), z: span(-15, -6.8), lift: 0.35, high: 3.05, roof: f({ out: 0.7, thick: 0.22 }), shutter: f({ x: span(5.7, 8), y: span(0.35, 2.7), slat: 0.12 }),
  loft: f({ x: span(6.5, 14), z: span(-20, -12.5), high: 4.7, roof: 0.75, window: span(3.75, 4.35) }),
  tin: f({ x: span(1.4, 4), z: span(-19, -8), y: span(1.9, 2.65) }), wall: f({ x: span(10.8, 28.8), z: -8.75, high: 2.35, thick: 0.18, post: 3 }),
  porch: f({ x: span(10.8, 20), z: span(-13, -9), y: span(2.9, 3.2) }),
});
export const VERGE = f({
  wall: f({ x: span(-19.6, -2.8), z: -9.35, high: 1.5, thick: 0.2 }), boards: f({ x: span(-23, -19.6), z: -8.9, high: 1.55, wide: 0.2 }),
  bikeSign: f({ at: list(-22.4, -7.4), high: 1.7 }),
});

export const STREET_THINGS = f({
  lamps: list(f({ at: list(-26.9, -5.5), toward: 1, striped: true }), f({ at: list(28.8, -4.9), toward: 1 })),
  lamp: f({ high: 8.4, radius: 0.085, arm: 2.6, rise: 0.75, head: list(0.75, 0.13, 0.3), stripes: 9, stripe: 0.26 }),
  signal: f({ at: list(27.9, 6.3), high: 5.6, arm: 4.4, level: 4.7, head: list(1.05, 0.36, 0.22), sleeve: 6 }),
  mirror: f({ y: 2.7, radius: 0.42 }), plates: f({ y: list(4.4, 3.75), size: list(1.5, 0.42) }),
  guy: f({ from: list(-17.7, 0.05, 4.2), to: list(-18.9, 1.6, 4.55), thick: 0.05 }),
  band: f({ radius: 0.185, from: 0.35, pitch: 0.24, count: 8, sides: 10 }),
});

const ring = ([x0, x1], [z0, z1]) => list(list(x0, z0), list(x1, z0), list(x1, z1), list(x0, z1));
const thin = (x, z, half = 0.15) => ring(x, [z - half, z + half]);
export const SEVENTH_SOLIDS = list(
  ring(span(-21.5, -4), CAMPUS.z), ring(MAUVE.x, MAUVE.z), ring(MAUVE.tall.x, MAUVE.tall.z),
  thin(span(6.4, 28.5), YARD.u), list(list(28.3, 8.2), list(28.7, 8.1), list(30.3, 13.8), list(29.9, 14)),
  ring(FLATS.x, FLATS.z), ring(FLATS.wing.x, FLATS.wing.z), ring([-40.05, -39.75], FLATS.wall.z), ring(SHED.x, SHED.z), ring(SHED.loft.x, SHED.loft.z), thin(SHED.wall.x, SHED.wall.z), thin(VERGE.wall.x, VERGE.wall.z), thin(VERGE.boards.x, VERGE.boards.z),
);
