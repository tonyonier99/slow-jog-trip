const span = (from, to) => Object.freeze([from, to]);
const spans = (...items) => Object.freeze(items.map(([from, to]) => span(from, to)));

export const GREY_HALL = Object.freeze({
  length: 24.5,
  depth: 19.8,
  wall: "greyTimber",
  batten: Object.freeze({ every: 0.6, width: 0.05, out: 0.03, material: "greyBatten" }),
  glass: "glassHotelDark",
  lit: "glassHotelCurtain",
  sash: Object.freeze({ width: 0.09, deep: 0.08, every: 1.5, material: "hotelSash" }),
  ground: Object.freeze({ top: 3.3, glazed: spans([5.2, 13.5], [14.2, 23.2]), y: span(0.2, 2.75) }),
  skirts: Object.freeze([
    Object.freeze({ x: span(-0.9, 25.4), low: 3.1, high: 4.15, out: 1.9, back: 0.05 }),
  ]),
  skirt: Object.freeze({ material: "greySkirt", soffit: "greyTimber", lip: 0.16 }),
  upper: Object.freeze({ low: 3.3, top: 6.3, terrace: span(0, 24.5), setback: 9.8, wing: Object.freeze({ x: span(2.2, 17), z: span(3.2, 9.8) }) }),
  loft: Object.freeze({ x: span(0, 15), z: span(9.8, 19.8), low: 6.3, top: 9.6, windows: spans([3.5, 6], [9, 11.5]), y: span(7.5, 8.9) }),
  lane: Object.freeze({
    glass: Object.freeze({ s: span(0.5, 9.4), y: span(0.15, 2.95) }),
    walls: spans([3.6, 4.5]),
    terrace: Object.freeze({ s: span(3.2, 9.6), y: span(4.25, 6.1) }),
    windows: Object.freeze([Object.freeze({ s: span(12, 13.4), y: span(4.6, 5.8) }), Object.freeze({ s: span(11.4, 14), y: span(7.6, 8.7) })]),
    frame: Object.freeze({ s: span(10.4, 16.4), y: span(6.9, 9.3), thick: 0.22, out: 0.24 }),
    piers: Object.freeze([10, 17.2]),
    pier: Object.freeze({ width: 0.7, out: 0.18, y: span(0, 9.6) }),
    sash: "hallWhite",
    skirts: Object.freeze([Object.freeze({ s: span(-0.4, 19.8), low: 3.1, high: 3.95, out: 0.95, back: 0.05 }), Object.freeze({ s: span(9.6, 19.8), low: 6.25, high: 6.95, out: 0.7, back: 0.05 })]),
  }),
  deck: Object.freeze({ x: span(-0.2, 24.7), y: span(6.3, 6.5), z: span(2.2, 19.9) }),
  parasols: Object.freeze({ xs: Object.freeze([7.5, 11.5, 15.5]), z: -2.4, foot: 0.12, pole: 2.1, rise: 0.42, half: 1.15, material: "whitewash", poleMaterial: "greyBatten" }),
  terraceWall: Object.freeze({ runs: spans([1.5, 24.5]), z: -3.9, thick: 0.3, height: 0.5, material: "whitewash" }),
  plaza: Object.freeze({ x: span(0, 24.5), z: span(-3.9, 0), lift: 0.12, material: "whitewash" }),
});
