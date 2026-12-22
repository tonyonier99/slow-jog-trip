// 規則見 docs/技術規範.md 第 9 節第 180 條「東面第三輪」：只放數字。s 以 near 為 0、往北為正；t 從圖資東牆往外；y 是實際公尺。
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items);
const f = (spec) => Object.freeze(spec);

export const LIB_EAST_COLORS = f({
  brick: 0xb0604b, wallBrick: 0xb8583b, stepBrick: 0x7d4d42, coping: 0xd2b3a0, beige: 0xc6a678, beigeEdge: 0x8a7758,
  sky: list(0xc9d8e2, 0xb3c5d1, 0xd8e2e8, 0x93a9b8), sideGlass: 0x6b828f, room: list(0x36434a, 0x45545b, 0x6d7a7d), transomGlass: 0x1d262b,
  mullion: 0x7d919d, frame: 0xcfd3d2, base: 0x8b918d, baseShade: 0x5f6562, shutter: 0x7c8984, sign: 0xe2e0da,
  louver: 0x98a2a5, louverShade: 0x6c777b, soffit: 0x3b3431, door: 0x2f373c, doorLeaf: 0xa9b7ba, paleStep: 0xc8c5bd, rail: 0xc8cdd0,
});

export const LIB_EAST = f({
  near: pair(1, 250),
  wallX: 0.55,
  face: 2.0,
  depth: -12,
  bodyTop: 15.0,
  top: 19.6,
  wings: list(pair(-27.05, -2.6), pair(1.4, 28.8)),
  proud: f({ glass: 0.1, beige: 0.2, brick: 0.42, mullion: 0.16 }),
  base: f({ top: 3.5, lip: 0.35 }),
  ribbons: list(
    f({ glass: pair(8.1, 10.3), beige: pair(7.3, 8.1) }),
    f({ glass: pair(11.9, 14.15), beige: pair(10.3, 11.9) }),
    f({ glass: pair(15.8, 17.9), beige: pair(14.15, 15.8) }),
  ),
  parapet: f({ y: pair(17.9, 19.6), cap: 0.09, reach: 0.3 }),
  pane: f({ pitch: 1.25, bar: 0.05, seed: 7 }),
  brick: list(
    f({ span: pair(-27.05, -2.6), y: pair(3.5, 7.3), win: pair(4.6, 6.75) }),
    f({ span: pair(1.4, 28.0), y: pair(3.5, 7.3), win: pair(4.6, 6.75) }),
    f({ span: pair(-27.05, -7.5), y: pair(7.3, 11.0), win: pair(8.1, 10.25) }),
    f({ span: pair(6.4, 28.0), y: pair(7.3, 11.0), win: pair(8.1, 10.25) }),
    f({ span: pair(16.0, 28.0), y: pair(11.0, 14.9), win: pair(12.0, 14.15) }),
  ),
  window: f({ pitch: 2.3, pier: 0.56, transom: 0.62, bar: 0.07, back: 0.05, sill: f({ height: 0.1, reach: 0.07 }) }),
  gap: f({ s: pair(-2.6, 1.4), back: pair(-2.6, -0.3), t: 0.1, top: 19.2, cols: 2, sideCols: 2, rows: 12, bar: 0.05 }),
  roofBoxes: list(pair(-14.7, -4.3), pair(1.8, 12.0)),
  roofBox: f({ t: pair(-7, 0.9), height: 2.5, slats: 7, slat: 0.16, reach: 0.08 }),
  stack: f({ s: pair(-3.9, -3.2), t: pair(0.2, 0.9), height: 2.2 }),
  shutter: f({ s: pair(-21.3, -16.5), top: 3.05, ribs: 11, frame: 0.25 }),
  sign: f({ s: pair(-14.4, -12.2), y: pair(2.35, 3.05) }),
  porch: f({
    s: pair(-3.5, 2.2), t: pair(2.0, 5.0), floor: 3.4, pier: 0.85, lintel: 6.5, backPier: 0.6,
    arch: list(pair(-1, 7.2), pair(-0.72, 7.85), pair(-0.38, 8.42), pair(0, 8.75), pair(0.38, 8.42), pair(0.72, 7.85), pair(1, 7.2)),
    eave: f({ reach: 0.18, thick: 0.16 }),
    door: f({ s: pair(-2.6, 1.3), top: 6.3, leaf: 5.7, cols: 6 }),
  }),
  landing: f({ s: pair(-1.6, 0.1), t: pair(5.0, 6.8) }),
  ramp: f({ s: pair(-15.6, -1.6), t: pair(5.2, 6.8) }),
  wall: f({ t: pair(6.8, 7.12), profile: list(pair(-14.8, 0.95), pair(-1.6, 3.55), pair(-0.1, 3.62)), cap: f({ thick: 0.09, reach: 0.07 }) }),
  stair: f({ count: 18, run: 0.27, from: 5.0, left: pair(0.1, 1.5), right: pair(2.6, 2.4), pale: 2, paleSpan: pair(-0.2, 7.2), paleRun: 0.45 }),
  cheek: f({ parts: 9, width: 0.34, lift: pair(0.75, 0.55), cap: 0.09, tail: pair(1.6, -1.95) }),
  planters: list(f({ s: pair(-27.05, -19.6), t: pair(4.2, 7.4) }), f({ s: pair(6.6, 28.8), t: pair(4.2, 7.4) }), f({ s: pair(-14.6, -3.6), t: pair(2.5, 5.1) })),
  planter: f({ height: 0.9, cap: 0.08, reach: 0.06, wall: 0.3, soil: 0.12 }),
  hedge: f({ inset: 0.65, scale: 0.72, end: 0.5 }),
  trees: list(
    f({ s: -20.4, t: 6.1, kit: "banyan", scale: 1.75, squash: 0.85, dim: 0.62 }),
    f({ s: -10.4, t: 3.8, kit: "round", scale: 1.05, squash: 0.85, dim: 0.7 }),
    f({ s: 9.9, t: 5.6, kit: "round", scale: 1.1, squash: 1.35, dim: 0.62 }),
    f({ s: 18.6, t: 5.8, kit: "banyan", scale: 1.3, squash: 0.75, dim: 0.62 }),
    f({ s: 26.4, t: 5.6, kit: "banyan", scale: 1.5, squash: 0.75, dim: 0.58 }),
  ),
});
