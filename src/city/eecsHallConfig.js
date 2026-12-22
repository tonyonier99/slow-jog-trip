// 規則見 docs/技術規範.md 第 9 節第 186 條：只放數字。x、z 是「館內座標」：以東南屋角為軸轉 tilt 後才是遊戲世界座標（eecsHallParts.js 的 worldOf）；y 是實際公尺。
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);

export const EECS_COLORS = f({
  concrete: 0xbfc3c6, column: 0xcfd3d6, ledge: 0xb0b2b1, base: 0x8d9193, box: 0xd6d9dc, fin: 0xe2e5e8, soffit: 0x3d464c, roof: 0xc4c6c5,
  orange: 0xcb9152, drum: list(0xc3c7ca, 0xbabec1, 0xb0b4b8, 0xa6aaae), paleBlue: 0xaebfcb, step: 0x62646a, ramp: 0xa3a5a4, canopyDark: 0x3f454d, doorway: 0x0e1113, white: 0xe6e6e2, bowl: 0x7f8280, leaf: 0x567a34, wood: 0x6b5038,
  frame: 0xe2e5e5, steel: 0xc3c8ca, cooler: 0xc6c7c2, grille: 0x3d4244, redTile: 0x9c4a42, slat: 0x4b4f50, sign: 0x9a6430, pipe: 0x4e625e,
  low: list(0x4a5457, 0x5f6866, 0x8d8f86, 0x363f44, 0xa3a49a, 0x55605f), high: list(0x2c3336, 0x3d4648, 0x5f6b6c, 0x23292c), slit: 0x2b343a,
});

