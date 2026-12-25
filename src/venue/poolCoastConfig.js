const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items);
const at = (x, z) => f([x, z]);
const rect = ([x0, x1], [z0, z1]) => list(at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1));

export const POOL_COLORS = f({
  poolWall: 0xf2e8cf,
  poolWallFoot: 0xc4b795,
  poolRust: 0x9a4f20,
  poolRustPale: 0xc08a50,
  poolRustFade: 0xdcc9a2,
  poolSteel: 0x5b6266,
  poolRail: 0x9fb0b4,
  poolRoof: 0xa3b292,
  poolSeam: 0xdfe5d6,
  poolGlaze: 0x93a196,
  poolRoofDark: 0x5a625c,
  poolTarp: 0x3c74b4,
  poolBrick: 0x9a5540,
  poolLodge: 0xe3e1da,
  poolLodgePane: 0x4b5a60,
  poolLodgeFrame: 0x8fc0c6,
  poolLodgeRail: 0x37639a,
  poolSpeaker: 0x7d8486,
  poolFoot: 0x9fa19b,
  poolCourt: 0x2f7a52,
});

const WALL_X = span(2, 105.4);
const DECK = 3.2;
export const POOL_WALL = f({
  x: WALL_X,
  high: 3.25,
  thick: 0.3,
  material: "poolWall>poolWallFoot",
  streaks: f({ every: 0.55, width: span(0.04, 0.26), drop: span(0.5, 2.6), proud: 0.012, skip: 0.18, materials: list("poolRust>poolRustPale", "poolRustPale>poolRustFade", "poolRust>poolRustFade") }),
  pipe: f({ x: span(55, 95), y: 2.15, out: 0.24, size: 0.12, bracketEvery: 3.3, material: "pipeGrey" }),
  decks: list(f({ x: span(WALL_X[0], 64.8), z: span(0.3, 14) }), f({ x: span(64.8, WALL_X[1]), z: span(0.3, 13.4) })),
  deck: DECK,
  brick: f({ x: span(101.5, 103.6), z: span(-1.6, -0.6), high: 0.95, material: "poolBrick" }),
});

export const POOL_RAIL = f({ x: span(55.5, 104.6), z: 0.12, levels: list(3.35, 4.05, 4.8), post: 0.07, pipe: 0.05, every: 2.6, material: "poolRail" });
export const POOL_SCREEN = f({
  x: span(9, 55),
  z: 0.12,
  levels: list(3.3, 4.75, 6.2),
  post: 0.09,
  pipe: 0.07,
  every: 2.65,
  material: "poolRoofDark",
  tarp: f({ x: span(24.5, 32.8), y: span(3.32, 6.15), thick: 0.03, material: "poolTarp" }),
});

const LOW_ARC = list(at(0, 7), at(2, 8.4), at(4.5, 9.6), at(7.5, 10.3), at(10.5, 9.7), at(13, 8.4), at(14.5, 7.2));
const HIGH_ARC = list(at(0.2, 9.8), at(2.5, 10), at(4.5, 11.1), at(6.5, 13.1), at(8.7, 14.1), at(11, 13.2), at(13, 11.5), at(14, 10.1));
export const POOL_ROOF = f({
  thick: 0.09,
  material: "poolRoof",
  end: "poolGlaze",
  seams: f({ every: 0.72, width: 0.055, proud: 0.03, edge: 0.14, material: "poolSeam", roofEvery: 1.45, roofWidth: 0.07, reach: 6 }),
  inside: "poolDark",
  low: f({ arc: LOW_ARC, runs: list(span(0.4, 6), span(62.6, 70)), floor: 6.4, ends: list(0.4) }),
  high: f({ arc: HIGH_ARC, runs: list(span(6, 16.5), span(18.5, 28.5), span(30.5, 40.5), span(42.5, 54)), floor: 9.75 }),
  flat: f({ x: span(6, 62.6), z: span(0.2, 14), y: 9.75, material: "poolRoofDark" }),
  band: f({ x: span(6, 62.6), z: 0.3, y: span(7.9, 9.8), thick: 0.1, material: "poolGlaze", rib: 0.05, every: 0.7, ribMaterial: "poolSeam", trim: 0.16, trimMaterial: "poolRoof" }),
  skirt: f({ x: span(0.4, 45), from: at(0.3, 7.9), to: at(-1.1, 7.05), thick: 0.08 }),
  columns: f({ xs: list(0.8, 6.4, 13.4, 20.4, 27.4, 34.4, 41.4, 48.4, 55.2, 62.4, 69.4), z: 0.75, width: 0.42, material: "poolSteel", foot: f({ width: 0.66, high: 1.6, material: "poolFoot" }), top: 8 }),
  truss: f({ xs: list(9.9, 23.9, 37.9, 55.2, 62.4, 69.4), arc: list(at(0.9, 5.1), at(2.6, 6.9), at(4.6, 8), at(6.7, 8.4), at(8.9, 8), at(11, 6.9), at(12.8, 5.1)), rise: 0.75, chord: 0.15, web: 0.09, material: "poolSteel" }),
  back: f({ x: span(6, 56), z: 13.7, y: span(DECK, 9.7), thick: 0.12, material: "poolDark" }),
  court: f({ x: span(57, 70), z: 12.6, y: span(DECK, 4.9), thick: 0.12, material: "poolCourt" }),
});

