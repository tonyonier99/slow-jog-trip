// 見 docs/技術規範.md 第 9 節第 183 條「第二輪」：外框、樓層線、各面零件的位置與尺寸（照片像素反推，屋頂 17.6 公尺）。
const pt = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);

export const SCIENCE_NAME = "理學大樓";

const C = Object.freeze({
  northEast: pt(-102.7, -31.9), northWest: pt(-166.7, -32.6), knee: pt(-178.5, -22.6), wingNorth: pt(-191.1, -20.8), wingSouth: pt(-190.4, -1),
  notch: pt(-184.6, -1), southWest: pt(-184.3, 10.1), southEast: pt(-135.6, 10.2), inner: pt(-136.8, -16.8), eastSouth: pt(-101.2, -17.5),
});

export const SCIENCE_RING = list(C.northWest, C.knee, C.wingNorth, C.wingSouth, C.notch, C.southWest, C.southEast, C.inner, C.eastSouth, C.northEast);
export const SCIENCE_TAKES = list(pt(-191.6, -21.3), pt(-190.6, -21.3), pt(-190.6, -20.3), pt(-191.6, -20.3));

// 每一面由左到右（站在外面看）的兩個端點。
export const SCIENCE_EDGES = Object.freeze({
  north: pair(C.northEast, C.northWest),
  diagonal: pair(C.northWest, C.knee),
  endWall: pair(C.knee, C.wingNorth),
  west: pair(C.wingNorth, C.wingSouth),
  notch: pair(C.wingSouth, C.notch),
  setback: pair(C.notch, C.southWest),
  south: pair(C.southWest, C.southEast),
  inner: pair(C.southEast, C.inner),
  corridor: pair(C.inner, C.eastSouth),
  east: pair(C.eastSouth, C.northEast),
});

export const SCIENCE_COLORS = Object.freeze({
  white: 0xe6ebf0, rib: 0xdfe4e8, cream: 0xebe3c9, creamShade: 0xcfc4a6, eastWall: 0xb3afa2, plinth: 0x9b9a95, concrete: 0xcfcec9, reveal: 0x4b5051, underside: 0x8f8d87,
  maroon: 0x6b3730, slot: 0x7d4a44, coping: 0x5d4238, canopy: 0x8c7664, canopyDark: 0x5c4c42, post: 0x3c2a21, frame: 0xc9ccca,
  glass: list(0x3a4244, 0x566163, 0x828b87, 0x475052, 0xa3a8a0), glassDeep: 0x181c1e, unit: 0xc9cac6, unitFan: 0x55595b, planter: 0xa7a49b, shrub: 0x35502a,
  podium: 0x9d9c97, step: 0xb5b3ad, ramp: 0xb9b8b2, steel: 0xc8cdd0, tank: 0xc3c7c9, tankLeg: 0x6d7072, roofBox: 0xdcdad3, pipe: 0xb9bdbf,
});

// 樓層線：地下半層＋四個整層，每層 3.5。head 是每層窗頂那道細白水平板的高度。
export const SCIENCE_LEVELS = Object.freeze({
  roof: 17.6,
  heads: list(5.05, 8.55, 12.05, 15.55),
  ledge: 0.12, band: 0.3, sill: 1.35, firstSill: 2.75, base: 1.95, baseHead: 1.6, coping: 0.16,
});

export const SCIENCE_BAND = Object.freeze({
  wall: 0.5, glass: 0.04, maroon: 0.3, ledge: 0.62,
  rib: Object.freeze({ width: 0.27, out: 0.78, above: 0.25 }),
  frame: Object.freeze({ width: 0.07, out: 0.03, transom: 0.68 }),
  unit: Object.freeze({ size: Object.freeze([0.75, 0.55, 0.35]), every: 3, fan: 0.4 }),
});

export const SCIENCE_FACES = Object.freeze({
  north: Object.freeze({ ribs: pair(0.55, 63.45), bays: 21, panes: 3, units: true, crown: SCIENCE_COLORS.cream }),
  south: Object.freeze({ ribs: pair(3.9, 46.9), bays: 14, panes: 3, units: true, fins: Object.freeze({ span: pair(0, 3.4), count: 6, width: 0.16, out: 0.85 }) }),
  notch: Object.freeze({ ribs: pair(0.2, 5.6), bays: 2, panes: 2 }),
  setback: Object.freeze({ ribs: pair(0.2, 10.9), bays: 4, panes: 2 }),
  inner: Object.freeze({ ribs: pair(0.2, 26.8), bays: 9, panes: 2 }),
  corridor: Object.freeze({ posts: 7.1, out: 1.5, slab: 0.25, rail: 1.05, post: 0.35 }),
  east: Object.freeze({ plinth: 2.6, windows: list(pair(1.5, 2.3), pair(2.9, 3.9)), height: 2.0, sill: 0.2 }),
});

