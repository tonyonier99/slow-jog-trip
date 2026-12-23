const span = (from, to) => Object.freeze([from, to]);
const spans = (...items) => Object.freeze(items.map(([from, to]) => span(from, to)));

// 見 docs/技術規範.md 第 9 節第 214 條「第二輪：深灰樓」（D01 目測；x 從東北端往西南量，z＝0 是臨路牆面、往裡為正，公尺）。
export const GREY_HALL = Object.freeze({
  length: 62,
  depth: 14,
  wall: "greyTimber",
  batten: Object.freeze({ every: 0.6, width: 0.05, out: 0.03, material: "greyBatten" }),
  glass: "glassHotelDark",
  lit: "glassHotelCurtain",
  sash: Object.freeze({ width: 0.09, deep: 0.08, every: 1.5, material: "hotelSash" }),
  ground: Object.freeze({ top: 3.3, glazed: spans([1, 6], [9, 15], [22, 30], [33, 40.5], [50.5, 61]), y: span(0.2, 2.75) }),
  skirts: Object.freeze([
    Object.freeze({ x: span(-0.9, 62.9), low: 2.8, high: 4.15, out: 1.7, back: 0.05 }),
    Object.freeze({ x: span(-0.7, 42.2), low: 5.95, high: 6.75, out: 1.1, back: 0.05 }),
  ]),
  skirt: Object.freeze({ material: "greySkirt", soffit: "greyTimber", lip: 0.16 }),
  upper: Object.freeze({ low: 3.3, top: 6.3, solid: span(0, 41.5), terrace: span(41.5, 62), setback: 3.4, windows: spans([2, 8], [11, 17], [23, 30], [33, 40]), y: span(4.3, 5.7) }),
  loft: Object.freeze({ x: span(20, 41.5), low: 6.3, top: 9.6, depth: 11, windows: spans([22, 29.5], [32, 39.5]), y: span(7.5, 8.9) }),
  deck: Object.freeze({ x: span(41.5, 62.3), y: span(6.3, 6.75), z: span(1.7, 14) }),
  parasols: Object.freeze({ xs: Object.freeze([44, 48, 52, 56, 60]), z: 1.1, foot: 3.7, pole: 2.0, rise: 0.42, half: 1.15, material: "whitewash", poleMaterial: "greyBatten" }),
  terraceWall: Object.freeze({ runs: spans([-0.5, 14], [17.5, 31], [34, 47.5], [50.5, 62]), z: -4.6, thick: 0.3, height: 0.95, material: "whitewash" }),
  plaza: Object.freeze({ x: span(-0.5, 62), z: span(-4.6, 0), lift: 0.12, material: "whitewash" }),
});
