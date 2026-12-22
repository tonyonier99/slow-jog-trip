// 見 docs/技術規範.md 第 9 節第 177 條「育樂館專屬建模」（尺寸來自第三輪的反推機位）。
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const numbers = (...items) => Object.freeze(items);
const paint = (tint, roughness = 0.78) => Object.freeze({ tint, roughness, metalness: 0 });
const glass = (tint) => Object.freeze({ tint, roughness: 0.28, metalness: 0.3 });
const textured = (texture, tint, meters, roughness = 0.88) => Object.freeze({ texture, tint, meters, roughness, metalness: 0 });

const WIDE = 55.9;
const DEEP = 76.06;
const SPLIT = 52.4;
const HALL = pair(9.4, 41.6);
const HALL_NORTH = 2.8;
const HALL_SOUTH = 47.5;
const WALL_NORTH = 2.6;
const GROUND_BACK = 1.5;
const UPPER_BACK = 2.2;
const WING_TOP = 6.9;
const SOUTH_BACK = 2;
const FLOOR = 3.5;
const TOP = 12;

const LONG_JOINTS = numbers(2.77, 8.01, 13.25, 18.49, 23.73, 28.97, 34.21, 39.45, 44.69, 49.93);
const SOUTH_JOINTS = numbers(55.59, 60.33, 65.07, 69.81, 74.55);
const NORTH_JOINTS = numbers(5.08, 10.16, 15.25, 20.33, 25.41, 30.49, 35.57, 40.66, 45.74, 50.82);

