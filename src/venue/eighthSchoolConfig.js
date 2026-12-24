const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items);

export const EIGHTH_SCHOOL_COLORS = f({ heGrey: 0x989b9c, heWhite: 0xeeeeea, heBlue: 0x9cbcda, hePane: 0xc2d8e2, heGreen: 0x86cdbd, heDark: 0x4a4f54 });
const SIZE = f({ length: 35, depth: 5, top: 14.9, parapet: 15.7 });
const FLOORS = list(3.5, 7.3, 11.1, 14.9);
const room = (y, holes, glass) => f({ y: span(...y), holes: f(holes.map((hole) => span(...hole))), deep: 0.1, glass });
const every = (from, to, step, wide) => Array.from({ length: Math.floor((to - from) / step) }, (_, index) => [from + index * step, from + index * step + wide]);
const DOORS = [...every(0.6, 9, 2.8, 2.1), ...every(22, 28.6, 2.2, 1.6), ...every(31.6, 34.6, 1.5, 1.2)];
const ring = list(span(0, 0), span(SIZE.length, 0), span(SIZE.length, SIZE.depth), span(0, SIZE.depth));
const wall = (from, to, rows = []) => f({ material: "heGrey", from, to, y: span(0, SIZE.parapet), rows: f(rows) });

export const EIGHTH_SCHOOL = f({
  ring, top: SIZE.parapet, roof: SIZE.top, tile: "heGrey",
  hut: f({ x: span(27, 31), z: span(1, 4), high: 2.6 }),
  walls: list(
    wall(ring[0], ring[1], [[1, 2.7], [4.4, 6.5], [8.2, 10.3], [12, 14.1]].map((y) => room(y, DOORS, "heDark"))),
    wall(ring[1], ring[2]), wall(ring[2], ring[3]), wall(ring[3], ring[0]),
  ),
  balconies: f({ xs: list(span(0, 8.4), span(21.2, 28.8)), floors: FLOORS, edge: 0.7, bulge: 1.5, share: 0.28, y: span(-0.3, 0.85) }),
  bay: f({ at: list(span(8.6, -0.6), span(11, -1.9), span(14.8, -2.3), span(18.6, -1.9), span(21, -0.6)), rows: list(span(8.4, 10.9), span(11.8, 14.6)), y: span(7.2, SIZE.parapet), pane: 1.15, inset: 0.12 }),
  wrap: f({ at: list(span(34.8, -2.6), span(38.2, -5.45), span(44.6, -5.2)), base: span(0, 4.7), y: span(4.7, 17.6), low: span(2.2, 3.7), rows: list(span(5.35, 7.59), span(8.37, 10.95), span(11.85, 14.4)), pane: 1.15, inset: 0.1 }),
  columns: f({ xs: f([9, 29.2, 31]), wide: 0.8, out: 1.3, top: SIZE.parapet }),
  units: f({ xs: f([28.2, 30.2]), ys: f([4.6, 6, 8.4, 9.8, 12.2]), size: f([0.85, 0.6, 0.35]), out: 1.35 }),
});
export const EIGHTH_SCHOOL_SOLIDS = list(list(span(0, -1.4), span(SIZE.length, -1.4), span(SIZE.length, SIZE.depth), span(0, SIZE.depth)));
