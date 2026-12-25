const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);
const count = (length, first = 0) => Object.freeze(Array.from({ length }, (_, index) => first + index));

export const XUESI_COLORS = f({
  wall: 0xc3c3bf, wallShade: 0x888885, joint: 0x92928e, band: 0xcbcbc7, coping: 0xaeadaa, pier: 0xdcdcd9, reveal: 0x4c4a46, northWall: 0xc9cac8, northBand: 0xd1d2d0, northShade: 0xaeafad,
  parapet: 0x474a53, roof: 0x8b8982, soffit: 0xa9aaaa, recess: 0x4b4a48, shutter: 0x6b6a66, podium: 0x55534f,
  glass: list(0x7d888d, 0x9aa5a8, 0xb9c1c1, 0x626c70, 0xcdd1d0, 0x9c9482), northGlass: list(0x56626e, 0x6a7782, 0x848f97), skyGlass: list(0x7e95a6, 0x94a8b5, 0x6a8194),
  frame: 0x3a3f43, blade: 0x34373c, planter: 0x62676a, rail: 0x7d8388, steel: 0xa9b6c4, shaft: 0x3a3b41, slat: 0x54555b,
  canopy: 0xd3e8df, canopyRib: 0x4c6d66, canopyEnd: 0x4a4447, cooler: 0xd9dad6, leaf: 0x4d6a35, tile: 0xe9e7e1, tileLine: 0xb9b7b1,
});