export const REC_HALL = Object.freeze({
  names: Object.freeze(["育樂館", "育樂館北段", "育樂館南段"]),
  spot: Object.freeze({ at: pair(-261.6, 26.7), yaw: 0.03934 }),
  size: pair(WIDE, DEEP),
  looks: Object.freeze({
    recMetal: textured("white_stucco_02", 0xf4f2fc, 2.5),
    recSeam: textured("white_stucco_02", 0xe6e5f0, 2.5),
    recWall: textured("white_stucco_02", 0xbdbab0, 2.5),
    recBlock: textured("white_stucco_02", 0xd6d5cf, 2.5),
    recNook: textured("white_stucco_02", 0x8f968e, 2.5),
    recBark: textured("bark_014", 0x93a0ad, 1.1, 0.95),
    recCream: textured("white_stucco_02", 0xb5a98f, 2.5),
    recRoom: textured("white_stucco_02", 0x9a9689, 2.5),
    recBrick: textured("brick_4", 0xd3a08f, 1.6),
    recPave: textured("concrete_pavers", 0xb4b6c0, 1.6, 0.92),
    recDeck: textured("concrete_pavers", 0xdcdce0, 2.4, 0.92),
    recMesh: textured("corrugated_iron", 0xe4e6f0, 0.9, 0.6),
    recBand: textured("corrugated_iron", 0xdfe3ea, 0.9, 0.6),
    recBandEast: textured("corrugated_iron", 0x4d5754, 0.9, 0.6),
    recBlue: textured("corrugated_iron", 0x86a9ba, 1.8, 0.6),
    recHaze: textured("corrugated_iron", 0xa9b8b4, 1.8, 0.6),
    recRoof: textured("corrugated_iron", 0xd6d2c2, 2.2, 0.6),
    recBed: textured("leafy_grass", 0x7d8450, 2.2, 0.95),
    recFin: paint(0xdfe3e6),
    recWhite: paint(0xc9cac5),
    recEave: paint(0x51585d),
    recSoffit: paint(0x4c4a45),
    recSteel: paint(0x8d959b),
    recDark: paint(0x262b2d),
    recTile: paint(0x47443f),
    recOrange: paint(0xa04f2e),
    recRed: paint(0xa63a45),
    recWood: paint(0xb99a6c),
    recFrame: paint(0xb3a682),
    recDoor: paint(0x4c6054),
    recShutter: paint(0x9c9d9a),
    recBoard: paint(0xc3d3d8),
    recConcrete: paint(0x8f8e87),
    recCurb: paint(0x5a5954),
    recPier: paint(0x7d8782),
    recStone: paint(0x55575a),
    recSoil: paint(0x5a4a3a),
    recGlass: glass(0x3f4a4c),
    recTeal: glass(0x2c403e),
  }),
  shadeless: Object.freeze(["recPave", "recDeck", "recBed", "recSoil", "recTile", "recFrame", "recGlass", "recTeal", "recBoard"]),
  masses: list(
    { x: HALL, z: pair(HALL_NORTH, HALL_SOUTH), y: pair(0, TOP), look: "recMetal" },
    { x: HALL, z: pair(HALL_SOUTH, SPLIT), y: pair(0, 11.2), look: "recHaze" },
    { x: HALL, z: pair(WALL_NORTH, HALL_NORTH), y: pair(0, 5.4), look: "recWall" },
    { x: pair(SOUTH_BACK, WIDE - SOUTH_BACK), z: pair(SPLIT, DEEP), y: pair(0, TOP), look: "recRoom" },
    { x: pair(GROUND_BACK, HALL[0]), z: pair(WALL_NORTH, SPLIT), y: pair(0, FLOOR), look: "recWall" },
    { x: pair(UPPER_BACK, HALL[0]), z: pair(WALL_NORTH, SPLIT), y: pair(FLOOR, WING_TOP), look: "recCream" },
    { x: pair(HALL[1], WIDE - GROUND_BACK), z: pair(WALL_NORTH, SPLIT), y: pair(0, FLOOR), look: "recWall" },
    { x: pair(HALL[1], WIDE - UPPER_BACK), z: pair(WALL_NORTH, SPLIT), y: pair(FLOOR, WING_TOP), look: "recCream" },
  ),
  heads: Object.freeze({ z: pair(0.6, WALL_NORTH + 0.4), low: 5.6, outer: 8.1, inner: 9.1, look: "recBlue" }),
  hallRoof: Object.freeze({ x: HALL, z: pair(HALL_NORTH, HALL_SOUTH), eave: TOP, rise: 2.2, over: 0.6, thick: 0.22, fascia: 0.32 }),
  haze: Object.freeze({ y: pair(10, 11.75), out: 0.06, mullion: 0.1, every: 5.24 }),
  hallRail: Object.freeze({ z: pair(HALL_SOUTH, SPLIT), y: pair(11.2, 12.4), every: 0.4, bar: 0.04 }),
  band: Object.freeze({ thick: 0.12, fin: 0.22, proud: 0.07, cap: 0.07, spill: 0.06 }),
  galleries: list(
    { face: "north", span: pair(0, WIDE), y: pair(3.4, 5.35), lean: 0.3, joints: NORTH_JOINTS, look: "recMesh" },
    { face: "west", span: pair(0, DEEP), y: pair(3.4, 5.35), lean: 0.3, joints: numbers(...LONG_JOINTS, ...SOUTH_JOINTS), look: "recBand" },
    { face: "east", span: pair(0, DEEP), y: pair(3.4, 5.35), lean: 0.3, joints: numbers(...LONG_JOINTS, ...SOUTH_JOINTS), look: "recBandEast" },
    { face: "west", span: pair(SPLIT, DEEP), y: pair(7.35, 9.3), lean: 0.08, joints: SOUTH_JOINTS, look: "recBand" },
    { face: "east", span: pair(SPLIT, DEEP), y: pair(7.35, 9.3), lean: 0.08, joints: SOUTH_JOINTS, look: "recBandEast" },
  ),
  decks: list(
    { face: "north", s: pair(0, WIDE), y: pair(3.2, 3.42), t: pair(-WALL_NORTH, 0.1) },
    { face: "west", s: pair(WALL_NORTH, DEEP), y: pair(3.25, FLOOR), t: pair(-UPPER_BACK, 0.12) },
    { face: "east", s: pair(WALL_NORTH, DEEP), y: pair(3.25, FLOOR), t: pair(-UPPER_BACK, 0.12) },
    { face: "west", s: pair(SPLIT, DEEP), y: pair(7.2, 7.45), t: pair(-UPPER_BACK, 0.12) },
    { face: "east", s: pair(SPLIT, DEEP), y: pair(7.2, 7.45), t: pair(-UPPER_BACK, 0.12) },
  ),
  beams: Object.freeze({ north: Object.freeze({ y: pair(3.02, 3.2), t: numbers(-0.55, -1.9), thick: 0.16 }) }),
  eave: Object.freeze({
    s: pair(0, 53.1),
    profile: list([-0.5, 6.95], [2.4, 7.72], [2.4, 8.2], [-0.5, 7.2]),
    inner: Object.freeze({ t: -1.2, y: pair(WING_TOP, 7.05), rise: 2.1 }),
    beam: Object.freeze({ y: pair(6.55, WING_TOP), t: pair(-1.4, -1.2) }),
    rafter: Object.freeze({ every: 1.31, wide: 0.09, y: pair(6.98, 7.1) }),
  }),
  posts: Object.freeze({ radius: 0.085, t: 0.75, top: 7.25, at: numbers(3.3, 6.6, 10, 13.4, 16.7, 20, 23.3, 27.9, 31.3, 34.9, 39.8, 43.1, 46.5, 50.1, 53.9, 57.6) }),
  north: Object.freeze({
    back: WALL_NORTH,
    blocks: list(
      { from: 29, foot: 30.95, far: 34.4, z: pair(1.2, WALL_NORTH) },
      { from: 22.05, foot: 20.2, far: 16.4, z: pair(1.2, WALL_NORTH) },
    ),
    block: Object.freeze({ steps: 14, top: 2.95, head: 3.3 }),
    ground: list(
      { kind: "shop", x: pair(0.8, 5.2) },
      { kind: "shop", x: pair(6, 11.6) },
      { kind: "grid", x: pair(12.6, 15.6), door: 0.8 },
      { kind: "vent", x: 19.6 },
      { kind: "vent", x: 22.95 },
      { kind: "pipe", x: 25.4 },
      { kind: "vent", x: 27.7 },
      { kind: "vent", x: 33.2 },
      { kind: "grid", x: pair(35.7, 38.8), door: 0.8 },
      { kind: "shop", x: pair(41.4, 46.6) },
      { kind: "shop", x: pair(47.6, 54.6) },
    ),
    sideDoor: Object.freeze({ x: 22.05, z: pair(1.45, 2.45), top: 2.05 }),
    skirting: 0.14,
    shop: Object.freeze({ glass: pair(0.12, 2.4), sign: pair(2.45, 2.95), out: 0.4, mullion: 1.45, bar: 0.09, ledge: 0.9 }),
    grid: Object.freeze({ apron: pair(0.12, 1.05), y: pair(1.05, 2.95), cols: 4, head: 2.35, bar: 0.07 }),
    vent: Object.freeze({ y: pair(0.62, 1.02), size: 0.5 }),
    pipe: Object.freeze({ gap: 0.2, thick: 0.08 }),
    columns: Object.freeze({ x: numbers(5.6, 12.1, 40.66, 47.1), z: 1.5, size: 0.42 }),
    post: Object.freeze({ x: 17.6, z: 1.45, size: 0.12 }),
    upper: Object.freeze({ seams: numbers(15.05, 20.13, 25.22, 30.3, 35.38), wide: 0.5, line: 0.07, window: Object.freeze({ x: pair(36, 40.4), y: pair(5.4, 7), every: 0.75, bar: 0.05, louvre: 0.27 }), pipes: numbers(40.9, 41.35, 9.75), pipe: 0.13 }),
  }),
  west: Object.freeze({
    back: -GROUND_BACK,
    ground: list(
      { kind: "window", s: pair(3.2, 6.4) }, { kind: "door", s: pair(6.9, 7.9) }, { kind: "window", s: pair(8.4, 11.6) }, { kind: "window", s: pair(12.2, 15.2) },
      { kind: "door", s: pair(15.7, 16.7) }, { kind: "window", s: pair(17.2, 21.4) }, { kind: "door", s: pair(22, 23.2) }, { kind: "window", s: pair(23.8, 27.4) },
      { kind: "window", s: pair(28, 31.2) }, { kind: "window", s: pair(31.8, 34.7) }, { kind: "entrance", s: pair(35.6, 38.9) }, { kind: "shutter", s: pair(39.8, 42.2) },
      { kind: "brick", s: pair(42.7, 47.2) }, { kind: "door", s: pair(47.5, 48.6) }, { kind: "brick", s: pair(48.7, 49.3) }, { kind: "doors", s: pair(49.5, 52.6) },
      { kind: "window", s: pair(53.4, 57) }, { kind: "door", s: pair(57.8, 58.8) }, { kind: "shutter", s: pair(59.3, 63.3) }, { kind: "window", s: pair(65, 69) },
    ),
    window: Object.freeze({ dado: pair(0.1, 0.95), y: pair(0.95, 2.7), every: 1.05, bar: 0.08, head: 2.05 }),
    door: Object.freeze({ top: 2.15, light: pair(2.2, 2.7) }),
    entrance: Object.freeze({ side: 0.75, top: 2.15, head: 2.75, block: 0.3 }),
    shutter: Object.freeze({ y: pair(0.12, 2.55), every: 0.3, bar: 0.03 }),
    skirting: 0.12,
    boards: list({ s: pair(27.95, 31.25), look: "recBoard" }, { s: pair(43.15, 46.45), look: "recBoard" }, { s: pair(53.95, 57.55), look: "recBoard" }, { s: pair(13.45, 16.65), look: "recBoard" }),
    board: Object.freeze({ y: pair(1.05, 2.55), t: pair(0.68, 0.8), rim: 0.07 }),
  }),
  upper: Object.freeze({
    back: -UPPER_BACK,
    span: pair(3, SPLIT - 0.3),
    bay: 5.24,
    window: Object.freeze({ inset: pair(0.25, 0.8), y: pair(4.45, 6.4), every: 0.86, bar: 0.07, head: 5.75 }),
    pier: Object.freeze({ wide: 0.4, out: 0.15 }),
    unit: Object.freeze({ at: 4.8, size: 0.7, y: pair(5.75, 6.25), out: 0.4 }),
  }),
  east: Object.freeze({ back: -GROUND_BACK, span: pair(3, DEEP - 2), glass: pair(0.15, 2.9), every: 2.62, bar: 0.08, transom: 1.15, pier: Object.freeze({ wide: 0.75, top: 1.75, out: 0.5 }) }),
  south: Object.freeze({
    span: pair(SPLIT, DEEP),
    back: -SOUTH_BACK,
    fascia: Object.freeze({ y: pair(11.05, 12.1), lip: 0.14 }),
    column: Object.freeze({ wide: 0.34, deep: 0.45, y: numbers(7.45, 11.1) }),
    levels: list({ window: pair(4.45, 6.3), pier: pair(FLOOR, 7.2) }, { window: pair(8.35, 10.3), pier: pair(7.45, 11.1) }),
    pierShift: 1.5,
    pierWide: 0.55,
    window: Object.freeze({ inset: pair(0.5, 2.1), every: 0.9, bar: 0.06 }),
    door: pair(3.15, 4.05),
    endWall: 0.3,
    roof: Object.freeze({ y: pair(TOP, 12.15), over: 0.1 }),
  }),
  westStair: Object.freeze({ t: pair(0.45, 1.75), s: pair(64.3, 71.5), top: FLOOR, steps: 20, stringer: 0.28, rail: 1.0, rails: 4, landing: pair(71.5, 73.4), screen: 1.1, leg: 0.25 }),
  plain: Object.freeze({ levels: numbers(0, 3.9, 7.75), window: pair(1.0, 2.7), every: 3.16, wide: 1.9 }),
  pave: Object.freeze({ x: pair(-0.5, WIDE + 0.5), z: pair(-5.6, -0.9), lift: 0.035 }),
  deck: Object.freeze({ lift: 0.05, tile: 0.34, rings: list({ x: pair(-4, WIDE + 0.5), z: pair(-0.9, WALL_NORTH) }, { x: pair(-4, GROUND_BACK), z: pair(WALL_NORTH, SPLIT) }, { x: pair(-4, SOUTH_BACK), z: pair(SPLIT, DEEP) }, { x: pair(WIDE - GROUND_BACK, WIDE + 2.4), z: pair(WALL_NORTH, SPLIT) }) }),
  beds: Object.freeze({
    t: pair(4, 10.6),
    curb: 0.32,
    height: 0.4,
    fill: 0.3,
    runs: list({ s: pair(-3.6, 1.7) }, { s: pair(4.9, 34.8) }, { s: pair(38.7, 55) }, { s: pair(65, 79.6) }),
  }),
  bedTrees: list(
    { s: -1.4, t: 7.6, kit: "banyan", scale: 1.35, dim: 0.6 },
    { s: 9.1, t: 7.4, kit: "canopy", scale: 1.1, dim: 0.78 },
    { s: 19.5, t: 7.6, kit: "canopy", scale: 0.95, squash: 1.25, dim: 0.85 },
    { s: 28.7, t: 7.8, kit: "canopy", scale: 0.68, squash: 1.2, dim: 0.85 },
    { s: 44.5, t: 8.8, kit: "round", scale: 1.75, squash: 1.12, dim: 0.46 },
    { s: 44.8, t: 9, kit: "round", scale: 1.6, squash: 1.25, dim: 0.42 },
    { s: 68.8, t: 8.6, kit: "round", scale: 1.45, squash: 1.6, dim: 0.46 },
    { s: 69.4, t: 8.9, kit: "round", scale: 1.3, squash: 1.7, dim: 0.42 },
    { s: 77.6, t: 8.8, kit: "canopy", scale: 0.75, squash: 1.35, dim: 0.95 },
  ),
  pots: list({ at: pair(29.4, -1.9), radius: 0.36, height: 0.72 }, { at: pair(21.2, -2.2), radius: 0.72, height: 0.6 }, { at: pair(49.6, -2.2), radius: 0.72, height: 0.6 }),
  pot: Object.freeze({ rim: 0.05, sides: 14, shrub: Object.freeze({ scale: 0.5, lift: 0.5, length: 0.4 }), stop: 0.25 }),
  rings: Object.freeze({ trees: list({ at: pair(-197.3, 35.4) }, { at: pair(-197.6, 43.7) }, { at: pair(-197.6, 52) }, { at: pair(-197.6, 60) }, { at: pair(-197, 68.4) }), kit: "banyan", scales: numbers(1.75, 1.9, 1.85, 1.9, 2.0), dim: 0.42, radius: 2.8, thick: 0.38, height: 0.42, sides: 28 }),
  roots: Object.freeze({ profile: list([2.05, 0.3], [1.5, 0.75], [1.2, 1.5], [1.04, 2.8], [0.98, 4.4], [0.96, 6], [0.88, 7.4], [0.5, 8.8]), sides: 42, folds: list([7, 0.09], [13, 0.08]), turn: 1.3, limb: Object.freeze({ tree: 4, from: Object.freeze([0, 2.1, 0.6]), to: Object.freeze([0.6, 7.6, 6.2]), radius: pair(0.42, 0.3), sides: 10 }) }),
});
