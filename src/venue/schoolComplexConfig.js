const f = Object.freeze;
const span = (from, to) => f([from, to]);
const spans = (...items) => f(items.map((item) => span(...item)));
const row = (y, holes, look = {}) => f({ y: span(...y), holes: spans(...holes), ...look });

export const COMPLEX_BLOCK = f({
  length: 38,
  depth: 25,
  body: 17,
  tower: f({ long: 8.5, wide: 4.1, top: 21, cap: 0.28, capOut: 0.1 }),
  recess: f({ inset: 3.6, skin: 0.5, end: 1.6 }),
  crown: f({ inset: 4.6, top: 20, cap: 0.28, squares: f({ at: f([15.4, 17.4, 19.4, 21.4, 23.4]), size: 0.6, low: 18.7 }) }),
  base: 5.6,
  grooves: f({ every: 0.62, height: 0.06, proud: 0.015 }),
  bands: f({ dark: f([7, 10.8, 14.4, 17.8]), pale: f([8.9, 12.6, 16.1, 19.4]), height: 0.07, twin: 0.17, proud: 0.02 }),
  window: f({ frame: 0.07, bar: 0.05, every: 1.05, proud: f([0.03, 0.05, 0.08]) }),
  lawn: f({
    base: f([row([0.7, 2.05], [[8.8, 12.1], [13.6, 16.7], [24, 27.2], [28, 29.4]], { grille: true }), row([3.3, 4.75], [[8.7, 12], [13.5, 16.6], [17.5, 22.9], [23.9, 27], [27.9, 29.4]], { grille: true, coolers: f([9.6, 21.8, 25.2]) })]),
    upper: f([row([6.1, 7.75], [[8.8, 12], [13.7, 16.4], [17.75, 18.3], [19.05, 19.6], [20.35, 20.9], [21.65, 22.2], [23.7, 26.9], [27.8, 29.3]], { coolers: f([9.3, 15.8, 24.3, 25.4]) }), row([9.2, 10.8], [[8.7, 12], [17.3, 22.5], [27.3, 28.9]], { coolers: f([9.4, 10.6, 19.6, 20.8, 28.4]) })]),
  }),
  gate: f({
    base: f([row([0.9, 3.4], [[9.4, 10], [11.4, 12], [13.4, 14], [24.2, 26.6], [27.4, 29]])]),
    upper: f([row([5.9, 7.6], [[8.9, 11.4], [12.4, 15.4], [16.4, 21.6], [22.6, 25.6], [26.6, 29.1]], { coolers: f([12.9, 23.2]) }), row([9.2, 10.8], [[8.9, 11.4], [12.6, 18.2], [19.6, 25.4], [26.6, 29.1]], { coolers: f([13.2, 20.2]) })]),
  }),
  jetty: f({ low: 11.2, out: 1, slots: f([f({ u: span(9.2, 9.9), y: span(13.3, 14.7) }), f({ u: span(26.3, 27.1), y: span(13.3, 14.7) }), f({ u: span(28, 28.9), y: span(13.2, 15.3) })]) }),
  bow: f({ span: span(10.4, 25.4), base: 0.7, bulge: 1.5, sill: 13.2, head: 15.4, cap: 0.28, posts: 12, post: 0.06, ribs: 5, rib: f([0.35, 0.4]) }),
  tubes: f({ at: f([7.4, 30.6]), radius: 0.36, out: 0.42, top: 18.4, every: 1.8, ring: 0.07, cap: f([0.5, 0.35]), base: f([0.5, 0.4]) }),
  stairs: f({ z: span(0.35, 1.75), y: span(0.6, 16.6), every: 1.8, slab: 0.55, hood: f([0.3, 0.35]) }),
  ends: f({ slits: f([6.9, 8, 11.6, 12.7, 16.2, 17.3]), width: 0.55, rows: spans([9.1, 10.7], [12.6, 14.2], [16, 17.4]) }),
  arcade: f({ z: span(7, 17.4), back: 4.2, high: 3.7, counter: f({ z: span(9.6, 15.6), high: 1.05, deep: 0.6 }), boards: spans([7.6, 9.1], [10.2, 12.4], [13, 15.2]), board: span(1.3, 2.6), posts: f([10.4, 14]), post: 0.4 }),
  cooler: f({ size: f([0.85, 0.62, 0.32]), fan: 0.23 }),
});

export const COMPLEX_DOOR = f({ u: span(17.2, 21.8), high: 3.2, leaves: 6, rail: 0.07, steps: f({ u: span(15.2, 23.8), out: 4.6, rise: 0.15, count: 4, tread: 0.32 }) });
