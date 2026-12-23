const span = (from, to) => Object.freeze([from, to]);
const spans = (...items) => Object.freeze(items.map(([from, to]) => span(from, to)));

// 見 docs/技術規範.md 第 9 節第 171 條「第三輪：旅館主樓」（H04、H05 聯立反推；x 從東北端往西南量，公尺）。
export const COAST_HOTEL = Object.freeze({
  recess: 0.4,
  depth: 16,
  wall: "hotelWall",
  shade: "hotelShade",
  coping: Object.freeze({ thick: 0.16, out: 0.08, material: "hotelCoping" }),
  east: Object.freeze({
    x: span(0, 31.4),
    top: 14,
    piers: Object.freeze([0.28, 5.56, 12.02, 18.48, 24.94, 31.02]),
    pier: 0.76,
    rows: spans([3.11, 5.71], [6.48, 9.01], [9.78, 12.31]),
    // 最東北一跨下兩層是樓梯間：窄窗與寬窗上下錯開。
    split: Object.freeze({ at: 0.62, bar: 0.22, wide: spans([3.11, 3.75], [4.75, 7.25], [7.95, 9.01]), narrow: spans([3.11, 3.75], [4.35, 5.75], [6.48, 9.01]) }),
  }),
  tower: Object.freeze({
    x: span(31.4, 37.8),
    top: 17.94,
    out: 0.4,
    depth: 9,
    columns: spans([32.3, 35.1], [35.35, 37.3]),
    rows: spans([1.9, 3.6], [4.3, 7.0], [7.5, 10.36], [11.0, 13.66]),
    crown: Object.freeze({ x: span(32.3, 34.9), y: span(14.04, 16.05) }),
    tile: Object.freeze({ y: span(0.95, 1.85), material: "hotelTile" }),
    side: Object.freeze({ z: span(1.6, 5.2), y: span(11.9, 16.6), proud: 0.12 }),
  }),
  west: Object.freeze({
    x: span(37.8, 53.9),
    top: 11.03,
    bays: spans([38.0, 41.25], [42.0, 49.2], [50.0, 53.4]),
    rows: spans([3.1, 5.72], [6.57, 9.15]),
    stone: Object.freeze({ y: span(0, 2.36), out: 0.05, material: "hotelStone", plinth: 0.45 }),
  }),
  glass: Object.freeze(["glassHotel", "glassHotelSky", "glassHotelDark", "glassHotelTeal"]),
  curtain: "glassHotelCurtain",
  sash: Object.freeze({ width: 0.07, deep: 0.08, material: "hotelSash", transom: 0.72, low: 0.2, pane: 1.7 }),
  canopy: Object.freeze({
    x: span(39.6, 49.6),
    lift: 3.15,
    rise: 0.6,
    reach: 2.6,
    thick: 0.16,
    fascia: 0.45,
    material: "canopyTeal",
    beams: Object.freeze({ xs: Object.freeze([41.2, 44.3, 47.3]), top: 5.6, width: 0.34, thick: 0.18, material: "canopyBlue", tie: 0.09, tieMaterial: "hotelCoping" }),
  }),
  portal: Object.freeze({ x: span(44.2, 47.3), y: 2.8, bar: 0.34, out: 0.7, door: Object.freeze({ thick: 0.06, material: "porchBrown" }), material: "hotelSash" }),
  ends: Object.freeze({ inset: 1.2, sash: 2.4 }),
  back: Object.freeze({ width: 4.2, every: 6.4 }),
});
