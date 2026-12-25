const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items.map((item) => f(item)));

export const DORM_AT = f({ at: f([137.75, -358.1]), toward: f([48.32, -250.39]) });
export const DORM_NAMES = f(["花蓮高中舊宿舍", "花戀高中舊宿舍", "郭子究音樂文化館"]);
export const DORM_GONE = list([115.2, -347.2], [123.9, -341.6]);

export const DORM_COLORS = f({
  dormTimber: 0x3b322c, dormPlank: 0x55443a, dormLine: 0x211c19, dormTile: 0x47494b, dormRidge: 0x34353a, dormPane: 0xcdc6b0, dormSash: 0x4a3527, dormWhite: 0xd9dcda, dormCement: 0xa8a498,
  dormPaneGreen: 0x7fa597, dormTin: 0x9a7566, dormMint: 0xc6d8ca, dormSiding: 0xc6c1b3, dormEave: 0x3d6a54, dormMaroon: 0x80504b, dormBlue: 0x3d72b4, dormRail: 0x9fb0a8,
});
export const DORM_SKINS = f({
  dormTimber: f({ texture: "dark_wooden_planks", meters: 1.6, gain: 1.5, roughness: 0.9, also: f(["dormPlank"]) }),
  dormTile: f({ texture: "grey_roof_tiles", meters: 2.2, gain: 0.95, roughness: 0.85, also: f(["dormMaroon"]) }),
});

export const TIMBERS = list(
  { x: span(25.4, 37), z: span(6.5, 18.5), eave: 4, ridge: 5.9, axis: "along", hip: true, out: 0.7, windows: list({ x: span(26.2, 32.2), y: span(1.8, 3.2) }), porch: f({ x: span(26, 32.6), y: span(3.15, 3.6), reach: 1.7 }) },
  { x: span(32.7, 36), z: span(4.9, 11), eave: 4.2, ridge: 5.4, axis: "out", out: 0.5, windows: list({ x: span(33, 35.7), y: span(1.8, 3) }), porch: f({ x: span(32.6, 36.1), y: span(3.1, 3.3), reach: 0.6 }) },
  { x: span(48, 55), z: span(7.3, 22), eave: 4.8, ridge: 6.5, axis: "out", out: 0.7, windows: list({ x: span(48.5, 54.5), y: span(1.9, 3.4) }), porch: f({ x: span(47.8, 55.2), y: span(3.5, 3.75), reach: 0.7 }) },
  { x: span(37.8, 47.6), z: span(8.6, 17), eave: 3.9, ridge: 5.6, axis: "along", hip: true, out: 0.7, windows: list({ x: span(38.6, 46.8), y: span(1.8, 3.2) }), porch: f({ x: span(38, 47.4), y: span(3.3, 3.55), reach: 0.9 }) },
  { x: span(73.4, 82.3), z: span(5.4, 17), eave: 4.1, ridge: 5.8, axis: "along", hip: true, out: 0.7, windows: list({ x: span(77.4, 81.6), y: span(1.9, 3.3) }), porch: null },
  { x: span(92, 100.5), z: span(8.6, 20.8), eave: 5, ridge: 6.9, axis: "out", out: 0.7, windows: list({ x: span(92.6, 99.8), y: span(1.9, 3.4) }), porch: f({ x: span(91.8, 100.7), y: span(3.6, 3.85), reach: 0.8 }) },
  { x: span(100.5, 107.5), z: span(10.4, 19), eave: 3.9, ridge: 5.5, axis: "along", out: 0.7, windows: list({ x: span(101.2, 106.8), y: span(1.8, 3.2) }), porch: null },
  { x: span(111.5, 118.6), z: span(5, 17.5), eave: 4, ridge: 5.7, axis: "out", out: 0.6, windows: list({ x: span(112.1, 118), y: span(1.8, 3.2) }), porch: null },
);

export const SHEDS = list(
  { x: span(55, 63.7), z: span(7.3, 15), roof: span(4.45, 4.3), out: 0.25, wall: "dormCement", top: "dormRidge", holes: list({ x: span(56.2, 57.9), y: span(1.9, 3.8) }, { x: span(60.8, 62.6), y: span(1.9, 3.75) }), glass: "dormPaneGreen" },
  { x: span(67.4, 71), z: span(2.8, 9), roof: span(3.95, 4.3), out: 0.3, wall: "dormWhite", top: "dormMint", holes: list({ x: span(67.8, 69.3), y: span(2.2, 3.4) }), glass: "dormPane", bars: true },
  { x: span(71, 73.4), z: span(3.5, 8), roof: span(3.7, 3.8), out: 0.15, wall: "dormWhite", top: "dormMint", holes: list({ x: span(71.7, 72.5), y: span(2.6, 3.2) }), glass: "dormSash" },
  { x: span(82.3, 85.9), z: span(3.3, 8), roof: span(4.3, 4.6), out: 0.3, wall: "dormWhite", top: "dormMint", holes: list({ x: span(83.4, 84.6), y: span(2.3, 3.5) }), glass: "dormPane" },
  { x: span(127.4, 136), z: span(4.6, 16), roof: span(4.1, 4.5), out: 0.3, wall: "dormCement", top: "dormRidge", holes: list({ x: span(128.6, 130.4), y: span(1.9, 3.3) }, { x: span(132.6, 134.4), y: span(1.9, 3.3) }), glass: "dormPaneGreen" },
  { x: span(20.8, 24.8), z: span(7.4, 13.3), roof: span(3.7, 4.4), out: 0.4, wall: "dormWhite", top: "dormRidge", holes: list({ x: span(22.8, 24.2), y: span(1.8, 3) }), glass: "dormSash" },
  { x: span(20.4, 24.1), z: span(0.9, 4.2), roof: span(2.95, 3.35), out: 0.35, wall: "dormCement", top: "dormMint", holes: list(), glass: "dormPaneGreen" },
);
export const BLUE_HOUSE = f({ x: span(111.9, 115.3), z: span(-1.7, 5.2), eave: 3.95, ridge: 4.72, axis: "out", out: 0.6, siding: 0.2, window: f({ x: span(112.1, 113.1), y: span(3, 3.75) }), porch: f({ x: span(114.1, 115.3), posts: f([-1.6, 1.6, 5]), rail: 2.6 }) });
export const PLANKS = list({ x: span(73.4, 77.2), z: 4.2, y: span(0, 3.8) });

export const EAVE_HOUSE = f({ x: span(4, 14.5), z: span(7, 15), top: 7.1, floor: 4.1, eave: f({ out: 1, high: 0.5 }), rise: 1.9, corner: f({ x: span(11.3, 14.5), z: span(7, 9.4) }), pillar: 0.35, rail: 0.95, siding: 0.42, windows: list({ x: span(6.6, 8), y: span(4.9, 6.3) }, { x: span(5, 6.8), y: span(1.8, 3.3) }), door: f({ x: span(9.6, 10.4), y: span(4.2, 6.3) }) });

export const YARD_PLATE = f({ x: span(33.6, 37), y: span(1.2, 1.85), z: -2.9 });

const ring = ({ x, z }) => f([[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]].map((spot) => f(spot)));
export const DORM_SOLIDS = f([...TIMBERS, ...SHEDS, EAVE_HOUSE, BLUE_HOUSE].map(ring));
