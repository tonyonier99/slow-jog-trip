const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const frozen = (items) => Object.freeze(items.map((item) => Object.freeze(item)));
const blank = (x, z, inset = 0) => Object.freeze({ at: at(x, z), within: 1, wide: 0, inset });

const GROUND = 4.2;
export const BUSINESS_UPPER = 3.93;
const UPPER = BUSINESS_UPPER;
const floorOf = (n) => (n === 1 ? 0 : GROUND + UPPER * (n - 2));
const floors = (from, to) => Object.freeze(Array.from({ length: to - from + 1 }, (_, index) => floorOf(from + index)));
const ROOF = floorOf(12);
const PARAPET_TOP = ROOF + 0.68;

const DEPTH = Object.freeze({ west: 0.4, south: 0.95, east: 1.2, north: 1.2 });

const WALL = 0xdad9d3;
const BLOCK = 0xb9c4bd;
const WALL_NORTH = 0xd8dad5;
const LEDGE_NORTH = 0x7d766b;
const COOLER_NORTH = 0xe3e1d7;
const BALCONY_NORTH = 0x9c523c;
const FRAME_NORTH = 0xb9bcbc;
const WALL_BASE = 0xd9d3c6;
const NORTH_BASE = 0xd2d3d3;
const WALL_LIFT = 0.5;
const NORTH_LIFT = 1.7;
const WALL_TILE = Object.freeze({ size: pair(0.45, 0.45), joint: 0.014, grout: 0.52, tone: 0.03, offset: 0, bold: list(1.3, 0.3, 0.6) });
const BLOCK_TILE = Object.freeze({ size: pair(0.3, 0.3), joint: 0.02, grout: 2.8, tone: 0.12, offset: 0, bold: list(0.5, 0.24, 0.5) });

const WEST_STACKS = list(pair(47.8, 49.3), pair(42.4, 45.9), pair(38.1, 41.6));
const pairsAt = (centers, half) => centers.map((x) => pair(x - half, x + half));
const MID_PAIRS = pairsAt([51.8, 55.3, 58.8, 63.9, 67.5], 1.15);
const EAST_PAIRS = pairsAt([72.2, 75.8, 78.5], 1.05);
const FAR_PAIRS = pairsAt([81.7], 1.15);
const BALCONY_DOOR = pair(79.9, 84.0);
const RECESS_DOOR = pair(50.2, 59.8);

export const BUSINESS_TREES = frozen([
  { at: at(101.2, 294.4), kit: "canopy", scale: 1.0, dim: 0.5 },
  { at: at(102.4, 289.6), kit: "spread", scale: 0.78, dim: 0.62 },
  { at: at(97.6, 291.4), kit: "canopy", scale: 1.0, dim: 0.48 },
  { at: at(99.4, 279.4), kit: "spread", scale: 0.8, dim: 0.6 },
]);
export const BUSINESS_YARD = Object.freeze({
  view: 115,
  wall: Object.freeze({ centre: at(100.6, 290.7), size: list(0.4, 1.2, 1.4), look: "wallGrey" }),
  statue: Object.freeze({ centre: at(100.5, 282.2), size: list(0.9, 1.1, 0.9), step: list(1.4, 0.15, 1.4), look: "wallGrey" }),
});

