const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items.map((item) => f(item)));

export const NORTH_SHOP = f({
  x: span(405, 420.4), z: span(-29.5, -15.95), top: 14.8, tone: "northCream", ground: 3.6, inner: -23, front: f({ x: span(405, 407.8), z: -16.1 }),
  rows: list(span(8.9, 10.5), span(12.2, 13.8)), holes: list(span(406, 409), span(411, 413.6), span(415.6, 418.4)), side: list(span(1.6, 3.4), span(6, 7.8)), sideRows: list(span(5.2, 6.6), span(8.9, 10.3), span(12.2, 13.6)),
  board: f({ x: span(405.5, 410.5), y: span(3.3, 7.6), out: 0.35 }), signs: list(f({ x: 404.4, y: span(4.4, 7.6), out: 0.75 }), f({ x: 410.75, y: span(3.6, 8.6), out: 1.15 })),
  piers: f([405.4, 411.3, 420]), hood: f({ y: span(7.75, 7.9), out: 0.7 }),
});
export const FLATS_SIDE = f({ x: span(395.6, 405), z: -16.05, floors: list(span(5.2, 7.2), span(8.7, 10.7), span(12.2, 14.2)), bays: 3, rib: 0.35, out: 0.5, slab: 0.3 });
export const NORTH_KERB = f({
  cabinets: list(f({ x: span(423, 424.1), z: span(-15.6, -14.7), y: span(0, 1.35) }), f({ x: span(424.5, 425.5), z: span(-15.6, -14.7), y: span(0, 1.35) }), f({ x: span(436.6, 437.4), z: span(-15.4, -14.6), y: span(0, 2.05) })),
  stones: f({ x: 444.3, z: span(-1.7, 3.1), every: 0.68, long: 0.56, high: 0.095 }),
  pylon: f({ x: span(424.6, 424.95), z: span(-17.7, -15.9), y: span(3, 10.6), foot: span(3, 4) }),
});
export const PANEL_YARD = f({
  from: f([424, -24.2]), to: f([443, -19.6]), wall: 2.5, thick: 0.16, post: 0.3, every: 2.1, green: span(2.75, 4.2), rib: 0.42,
  roof: f({ low: 4.35, high: 6.1, deep: 9, over: 0.6 }), frame: f({ y: 7.2, every: 4.6, bar: 0.12 }),
});
export const PERGOLA = f({ x: span(436.2, 440.8), z: span(-18.8, -15.8), post: 0.24, high: 3.7, slats: 9, arch: f({ rise: 0.75, steps: 6, thick: 0.1 }) });
const box4 = ([x0, x1], [z0, z1]) => f([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((spot) => f(spot)));
const { from, to } = PANEL_YARD;
export const NORTH_WEST_SOLIDS = f([box4(NORTH_SHOP.x, [NORTH_SHOP.z[0], NORTH_SHOP.inner]), ...NORTH_SHOP.piers.map((x) => box4([x - 0.3, x + 0.3], [-16.6, -15.95])), ...NORTH_KERB.cabinets.map(({ x, z }) => box4(x, z)), box4(NORTH_KERB.pylon.x, NORTH_KERB.pylon.z), f([from, to, f([to[0], to[1] - 9]), f([from[0], from[1] - 9])])]);
