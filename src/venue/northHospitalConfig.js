import { spot } from "../city/minquanFrame.js";

const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items.map((item) => f(item)));

export const NORTH_AT = f({ at: spot(0, 0), toward: spot(1, 0) });
export const NORTH_TILES = f(["northBrick", "northBand", "northSalmon", "northCream"]);
export const NORTH_COLORS = f({ northBrick: 0x9c7c73, northBand: 0xbfb5af, northSalmon: 0x966a5d, northCream: 0xc2ae88, northShaft: 0x5a2029, northDark: 0x2c2d31, northGlass: 0x3b4a55, northWhite: 0xe4e4df, northBeige: 0xb9a99a, northTeal: 0x1e8a92, northBlue: 0x1c3f8f, northBoard: 0xd3d8da, northRust: 0x6d3f2c, northGreen: 0x2f4a3c, northRoof: 0x8d9291, northPanel: 0x9a9a94, northConcrete: 0x9b978c });

const FLOOR = 3.85;
const CENTRES = Array.from({ length: 5 }, (_, index) => 6 + index * FLOOR);
const WINDOW = f({ half: 0.6, wide: 1.15, louver: 0.6 });
const rowAt = (centre) => span(centre - WINDOW.half, centre + WINDOW.half);
const brickBands = (low, high, tone = "northBrick") => {
  const lines = CENTRES.map((centre) => centre + 2.05).filter((y) => y > low + 0.5 && y < high - 0.5);
  const cuts = [low, ...lines.flatMap((y) => [y, y + 0.42]), high];
  return f(cuts.slice(1).map((to, index) => f([index % 2 ? "northBand" : tone, cuts[index], to])));
};
const pairsAlong = (from, to, every) => f(Array.from({ length: Math.floor((to - from) / every) }, (_, index) => from + every * (index + 0.5)));
const wall = (from, to, y, windows = [], { rows = CENTRES, tone } = {}) => f({ from: f(from), to: f(to), bands: brickBands(y[0], y[1], tone), windows: f(windows), rows: f(rows.filter((centre) => centre > y[0] + 0.8 && centre < y[1] - 0.8).map(rowAt)) });

const WING = f({ a: span(454, 500), o: span(25, 80), inner: 34, corner: 469, top: 25, out: 2, bulge: span(47, 80), under: 12 });
const TOWER = f({ a: span(454, 458.4), o: span(23.6, 31), top: 28 });
const { a: [A0, A1], o: [O0, O1] } = WING;
const RING = list([A0, O0], [WING.corner, O0], [WING.corner, WING.inner], [A1, WING.inner], [A1, O1], [A0, O1]);

export const HOSPITAL_WING = f({
  ring: RING, top: WING.top, roof: WING.top - 0.9, tile: "northBrick", hut: f({ x: span(478, 488), z: span(46, 58), high: 3.4 }),
  walls: list(
    wall([A0, O0], [WING.corner, O0], [0, WING.top], [6.1, 8.2, 13.7]),
    wall([WING.corner, O0], [WING.corner, WING.inner], [0, WING.top], [4.5]),
    wall([WING.corner, WING.inner], [A1, WING.inner], [0, WING.top], [4.7, 7, 11.5, 13.8, 18.3, 20.6, 25.1, 27.4], { rows: CENTRES.slice(1) }),
    wall([A1, WING.inner], [A1, O1], [0, WING.top], pairsAlong(2, 44, 5)),
    wall([A0, WING.bulge[0]], [A0, O0], [0, WING.top], [3.3, 9, 10.9]),
    wall([A0, O1], [A0, WING.bulge[0]], [0, WING.under], pairsAlong(1, 32, 3.4)),
    wall([A0 - WING.out, WING.bulge[1]], [A0 - WING.out, WING.bulge[0]], [WING.under, WING.top], [4.3, 6.2, 10.1, 12, 15.9, 17.8, 21.7, 23.6, 27.5, 29.4]),
    wall([A0 - WING.out, WING.bulge[0]], [A0, WING.bulge[0]], [WING.under, WING.top]),
  ),
  soffit: f({ x: span(A0 - WING.out, A0), z: WING.bulge, y: WING.under }),
  lid: f({ x: span(A0 - WING.out, A0), z: WING.bulge, y: WING.top }),
});
export const HOSPITAL_TOWER = f({
  ring: list([TOWER.a[0] - 0.4, TOWER.o[0]], [TOWER.a[1], TOWER.o[0]], [TOWER.a[1], TOWER.o[1]], [TOWER.a[0] - 0.4, TOWER.o[1]]), top: TOWER.top, roof: TOWER.top - 0.4, tile: "northBrick", hut: null,
  walls: list(
    wall([TOWER.a[0] - 0.4, TOWER.o[0]], [TOWER.a[1], TOWER.o[0]], [0, TOWER.top], [2.4]),
    wall([TOWER.a[1], TOWER.o[0]], [TOWER.a[1], TOWER.o[1]], [0, TOWER.top]),
    wall([TOWER.a[0] - 0.4, TOWER.o[1]], [TOWER.a[0] - 0.4, TOWER.o[0]], [0, TOWER.top], [2, 5.2]),
    wall([TOWER.a[1], TOWER.o[1]], [TOWER.a[0] - 0.4, TOWER.o[1]], [WING.top - 1, TOWER.top]),
  ),
});
export const HOSPITAL_WINDOW = f({ ...WINDOW, frame: 0.09, proud: 0.05, ledge: f([0.12, 0.28]) });
const shaftsOn = (axis, at, out, spots, y) => f({ axis, at, out, spots: f(spots), y: span(...y) });
export const HOSPITAL_SHAFTS = f({ wide: 0.95, deep: 0.6, every: FLOOR, gap: 0.45, lip: 0.12, runs: list(
  shaftsOn("z", A0, -1, [32.2, 34.4, 39.8, 42, 45.4], [3.6, 23.6]), shaftsOn("z", A0 - WING.out, -1, [48.6, 54.4, 60.2, 66, 71.8, 77.6], [12.6, 23.6]),
  shaftsOn("x", O0, -1, [463.8, 466.2], [6.2, 23.6]), shaftsOn("x", WING.inner, -1, [471.8, 478.6, 485.4, 492.2, 498.6], [7.2, 23.6]),
  shaftsOn("x", 62, -1, [441.6, 445.4, 449.2, 452.6], [3.4, 15.4]),
) });
export const HOSPITAL_RAILS = f({ high: 1.15, every: 1.5, bar: 0.07, runs: list(f({ from: f([453.6, 23.6]), to: f([458.4, 23.6]), y: 28 }), f({ from: f([453.6, 31]), to: f([453.6, 23.6]), y: 28 }), f({ from: f([458.4, 23.6]), to: f([458.4, 31]), y: 28 })) });