export const BUSINESS_HALL = Object.freeze({
  ring: list(at(29.0, 274.5), at(32.8, 274.5), at(70.8, 272.7), at(74.3, 272.53), at(74.3, 280.4), at(84.9, 280.4), at(88.0, 280.4), at(88.7, 300.0), at(83.7, 300.0), at(83.7, 295.5), at(75.4, 295.5), at(75.4, 300.0), at(29.0, 300.0)),
  annex: Object.freeze({ name: "商學大樓東翼", ring: list(at(74.3, 272.53), at(84.5, 271.9), at(84.9, 280.4), at(74.3, 280.4)) }),
  floors: Object.freeze({ of: floorOf, range: floors, roof: ROOF, parapetTop: PARAPET_TOP }),
  wallSkin: Object.freeze({ base: WALL_BASE, tile: WALL_TILE, lift: WALL_LIFT }),
  partSkins: frozen([{ tones: list(WALL), base: WALL_BASE, tile: WALL_TILE, lift: WALL_LIFT }, { tones: list(BLOCK), base: 0x5c5c4e, tile: BLOCK_TILE, lift: 0.7 }, { tones: list(WALL_NORTH), base: NORTH_BASE, tile: WALL_TILE, lift: NORTH_LIFT }, { tones: list(LEDGE_NORTH, COOLER_NORTH, FRAME_NORTH, BALCONY_NORTH), lift: NORTH_LIFT }]),
  colors: Object.freeze({
    wall: WALL, wallNorth: WALL_NORTH, ledge: 0xa9a59b, ledgeNorth: LEDGE_NORTH, coolerNorth: COOLER_NORTH, balconyNorth: BALCONY_NORTH, rust: 0x68382d, glass: 0x3f494e, frame: 0x5c6063, paleFrame: FRAME_NORTH, recess: 0x4a4f50, deep: 0x23282b, dark: 0x1b1e20,
    blockGlass: BLOCK, blockRing: 0xa9b1a4, plant: 0x4a6b36, pipe: 0x8e8c86, steel: 0xc8cdd0, balcony: 0x824535, cooler: 0xe6e3d8, fan: 0x4b4c4a, foot: 0x7d7b75,
  }),
  tints: Object.freeze({
    south: list(0x2a3134, 0x3c4549, 0x6f7677, 0x535d62, 0x82888a),
    east: list(0x2a343a, 0x3b4a52, 0x4d5d66),
    pale: list(0xb9beb9, 0xa7aeab),
    north: list(0x5f7078, 0x7f929b, 0x465359, 0x94a4aa),
    transom: list(0x23282b, 0x343a3d, 0x4a4f50),
    ribbon: list(0x6b8896, 0x7f9caa, 0x4d6470, 0x8faab6),
    lobby: list(0x15181a, 0x1f2426, 0x2d3335),
    rail: list(0x6f9186, 0x86a898, 0x5c7f74, 0x779a8c),
  }),
  faces: Object.freeze({
    south: Object.freeze({ near: at(52.2, 300.0), axis: 0, sign: 1 }),
    west: Object.freeze({ near: at(29.0, 287.25), axis: 1, sign: 1 }),
    notch: Object.freeze({ near: at(79.55, 295.5), axis: 0, sign: 1 }),
    southEast: Object.freeze({ near: at(86.2, 300.0), axis: 0, sign: 1 }),
    east: Object.freeze({ near: at(88.35, 290.2), axis: 1, sign: -1 }),
    wing: Object.freeze({ near: at(84.7, 276.15), axis: 1, sign: -1 }),
    flank: Object.freeze({ near: at(86.45, 280.4), axis: 0, sign: -1 }),
    northEast: Object.freeze({ near: at(79.4, 272.21), axis: 0, sign: -1 }),
    north: Object.freeze({ near: at(51.8, 273.6), axis: 0, sign: -1 }),
  }),
  depth: DEPTH,
  northCut: 70.8,
  edgeWindows: list(
    blank(52.2, 300.0, DEPTH.south), blank(86.2, 300.0, DEPTH.south), blank(88.35, 290.2, DEPTH.east), blank(84.7, 276.15, DEPTH.east),
    blank(51.8, 273.6, DEPTH.north), blank(30.9, 274.5, DEPTH.north), blank(72.55, 272.62, DEPTH.north), blank(79.4, 272.21, DEPTH.north),
    blank(29.0, 287.25, DEPTH.west), blank(86.45, 280.4), blank(83.7, 297.75), blank(79.55, 295.5), blank(75.4, 297.75), blank(74.3, 276.47), blank(79.6, 280.4),
  ),
  south: Object.freeze({
    span: pair(29.0, 75.4),
    piers: Object.freeze({ span: pair(37.4, 74.95), every: 9.39, width: 0.9, out: 0.12 }),
    bays: list(pair(32.7, 36.8), pair(37.85, 46.35), pair(47.25, 55.75), pair(56.65, 65.1), pair(66.0, 74.5)),
    rustBays: 4,
    ground: Object.freeze({ y: pair(0.35, 3.15), rust: pair(0.35, 1.0) }),
    deep: Object.freeze({ levels: floors(2, 4), sill: 0.95, head: 3.3 }),
    rust: Object.freeze({ y: pair(3.5, 5.15), t: pair(-0.95, -0.4) }),
    louver: Object.freeze({ low: 2.5, thick: 0.14, out: pair(-0.95, -0.12), fins: 4, fin: 0.12 }),
    pane: Object.freeze({ t: -0.7, every: 1.1 }),
    punched: Object.freeze({ levels: floors(5, 11), sill: 0.95, head: 2.95, width: 2.7, gap: 1.7, first: 1.6 }),
    slits: Object.freeze({ span: pair(31.0, 31.9), levels: floors(3, 11), sill: 1.2, head: 1.95 }),
    coolers: Object.freeze({ size: list(1.05, 0.8, 0.45), gable: 0.6, lift: 0.15, t: 0.02, fan: Object.freeze({ radius: 0.27, shift: -0.12, count: 1, proud: 0.01, color: 0x4b4c4a }) }),
    rustCoolers: Object.freeze([list(0.14), list(0.15, 0.42, 0.55, 0.68), list(0.1, 0.28, 0.72, 0.9), list(0.08, 0.22, 0.78, 0.92)]),
    rustLift: 3.75,
    towers: Object.freeze({ at: list(68.2, 69.4, 70.6, 71.8), y: 3.55, size: list(0.9, 1.25, 0.4), fan: Object.freeze({ radius: 0.24, shift: -0.1, count: 2, proud: 0.01, color: 0x4b4c4a }) }),
    pipes: list(30.2, 46.8),
    pipe: Object.freeze({ size: 0.12, out: pair(0.0, 0.16) }),
  }),
  west: Object.freeze({
    span: pair(274.5, 300.0), t: -0.22, first: 42.6, pitch: 2.6, head: 1.05,
    rows: list("small", "small", "small", "small", "wide", "wide", "small", "small"),
    small: list(pair(276.6, 278.1), pair(280.6, 282.6), pair(287.4, 288.9), pair(292.2, 294.2)),
    wide: list(pair(276.5, 279.5), pair(280.3, 282.9), pair(287.2, 290.2), pair(291.9, 294.5)),
  }),
  notch: Object.freeze({
    span: pair(75.4, 83.7),
    wallZ: 299.95,
    beams: Object.freeze({ levels: floors(2, 11), below: 0.25, above: 1.0, depth: 0.5 }),
    drum: Object.freeze({ x: 79.55, z: 297.9, radius: 1.9, top: ROOF + 1.2, sides: 20 }),
    joints: Object.freeze({ every: 1.8, thick: 0.07, proud: 0.03 }),
    slots: list(pair(75.6, 77.4), pair(81.7, 83.5)),
    slot: Object.freeze({ levels: floors(1, 11), sill: 0.3, head: 2.9 }),
  }),
  southEast: Object.freeze({ span: pair(83.7, 88.7), window: pair(85.4, 87.2), sill: 1.4, head: 2.05, levels: floors(2, 11) }),
  east: Object.freeze({
    span: pair(280.4, 300.0),
    foot: 0.45,
    column: Object.freeze({ span: pair(284.7, 287.6), t: -0.3, cols: 3, light: 0.24, louver: Object.freeze({ levels: floors(9, 10), low: 1.35, high: 2.45 }), tiny: Object.freeze({ levels: floors(11, 11), span: pair(285.7, 286.6), low: 1.4, high: 2.2 }) }),
    slot: Object.freeze({ span: pair(291.6, 294.2), rust: floors(9, 11), rustY: pair(-0.35, 0.95), rustOut: pair(-0.1, 0.4), rail: pair(0.35, 1.15), railT: -0.35 }),
    levels: floors(2, 11), sill: 0.35, head: 3.0,
    ground: Object.freeze({ y: pair(0, 2.9), holes: list(pair(294.6, 299.05), pair(288.6, 293.0), pair(283.6, 287.0)), sills: list(pair(288.6, 293.0), pair(283.6, 287.0)), sill: 1.1 }),
    banner: Object.freeze({ span: pair(294.4, 299.7), y: pair(16.7, 31.9), t: 0.08, stops: list(0x8fa9c4, 0x6f98cf, 0x4a7fcd, 0x3f74c8, 0x3a6cc2, 0x3866bc, 0x3560b5, 0x335cb0) }),
    slits: Object.freeze({ span: pair(296.4, 297.3), levels: floors(9, 11), low: 1.6, high: 2.1 }),
  }),
  flank: pair(84.9, 88.0),
  wing: Object.freeze({
    span: pair(271.9, 280.4),
    lobby: Object.freeze({ span: pair(273.0, 279.9), y: pair(0, 4.6), post: pair(276.2, 276.7) }),
  }),
  north: Object.freeze({
    sill: 0.85, head: 2.85, transom: 0.62, pane: 1.2, bar: 0.12, t: -0.28,
    runs: frozen([
      {
        face: "north", span: pair(29.0, 49.5), top: PARAPET_TOP,
        rows: frozen([
          { levels: floors(1, 1), spans: list(pair(31.0, 48.8)) },
          { levels: floors(2, 3), spans: list(pair(30.5, 36.2), pair(36.8, 42.4), pair(43.0, 48.8)) },
          { levels: floors(4, 11), spans: WEST_STACKS },
        ]),
      },
      {
        face: "north", span: pair(49.5, 70.8), top: floorOf(8) - 0.2,
        rows: frozen([
          { levels: floors(1, 1), spans: list(pair(50.0, 69.8)) },
          { levels: floors(2, 2), spans: list(pair(50.0, 55.8), pair(56.8, 62.4), pair(63.0, 68.6)) },
          { levels: floors(3, 4), spans: list(pair(63.0, 68.6)), doors: list(RECESS_DOOR) },
          { levels: floors(5, 6), spans: Object.freeze(MID_PAIRS) },
          { levels: floors(7, 7), spans: Object.freeze(MID_PAIRS.slice(3)), doors: list(RECESS_DOOR) },
        ]),
      },
      {
        face: "northEast", span: pair(70.8, 84.38), top: floorOf(8) - 0.2,
        rows: frozen([
          { levels: floors(1, 1), spans: list(pair(71.2, 73.9), pair(74.7, 83.8)) },
          { levels: floors(2, 4), spans: list(pair(71.0, 73.9), pair(74.8, 78.4), pair(79.2, 83.6)) },
          { levels: floors(5, 5), spans: Object.freeze([...EAST_PAIRS, ...FAR_PAIRS]) },
          { levels: floors(6, 7), spans: Object.freeze(EAST_PAIRS), doors: list(BALCONY_DOOR) },
        ]),
      },
      {
        face: "north", span: pair(49.5, 74.3), bottom: floorOf(11) + 0.3, top: PARAPET_TOP,
        rows: frozen([{ levels: floors(11, 11), spans: list(pair(51.0, 56.0), pair(57.5, 62.5), pair(64.0, 66.4), pair(68.0, 73.2)) }]),
      },
    ]),
    coolers: Object.freeze({ levels: floors(2, 7), every: 3, size: list(1.0, 0.75, 0.45), drop: 0.85, t: 0.02, fan: Object.freeze({ radius: 0.2, shift: -0.1, count: 1, proud: 0.01, color: 0x8b8c88 }) }),
  }),
  balcony: Object.freeze({ fascia: 0.85, lip: 0.1, out: 1.4, rail: 1.0, railThick: 0.06, pane: 1.25, bar: 0.05, plant: 0.55, plantDepth: 0.45, divider: Object.freeze({ from: 1.0, width: 0.55, height: 2.75 }) }),
  ribbons: Object.freeze({
    levels: floors(8, 10),
    sill: 0.35, mid: 2.3, head: 3.4, t: -0.3, mullion: 1.3,
    slab: Object.freeze({ below: 0.3, above: 0.3, out: pair(-1.2, 1.0) }),
    bar: Object.freeze({ at: 2.3, thick: 0.2, out: pair(0.5, 1.0) }),
    posts: Object.freeze({ every: 4.9, width: 0.22, out: pair(-0.3, 0.6) }),
    fascia: 1.1,
    roof: Object.freeze({ below: 0.2, above: 0.75 }),
    north: pair(49.5, 85.5),
    east: pair(270.9, 280.4),
  }),
  balconies: list(
    Object.freeze({ face: "northEast", span: pair(79.3, 86.1), levels: floors(6, 7) }),
    Object.freeze({ face: "wing", span: pair(270.5, 280.4), levels: floors(6, 7) }),
    Object.freeze({ face: "north", span: pair(49.5, 60.2), levels: floors(7, 7) }),
    Object.freeze({ face: "north", span: pair(49.5, 60.2), levels: floors(3, 4), recess: true }),
  ),
  roofRail: Object.freeze({ spans: list(Object.freeze({ face: "north", span: pair(32.8, 74.3) })), height: 1.0, every: 1.6, bar: 0.05, inset: 0.3 }),
  roofKit: Object.freeze({
    plantRoom: Object.freeze({ span: pair(52.7, 64.7), y: pair(ROOF, ROOF + 3.6), out: pair(-20, -12) }),
    tanks: list(Object.freeze({ x: 70.7, t: -16 }), Object.freeze({ x: 44.7, t: -14 })),
    tank: Object.freeze({ size: Object.freeze([2.4, 1.5, 2.4]), legs: 0.7, leg: 0.14, color: 0xc3c7c9, legColor: 0x6d7072 }),
  }),
});
