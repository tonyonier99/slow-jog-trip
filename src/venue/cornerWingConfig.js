const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items.map((item) => f(item)));

export const CREAM = f({
  x: span(-14.1, 6.15), z: span(-1, 6), top: 9.9, cope: f({ y: span(9.35, 9.9), out: 0.32 }), sill: f({ y: 7.75, out: 0.6, thick: 0.16 }),
  rows: list(
    f({ y: span(4.15, 6.4), holes: list(span(-13.6, -11.4), span(-10.7, -6.1), span(-5.2, -1.4), span(-0.4, 2.4), span(3.2, 5.6)) }),
    f({ y: span(8.1, 9.2), holes: list(span(-13.6, -11.9), span(-4.8, -2.4), span(0.4, 2.8), span(3.4, 5.6)) }),
    f({ y: span(0.9, 2.3), holes: list(span(-12.8, -8.4), span(-6.8, -2.4), span(1, 5.4)) }),
  ),
  bay: f({ x: span(-11.9, -5.8), z: span(-2.1, 5), y: span(8.7, 13), hole: f({ x: span(-10.2, -7), y: span(10.3, 12) }) }),
  window: f({ rim: 0.1, bar: 0.03, every: 0.24, sash: 0.92, deep: 0.16, cage: 0.12 }),
  pipes: list(span(-1.1, 0.12), span(2.9, 0.1), span(-5.6, 0.09)), awning: f({ x: span(2.2, 6.1), y: span(3.1, 3.5), out: 1.1 }),
});
export const DARK = f({
  x: span(59.8, 71.4), z: span(-4.8, 11.2), top: 17.7, bend: 67.25, back: 0.45,
  slabs: f([2.6, 6.11, 9.81, 13.6]), slab: f({ thick: 0.17, out: 0.24 }), eave: f({ y: span(17.4, 17.75), out: 0.42 }),
  window: f({ drop: span(0.12, 0.92), deep: 0.2, frame: 0.055, sill: f({ thick: 0.08, out: 0.12 }) }),
  street: list(f([60.4, 63.4, 4]), f([64.7, 66.5, 2])), beyond: list(f([68, 69.9, 2])), flank: list(f([1.1, 3.9, 4]), f([6.4, 9.2, 4])),
  ground: list(f([61.9, 63.4, 4]), f([64.7, 66.2, 2])), barred: 0.14, pipes: f([64.05, 67.15]),
});
export const BLUE = f({
  x: span(71.4, 84), z: span(-1.6, 10.6), top: 9, band: f({ y: span(3.35, 3.7), out: 0.5 }),
  rows: list(f({ y: span(0.85, 2.7), holes: list(span(72.2, 74.6), span(75.2, 77.6), span(78.4, 80.8), span(81.3, 83.4)) }), f({ y: span(5, 6.9), holes: list(span(72.2, 74.6), span(75.2, 77.6), span(78.4, 80.8), span(81.3, 83.4)) })),
  box: f({ x: span(70.1, 71.1), z: span(-3.3, -2.5), y: span(0, 1.5) }),
});
export const YARD_NET = f({ x: span(56.8, 83.6), z: -5.9, high: 1.9, every: 2.4, post: 0.06 });
const ring = ([x0, x1], [z0, z1]) => f([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((spot) => f(spot)));
export const CORNER_WING_SOLIDS = f([ring(DARK.x, DARK.z), ring(BLUE.x, BLUE.z), ring(YARD_NET.x, [YARD_NET.z - 0.2, YARD_NET.z + 0.2])]);
export const CORNER_WING_COLORS = f({ creamWall: 0xe6e3d6, creamShade: 0xc6c3b5, creamRim: 0xe9e9e4, rustSheet: 0x94705a, rustPale: 0xb0a690, darkWall: 0x9fa2a7, darkSeam: 0xd3d3cd, darkUnder: 0x5c5f64, darkPane: 0x20262b, darkPale: 0xa9bcc6, blueTile: 0x7f9cab, blueShade: 0x64808f });