export const HOSPITAL_ANNEX = f({ x: span(454.4, 467), z: span(20.4, 25), high: 4.4, cap: f([0.35, 0.3]), windows: list(span(455.4, 457.6), span(458.2, 460.4), span(461, 463.2), span(463.8, 466)), y: span(1.05, 2.75), side: list(span(21.2, 22.6), span(23, 24.4)) });
export const HOSPITAL_PORCH = f({ x: span(469.5, 498), z: span(25.4, 34), beam: span(4, 6.7), posts: f([470.3, 477.2, 484.1, 491, 497.2]), post: 1.3, foot: 0.4, board: f({ x: span(473, 490), y: span(4.75, 5.95) }) });
export const HOSPITAL_FRONT = f({
  x: span(413, 454), z: span(62, 80), top: 16.7,
  walls: list(wall([413, 62], [454, 62], [0, 16.7], [2.4, 6, 9.6, 30.6, 34.4, 38.2], { tone: "northSalmon" }), wall([413, 80], [413, 62], [0, 16.7], [4, 10], { tone: "northSalmon" })),
  gable: f({ x: span(423, 443), rise: 2.6, steps: 12, thick: 0.5 }),
  ribbons: list(f({ x: span(426, 441), y: span(5.2, 8.1) }), f({ x: span(426, 441), y: span(9.5, 11.7) })), mullion: 1.5,
  canopy: f({ x: span(424, 444), z: span(56.4, 62), y: span(3.5, 4.7), posts: f([425, 431, 437, 443]), door: f({ x: span(429, 439), high: 3.2 }) }),
});
export const HOSPITAL_REAR = f({ x: span(417, 437.5), z: span(82, 83), top: 28, rows: f([19, 22.8, 26].map((y) => span(y - 0.8, y + 0.8))), every: 3 });
export const HOSPITAL_YARD = f({
  shelter: f({ x: span(437.4, 442.4), z: span(15.8, 17.6), high: 2.65, roof: 0.14, post: 0.09, back: span(0.5, 2.2) }),
  fence: f({ z: 17.4, x: span(433, 436.6), y: span(0.35, 1.2) }), sign: f({ x: span(447.6, 448.2), z: span(15.2, 16.3), y: span(0, 2.7) }),
  kerb: f({ x: span(432.8, 452.2), z: span(17, 55.7), size: 0.28, high: 0.22 }),
});
const box4 = ([x0, x1], [z0, z1]) => f([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((spotAt) => f(spotAt)));
export const HOSPITAL_SOLIDS = f([RING, box4(TOWER.a, TOWER.o), box4(HOSPITAL_ANNEX.x, HOSPITAL_ANNEX.z), box4(HOSPITAL_FRONT.x, HOSPITAL_FRONT.z), box4(HOSPITAL_REAR.x, HOSPITAL_REAR.z), box4(HOSPITAL_YARD.shelter.x, HOSPITAL_YARD.shelter.z), ...HOSPITAL_PORCH.posts.map((x) => box4([x - 0.65, x + 0.65], [25.4, 26.7]))]);