export const SCIENCE_DIAGONAL = Object.freeze({
  recess: 0.85, blank: 6.3, end: 15.3, posts: list(9.1, 12.85), post: 0.42, sill: 0.95, beam: 0.25,
  floors: list(5.9, 9.4, 12.9), top: 16.2,
  door: Object.freeze({ head: 2.9, bays: list(pair(6.4, 8.8), pair(9.4, 12.6), pair(13.1, 15.2)), leaf: 0.9, top: 4.9 }),
});

export const SCIENCE_CANOPY = Object.freeze({ from: 3.4, out: 3.1, past: 4.6, y: pair(4.9, 5.95), lip: 5.35, tuck: 0.45, posts: list(5.6, 14.6), post: 0.38, postOut: 2.5 });

export const SCIENCE_SLOT = Object.freeze({ wall: 0.4, span: pair(7.35, 8.5), window: 1.9, pipe: 0.09 });

export const SCIENCE_WEST = Object.freeze({
  ribs: pair(0.17, 19.6), bays: 6, rib: Object.freeze({ width: 0.4, out: 1.0 }),
  upper: 0.95, floor: 5.55,
  main: Object.freeze({ head: 5.25, sill: 3.3, lip: 2.55, window: 0.5, back: 0.05 }),
  strip: Object.freeze({ maroon: pair(2.1, 2.5), beam: pair(1.65, 2.1), out: 0.85 }),
  boxes: Object.freeze({ rows: list(7.05, 10.55, 14.05), height: 2.55, shift: list(0, -0.2, 0.35), perBay: 2, open: 0.98, blade: 0.08, out: 1.4, back: 0.92, lip: 0.16, under: 0.45, edge: 0.55 }),
  hung: Object.freeze({ size: Object.freeze([0.62, 0.46]), out: pair(1.1, 1.85), at: list(0, 5, 9, 14, 16, 19, 23, 25, 28, 34) }),
  ground: Object.freeze({ size: Object.freeze([0.85, 0.7]), out: pair(0.9, 1.25), y: 2.55, at: list(0.95, 1.95, 10.1, 11.1, 12.1, 13.4, 14.4, 15.4) }),
  pipes: Object.freeze({ at: list(16.2, 19.55), size: 0.3, out: pair(0.95, 1.35) }),
});

export const SCIENCE_PLANTER = Object.freeze({ out: pair(2.6, 3.3), span: pair(-1.8, 18.5), height: 0.6, back: 0.12, shrub: 0.6, bushes: list(1.8, 5.4, 9.2, 12.8, 15.8), bush: 1.5 });

export const SCIENCE_PARTS = Object.freeze({
  podium: Object.freeze({ height: 0.45, depth: 3.2, half: 5.2, cheek: 0.5, center: 5.4, block: Object.freeze({ span: pair(0.6, 4.6), depth: 2.4, height: 0.95 }) }),
  steps: Object.freeze({ count: 3, rise: 0.15, run: 0.34 }),
  ramp: Object.freeze({ from: 1.0, to: 11.5, inset: 1.05, width: 1.5, rail: 0.9 }),
  hedge: Object.freeze({ span: pair(4.4, 11.9), out: pair(0.42, 0.95), height: 1.0 }),
  tank: Object.freeze({ size: pair(2.4, 1.5), legs: 0.7, leg: 0.14 }),
  roofBox: Object.freeze({ span: pair(24.8, 30.8), height: 2.0, depth: pair(-9, -2.5) }),
});

// 每一面零件最外緣離牆多遠：走路擋在這條線上，不會走進壁柱與騎樓肋柱裡。
export const SCIENCE_FRONTS = Object.freeze({ north: 0.5, diagonal: 0.7, endWall: 0.2, west: 0.8, south: 0.6, setback: 0.5, inner: 0.5, corridor: 1.2 });

export const SCIENCE_TANKS = Object.freeze({ near: pt(-134.7, -32.2), at: list(4, -20), t: -6 });

// 見 docs/技術規範.md 第 9 節第 183 條「理學零件提亮」。
export const SCIENCE_LIFT = Object.freeze({ tones: list(SCIENCE_COLORS.white, SCIENCE_COLORS.rib, SCIENCE_COLORS.cream, SCIENCE_COLORS.creamShade), lift: 1.6 });