export const POOL_LODGE = f({
  x: span(70, 104.2),
  z: span(1.1, 11.6),
  y: span(DECK, 5.35),
  body: "poolLodge",
  parapet: f({ y: span(5.35, 6.05), out: 0.55, thick: 0.18, material: "poolLodge" }),
  roof: f({ front: 7.25, back: 7.9, out: 0.75, thick: 0.13, material: "poolLodge", under: "poolRoofDark", posts: 5, post: 0.1 }),
  panes: f({ xs: span(74, 101.6), every: 3.2, wide: 2.7, y: span(3.35, 5.1), proud: 0.05, frame: 0.07, material: "poolLodgePane", rim: "poolLodgeFrame" }),
  side: f({ zs: list(3.2, 4.9, 6.6), wide: 1.35, y: span(4.45, 4.95), proud: 0.04, material: "poolLodgePane" }),
  rail: f({ z: span(6.4, 11.4), top: 6.95, pipe: 0.05, material: "poolLodgeRail" }),
  stand: f({ x: 100.8, z: -0.35, y: span(0.9, 6.3), width: 0.16, material: "poolSteel" }),
  slope: f({ from: at(91, 8.2), to: at(80, 11), z: span(14, 18), material: "poolLodge", roof: "poolRoofDark", thick: 0.2, over: 0.4 }),
});

export const POOL_MAST = f({ x: 86.6, z: 17, high: 14.4, width: 0.42, material: "concrete", arm: f({ y: 13.3, reach: 1.1, size: 0.1, lamp: list(0.45, 0.28, 0.3), material: "poolSpeaker" }) });

export const POOL_RAMP = f({
  wall: f({ z: -0.4, thick: 0.26, material: "poolWall", tops: list(at(105.4, 3.25), at(109.2, 3.25), at(109.21, 2.95), at(113.4, 2.1), at(117.5, 1.25)) }),
  rail: f({ lift: 0.5, pipe: 0.04, every: 1.4, material: "poolRail", from: 2 }),
  curl: f({ x: 106.1, thick: 0.24, material: "poolWall", tops: list(at(-4.7, 0.95), at(-3.4, 1), at(-2.2, 1.35), at(-1.2, 1.75), at(-0.4, 1.95)) }),
});

export const POOL_SCRAP = f({ sheet: f({ x: span(1.9, 3), z: -1.7, high: 2.55, thick: 0.08, material: "poolRust>poolWallFoot" }), board: f({ x: 2, z: span(-1.7, 0.3), high: 3.3, thick: 0.08, material: "poolLodge" }) });

export const POOL_SOLIDS = list(
  rect(WALL_X, span(0, 13.4)),
  rect(span(6.7, 64.8), span(13.4, 27.8)),
  rect(span(105.4, 117.5), span(-0.55, -0.25)),
  rect(span(105.95, 106.25), span(-4.7, -0.4)),
);
