const span = (from, to) => Object.freeze([from, to]);
const spans = (...items) => Object.freeze(items.map((item) => span(...item)));

const FLAT_ROWS = Object.freeze([
  Object.freeze({ glass: span(9.39, 10.96), panel: span(8.31, 9.29) }),
  Object.freeze({ glass: span(5.11, 6.64), panel: span(3.99, 5.01) }),
  Object.freeze({ glass: span(0.9, 2.46), panel: null }),
]);
const FIN_ROWS = spans([8.6, 11], [4.2, 6.74], [0.7, 2.6]);

export const LIBRARY_BLOCK = Object.freeze({
  wall: 11.5,
  roof: Object.freeze({ out: 1.35, fascia: 0.38, rise: 1.6, soffit: "hallSoffit" }),
  window: Object.freeze({ frame: 0.09, bar: 0.06, proud: Object.freeze([0.05, 0.07, 0.1]) }),
  porch: Object.freeze({ x: 8.45, z: 8.4, high: 3.3, floor: 0.1, pier: Object.freeze({ at: Object.freeze([7.75, 0.5]), size: 0.55 }), column: Object.freeze({ at: Object.freeze([0.75, 6]), radius: 0.32 }) }),
  corner: Object.freeze({ road: span(0, 3.85), gate: span(0, 3.5), top: 11.4, proud: span(-0.35, 0.12) }),
  bay: Object.freeze({ u: span(4.55, 8.45), y: span(3.3, 11.45), out: 0.45, window: Object.freeze({ at: 6.4, width: 2.35, rows: spans([4.55, 7.3], [8.7, 11.1]) }), pipes: Object.freeze([Object.freeze({ u: 4.25, y: span(3.2, 11.3) }), Object.freeze({ u: 4.78, y: span(4.05, 11.3) })]) }),
  tower: Object.freeze({
    x: span(9.3, 17.05), z: span(-0.25, 10), top: 15.7, cap: 0.18,
    sides: spans([8.45, 9.3], [17.05, 17.9]), sideTop: 15.4, slit: Object.freeze({ z: span(2.6, 3.7), y: span(12.2, 14.6) }),
    window: Object.freeze({ at: 11.45, width: 2.5, rows: spans([4.1, 5.75], [8.3, 9.95], [12.4, 14]) }), hood: Object.freeze({ thick: 0.12, out: 0.32 }),
    panels: Object.freeze({ u: span(13.4, 15.7), rows: spans([10.2, 10.9], [14.2, 14.9]) }), duct: Object.freeze({ y: span(3.2, 3.38), out: 0.22 }), door: Object.freeze({ u: span(15.2, 16.9), y: span(0, 1.9) }),
  }),
  fins: Object.freeze([
    Object.freeze({ u: span(17.95, 25.2), cells: 5, y: span(0.15, 11.45), out: 0.6, slabs: Object.freeze([4.05, 8.37]), rows: FIN_ROWS }),
    Object.freeze({ u: span(25.95, 29.1), cells: 2, y: span(0.15, 11.45), out: 0.6, slabs: Object.freeze([4.05, 8.37]), rows: FIN_ROWS }),
    Object.freeze({ u: span(37.5, 42.15), cells: 3, y: span(3.5, 11.45), out: 0.9, slabs: Object.freeze([3.56, 7.96]), rows: spans([8.1, 9.68], [3.75, 5.4]) }),
  ]),
  fin: Object.freeze({ width: 0.15, slab: 0.17, reveal: 0.13 }),
  strips: spans([25.25, 25.9], [33.6, 34.5], [42.2, 43]),
  stripOut: 0.14,
  flat: Object.freeze({ u: span(29.15, 37.45), at: Object.freeze([32.55, 35.5]), width: 1.95, rows: FLAT_ROWS, pipe: Object.freeze({ u: 29.9, y: span(2.8, 11.3) }) }),
  joints: Object.freeze({ levels: Object.freeze([2.92, 7.2]), height: 0.05, out: 0.02 }),
  coolers: Object.freeze({ size: Object.freeze([0.92, 0.78, 0.36]), fan: 0.29, tower: Object.freeze([[13.4, 2.03], [13.4, 1.15], [11.85, 2.03], [11.85, 1.15], [9.95, 2.03], [9.95, 1.15], [8.9, 3.5], [8.9, 2.45], [8.9, 1.15]].map(Object.freeze)), wall: Object.freeze([[30.2, 3.2], [31.55, 3.2], [33, 3.2]].map(Object.freeze)) }),
  gate: Object.freeze({
    wide: Object.freeze({ at: 4.85, width: 2.05 }), slim: Object.freeze({ at: 7.6, width: 0.95 }), rows: spans([4.6, 7.4], [8.7, 11.2]),
    pier: Object.freeze({ z: span(8.4, 11.2), out: 0.18 }),
    box: Object.freeze({ z: span(11.4, 20.6), y: span(3.7, 11.2), out: 1.15, at: 16, width: 6.4, rows: spans([4.7, 7.1], [8.4, 10.6]) }),
    posts: Object.freeze([11.75, 20.25]), post: 0.5,
    door: Object.freeze({ at: 16, width: 5.2, y: span(0.05, 2.7) }),
    end: span(20.6, 21.5),
  }),
  far: Object.freeze({ strip: span(17.5, 19.4), corner: span(0, 0.55), window: Object.freeze({ at: 9, width: 1.9 }), lines: Object.freeze([5.4, 6.8]), line: Object.freeze({ width: 0.16, out: 0.3 }) }),
  campus: Object.freeze({ inset: 2.4, every: 3.9, width: 2.5 }),
});