export const XUESI_HALL = f({
  near: pair(-200.8, -83),
  floor: f({ first: 4.4, storey: 3.55 }),
  bar: f({
    levels: count(8),
    roof: 33.8,
    foot: 4.0,
    west: f({ x: pair(-262.6, -209.7), z: pair(-95.4, -74.7) }),
    east: f({ x: pair(-209.7, -205.4), z: pair(-87.8, -74.7) }),
    screen: f({ x: pair(-238.2, -204.5), z: pair(-78.7, -73.7), y: pair(33.8, 36.1) }),
    south: f({ span: pair(-237.6, -205.4), front: -73.5, glass: -74.62, corner: -204.4, back: -78.7 }),
  }),
  ribbon: f({ high: 1.0, pitch: 1.32, bar: 0.07, transom: 0.7, planter: pair(0.12, 0.42), blade: f({ up: 3.0, thick: 0.06, reach: 0.4 }) }),
  under: f({
    line: list(pair(-238, -73.44), pair(-225.3, -73.84), pair(-218.1, -74.24), pair(-200.72, -74.74)),
    piers: list(pair(-206.2, -74.36), pair(-214.4, -74.12), pair(-222.6, -73.76), pair(-230.8, -73.44)),
    lintel: 0.55, pier: 1.3, shutters: list(0.9, 1.8, 2.7), stripe: 0.05, proud: 0.03,
  }),
  endTower: f({
    x: pair(-204.4, -200.76), z: pair(-87.8, -80.85), top: 35.3, south: -78.6,
    hood: 31.9, slab: pair(-0.05, 0.72), post: f({ x: -202.3, z: -78.9, size: 0.28 }), fin: f({ x: pair(-204.55, -204.25), z: pair(-79.0, -78.45) }),
    lines: f({ thick: 0.42, proud: 0.03 }),
    window: f({ span: pair(-206.2, -202.9), y: pair(1.0, 2.9), panes: 2 }),
  }),
  north: f({
    wall: -95.62, levels: count(8), slab: 0.45, inner: -95.4,
    outline: list(pair(-209.7, -96.1), pair(-212.4, -97.0), pair(-226, -97.8), pair(-236, -97.6), pair(-245.6, -97.1), pair(-247.7, -95.7)),
    bay: 7.4, first: -210.6, window: f({ width: 5.0, y: pair(0.95, 2.95), pitch: 1.0 }), cooler: f({ size: list(0.85, 0.62, 0.35), shift: 5.9 }),
  }),
  stairTower: f({
    x: pair(-262.95, -247.7), z: pair(-95.8, -92), top: 35.3,
    windows: list(pair(-260.6, -259.0), pair(-257.9, -256.3), pair(-255.3, -253.7)), y: pair(0.75, 2.45),
    stair: f({ span: pair(-251.7, -249.2), y: pair(-0.9, 0.8), slot: pair(1.1, 1.75) }), line: f({ thick: 0.5, proud: 0.03 }), ground: 1.0,
  }),
  railing: f({ height: 1.05, bars: list(0.25, 0.5, 0.75, 1.05), bar: 0.04, post: 0.05, every: 1.5 }),
  wingNorth: f({
    x: pair(-257.85, -240.2), z: pair(-74.7, -57.4), bump: f({ x: pair(-240.2, -238.4), z: pair(-74.7, -66) }),
    levels: count(5, 1), roof: 25.7, cap: 1.25, slab: 0.85, lowSlab: 0.5,
    outer: list(pair(-238.6, -57.4), pair(-238.6, -64.3), pair(-236.6, -66.0), pair(-236.6, -73.6)),
    inner: list(pair(-240.2, -57.4), pair(-240.2, -64.3), pair(-238.4, -66.0), pair(-238.4, -73.6)),
    glass: list(f({ x: -240.16, span: pair(-64.4, -57.4) }), f({ x: -238.36, span: pair(-73.6, -66.0) })),
    front: f({ x: -238.36, span: pair(-64.4, -57.5), y: pair(2.85, 7.4), pitch: 1.7, wall: pair(-73.6, -64.4) }),
  }),
  wingMid: f({
    x: pair(-257.6, -237), z: pair(-57.4, -49.7), top: 26.0, low: f({ x: pair(-237, -235.94), z: pair(-57.5, -49.7), top: 7.45 }),
    reveal: f({ drop: 0.42 }),
    panel: f({ z: pair(-54.6, -51.4), y: pair(20.4, 23.6) }),
    balcony: f({ levels: count(3, 1), x: pair(-237, -233.0), z: pair(-55.2, -49.75), thick: 0.38, window: f({ span: pair(-53.6, -50.3), y: pair(0.12, 2.5), pitch: 1.1 }) }),
    pier: f({ z: pair(-56.45, -55.2), x: pair(-237, -232.5), y: pair(6.0, 27.8), foot: pair(-237, -235.6) }),
  }),
  trays: f({ levels: count(6, 1), drop: 0.55, x: pair(-237.4, -232.6), z: pair(-60.2, -56.5), thick: 0.24, under: 0.3, shaft: f({ x: pair(-239, -237.2), z: pair(-58.7, -56.45), y: pair(2.8, 26.4), slats: 60, slat: 0.07 }) }),
  wingSouth: f({
    x: pair(-257.6, -235.56), z: pair(-49.7, -39.55), top: 20.6, coping: f({ thick: 0.14, reach: 0.07 }),
    levels: count(3, 1), window: f({ y: pair(1.55, 2.95), pitch: 0.8, east: pair(-42.7, -39.55), south: list(pair(-238.6, -235.56), pair(-248.2, -243.4), pair(-257.0, -252.2)) }),
    lines: list(6.1, 11.2, 14.9), line: 0.035,
    tiles: f({ thick: 0.15, every: 0.45, line: 0.03 }), bay: f({ x: pair(-255.5, -250.9), top: 3.4, back: -44.4 }),
    canopy: f({ y: 6.4, z: pair(-49.4, -39.4), reach: 1.75, thick: 0.05, ribs: 7, rib: f({ width: 0.09, drop: 0.16 }), beam: pair(6.32, 6.6) }),
  }),
  west: f({ x: -257.95, bars: list(f({ z: pair(-73.6, -58.2), levels: count(5, 1) }), f({ z: pair(-56.8, -50.4), levels: count(5, 1) }), f({ z: pair(-49.0, -40.4), levels: count(3, 1) })) }),
  roofBits: list(f({ x: pair(-236, -227), z: pair(-91, -83), y: pair(33.8, 37.2) }), f({ x: pair(-257, -250), z: pair(-70, -62), y: pair(25.7, 28.6) })),
});
