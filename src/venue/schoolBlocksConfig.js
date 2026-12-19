// 規則見 docs/技術規範.md 第 9 節第 88、91、99、114、115 條。
const span = (from, to) => Object.freeze([from, to]);

export const BLOCK_COLORS = Object.freeze({
  libGrey: 0xc9cac5,
  brickTile: 0xb98273,
  frameWhite: 0xf3f2ee,
  glassPale: 0x8597a2,
  roofGrey: 0x80868a,
  arcBeige: 0xc6b29c,
  arcBay: 0xc47c5d,
  arcCoping: 0xb4aa9e,
  louver: 0x9a9fa2,
  louverSlat: 0x6c7276,
  pipe: 0xb4b4ae,
});

export const BLOCK_SKINS = Object.freeze({ brickTile: Object.freeze({ texture: "brick_4", meters: 0.75, gain: 1.05, normal: 2.4 }) });

export const LIBRARY_BLOCK = Object.freeze({
  storey: 3.6,
  storeys: 3,
  wall: 11.2,
  roof: Object.freeze({ out: 1.25, fascia: 0.5, rise: 1.6, thick: 0.16 }),
  brick: Object.freeze({ z: span(3.6, 9.8), out: 0.78, top: 11.2 }),
  stair: Object.freeze({ x: span(9.5, 16), z: span(0, 6.5), top: 14.4, brickFrom: 11.2, out: 0.25 }),
  bay: Object.freeze({ z: span(18.4, 25.6), out: 1.15, low: 3.4, high: 10.9, cap: Object.freeze({ out: 0.35, thick: 0.25 }), columns: 0.55 }),
  pilotis: Object.freeze({ z: span(17.6, 26.3), height: 3.4, proud: 0.02 }),
  entrance: Object.freeze({
    wall: Object.freeze({ proud: 0.02, top: 3.4 }),
    doors: Object.freeze({ u: 22, width: 2.6, height: 2.4, low: 0.02, frame: 0.1, mullion: 0.06, proud: Object.freeze([0.05, 0.06, 0.08]) }),
    lites: Object.freeze({ us: Object.freeze([19.55, 24.45]), width: 1.7, height: 2.4, low: 0.02, frame: 0.1, mullion: 0.05, proud: Object.freeze([0.05, 0.06, 0.08]) }),
    transom: Object.freeze({ low: 2.6, height: 0.5, width: 6.6 }),
  }),
  window: Object.freeze({ width: 1.45, height: 1.95, sill: 0.95, frame: 0.1, mullion: 0.07, proud: Object.freeze([0.06, 0.08, 0.1]) }),
  longEvery: 3.6,
  longInset: 2.2,
  endColumns: Object.freeze([1.8, 11.9, 15.3]),
  bayColumns: Object.freeze([20.4, 23.6]),
});

export const ARCADE_BLOCK = Object.freeze({
  height: 12.4,
  every: 4.4,
  pier: 1.5,
  out: 0.35,
  arch: Object.freeze({ top: 10.6, segments: 16, lowSegments: 8 }),
  floors: Object.freeze([0, 3.6, 7.2]),
  window: Object.freeze({ width: 1.05, height: 1.25, sill: 1.0, frame: 0.08, proud: 0.05, slats: 6, slat: 0.035 }),
  pipes: Object.freeze({ every: 3, radius: 0.09, low: 0.4, out: 0.2 }),
  endWindows: 2,
});