const BAY = 4.31;
export const EECS = f({
  tilt: 0.0151,
  pivot: pair(90.9, 197.4),
  anchor: pair(40.35, 194.15),
  back: 0.35,
  top: 24.3,
  storey: f({ rise: 4.53, sill: 2.93, count: 4, orange: 1.85, lintel: 0.18, lintelOut: 0.42, low: 1.35, ledge: 0.14, ledgeOut: 0.55, high: 0.95 }),
  column: f({ width: 0.5, out: 0.75 }),
  window: f({ panes: 2, leaves: 2, bar: 0.06, least: 0.15, seed: 11 }),
  cooler: f({ share: 0.6, size: list(0.86, 0.62, 0.48), grille: 0.44 }),
  ring: list(
    pair(-8.75, 160.2), pair(0.95, 160.2), pair(0.95, 175.75), pair(77.95, 175.75), pair(77.95, 158.4), pair(87.65, 158.4),
    pair(87.65, 184.1), pair(90.5, 184.1), pair(90.5, 197.0), pair(85.6, 197.0), pair(85.6, 194.15), pair(-4.9, 194.15),
    pair(-4.9, 197.0), pair(-12.9, 197.0), pair(-12.9, 185.75), pair(-8.75, 185.75),
  ),
  wing: list(pair(0.95, 159.95), pair(34.15, 159.95), pair(34.15, 175.75), pair(0.95, 175.75)),
  south: f({ x: -4.9, z: 194.5, bays: 21, bay: BAY, shaft: pair(65.9, 72.35), shaftOut: 1.0, base: f({ y: pair(0, 2.93), out: 0.7 }), entry: pair(6, 9), gate: pair(1, 2) }),
  east: f({ x: 88.0, z: 158.4, bays: 6, bay: 4.28 }),
  west: f({ x: -9.1, z: 159.85, bays: 6, bay: BAY }),
  court: f({
    northEast: f({ x: 77.6, z: 158.2, bays: 4, bay: 4.3 }),
    back: f({ x: 34.5, z: 175.4, bays: 10, bay: BAY }),
    upper: f({ x: 1.3, z: 175.4, bays: 8, bay: 4.15, from: 2 }),
    northWest: f({ x: 1.3, z: 159.85, bays: 4, bay: 3.89, from: 2 }),
    northEnd: f({ x: -9.1, z: 159.85, bays: 2, bay: 5.2 }),
    wingNorth: f({ x: 1.3, z: 159.6, bays: 7, bay: 4.743, storeys: 2 }),
    wingEast: f({ x: 34.5, z: 159.6, bays: 4, bay: 3.95, storeys: 2 }),
    hidden: list(f({ storey: 0, x: pair(43.9, 68.0) }), f({ storey: 1, x: pair(46.0, 66.0) })),
    top: 23.2,
    wingTop: 10.3,
    wingRoof: 12.0,
    lip: 0.3,
  }),
  box: f({
    y: pair(18.7, 24.8), x: pair(-13.3, 90.9), z: pair(158.2, 197.4), west: 159.85, wall: 0.35, window: pair(20.9, 23.3), sill: 20.25, pitch: 1.437, open: 0.78, split: 0.55, bar: 0.1,
    end: 1.6, finOut: 0.22, beam: f({ width: 0.4, height: 0.6 }), roof: 0.1,
  }),
  raised: list(f({ x: pair(82.0, 90.7), z: pair(184.3, 194.6), top: 27.1 }), f({ x: pair(28.4, 32.6), z: pair(190.5, 197.2), top: 25.7 }), f({ x: pair(-13.1, 8.0), z: pair(192.0, 197.2), top: 25.6 })),
  redRoof: f({ x: pair(-12.6, 2.9), z: pair(193.0, 197.0), y: pair(25.6, 26.5), lean: 1.3 }),
  tower: f({
    east: f({ x: 90.5, z: 184.1, fins: list(pair(0, 1.65), pair(3.9, 5.8), pair(7.1, 8.4)), slits: list(pair(1.8, 2.7), pair(6.0, 6.9)), plain: pair(8.4, 13.3), out: 0.4, finOut: 0.6 }),
    west: f({ x: -12.9, z: 185.75, fins: list(pair(0, 1.4), pair(3.4, 5.1), pair(6.4, 7.6)), slits: list(pair(1.55, 2.45), pair(5.3, 6.2)), plain: pair(7.6, 11.65), out: 0.4, finOut: 0.6 }),
    westNorth: f({ x: -12.9, z: 185.75, fins: list(pair(0.1, 0.38), pair(0.95, 1.25), pair(1.85, 2.1)), slits: list(pair(0.4, 0.93), pair(1.27, 1.83)), plain: pair(2.1, 3.8), out: 0.05, finOut: 0.3 }),
    slitRows: 5,
  }),
  northEnd: f({ x: pair(77.6, 88.0), z: 158.2, paint: 4.4 }),
  drum: f({
    at: pair(55.9, 166.9), radius: 12.3, mass: 11.85, facets: 30, from: 5, reach: 126, top: 6.5, band: pair(1.72, 1.9), bandOut: 0.12, base: pair(0.8, 1.6), window: pair(3.1, 4.6), split: 0.38, wide: 0.66, deep: 0.3,
    upper: f({ radius: 10.7, y: pair(6.3, 9.9), window: pair(6.75, 8.0) }),
  }),
  southEntry: f({ x: pair(21.0, 33.9), canopy: pair(5.2, 6.7), out: 3.6, floor: 1.05, stairs: f({ count: 7, run: 0.32 }), doors: pair(24.4, 32.4), head: 4.4, side: pair(33.9, 36.6), sideTop: 5.2, sideOut: 2.6, post: 0.6 }),
  southGate: f({ x: pair(-0.6, 3.71), stairX: pair(-2.4, 3.7), floor: 1.05, landing: 1.4, stairs: f({ count: 7, run: 0.34 }), cheek: pair(3.7, 4.05), cheekTop: 1.95, head: 3.4 }),
  eastEntry: f({ z: pair(169.9, 175.8), canopy: pair(5.1, 6.6), out: 3.0, flare: 0.8, floor: 1.05, stairs: f({ count: 7, run: 0.3 }), stairZ: pair(169.7, 175.3), side: 0.5, head: 4.9 }),
  westEntry: f({
    z: pair(167.9, 178.3), canopy: pair(4.0, 5.55), out: 3.3, floor: 0.75, landing: 3.9, wall: 0.55, doors: pair(169.4, 176.4), head: 3.0, transom: 3.75, posts: list(168.9, 176.9), post: 0.55,
    stairZ: pair(168.2, 174.0), treads: list(f({ out: pair(3.9, 4.3), y: 0.6 }), f({ out: pair(4.3, 6.3), y: 0.45 }), f({ out: pair(6.3, 6.65), y: 0.3 }), f({ out: pair(6.65, 7.0), y: 0.15 })), rampZ: pair(174.15, 175.85), rampOut: pair(3.9, 11.4), rail: f({ height: 0.9, mid: 0.5, bar: 0.05, every: 1.6 }),
    sign: f({ z: pair(168.65, 169.15), y: pair(2.0, 4.0) }),
  }),
  backEntry: f({ x: pair(34.6, 42.6), fascia: pair(4.1, 5.7), out: 1.0, head: 3.3, doors: pair(35.6, 41.6) }),
  fence: f({ x: pair(12.0, 34.6), z: 156.1, top: 4.1, bays: 9, post: 0.14, slats: 13, slat: 0.12, vine: f({ width: 0.5, height: 1.25, lift: 2.5, tint: 0x4d6b33 }), red: f({ z: 155.2, width: 0.9, height: 0.55, tint: 0x7d3b2b }) }),
  tanks: list(pair(15, 186), pair(52, 186)),
});
