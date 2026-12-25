import { minwuPoint } from "./minwuStreetConfig.js";

const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items);
const WEST = 95.7;
const WALL_T = -32.3;

export const FIFTH_HOTEL_NAME = "民權五街飯店";
export const FIFTH_HOTEL_AT = f({ at: minwuPoint(WEST, WALL_T), toward: minwuPoint(26, WALL_T) });
const LENGTH = 69.7;
const DEPTH = 15;
const EAST = f({ x: span(52, LENGTH), z: span(DEPTH, 31) });
const BACK = f({ x: span(0, 17), z: span(DEPTH, 66) });
const PODIUM = f({ x: span(-3, 32.6), z: span(-5.5, 0) });
const rect = ({ x, z }) => f([[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]].map((point) => f(point)));
export const FIFTH_HOTEL_SOLIDS = list(rect({ x: span(0, LENGTH), z: span(-0.7, DEPTH) }), rect(EAST), rect(BACK), rect(PODIUM));
export const FIFTH_HOTEL_RING = f([...[[LENGTH, 0], [0, 0], [0, 66], [17, 66], [17, DEPTH], [52, DEPTH], [52, 31], [LENGTH, 31], [LENGTH, 0]].map(([x, z]) => minwuPoint(WEST - x, WALL_T - z))]);
export const FIFTH_HOTEL_TAKES = f([[-129.5, 116.5], [-126.5, 116.5], [-126.5, 119.5], [-129.5, 119.5], [-129.5, 116.5]].map((point) => f(point)));

const FIFTH_HOTEL_SKIN = list("fhWhite", "fhShade", "fhInner", "fhSoffit", "fhTeal", "fhTealDeep", "fhWood", "fhPink", "fhStone", "fhLattice");
export const FIFTH_HOTEL_SKINS = f({ fhWhite: f({ texture: null, meters: 1, gain: 0.95, also: f(FIFTH_HOTEL_SKIN.slice(1)) }) });
export const FIFTH_HOTEL_COLORS = f({ fhWhite: 0xe3ebfb, fhShade: 0x9fabc4, fhInner: 0xb3bfd6, fhSoffit: 0xb9b294, fhTeal: 0x34cfe4, fhTealDeep: 0x38a4c0, fhWood: 0x7a5f4e, fhPink: 0xe0486f, fhStone: 0xd9d8d4, fhIron: 0x23262a, fhDark: 0x1d2226, fhFrame: 0xe6e9ec, fhLattice: 0xe4e8ee });

export const FIFTH_HOTEL = f({
  length: LENGTH, depth: DEPTH, east: EAST, back: BACK,
  bays: 17,
  near: 1.5, far: 0.4,
  floors: list(6.55, 9.9, 13.25), storey: 3.35,
  panel: span(-0.22, 1.45),
  soffit: 0.18,
  roof: f({ y: span(16.6, 18.5), out: 0.4 }),
  window: f({ share: span(0.34, 0.74), y: span(0.1, 2.78), frame: 0.07 }),
  wood: f({ share: span(0.02, 0.36), y: span(2.7, 2.9) }),
  slats: f({ at: list(0.2, 0.42, 0.64), wide: 0.1, deep: 0.06, from: 34 }),
  grille: f({ y: span(0.12, 1.35), every: 0.2, bar: 0.035 }),
  ribbon: f({ z: -0.9, y: span(3.4, 5.3), white: span(2.2, 6.6), every: 1.35, pier: 5.4, frame: 0.08, dark: 0.35 }),
  podium: f({ ...PODIUM, top: 6.95, cope: 0.18, glass: f({ x: span(11.6, 31.6), y: span(3.8, 5.15), every: 1.6 }), pier: f({ x: span(31.2, 33.4), lean: 0.8 }), weeds: 0 }),
  porch: f({ x: span(32.8, 41.1), z: span(-15.7, -0.9), y: span(3.1, 4.1), soffit: 0.32, inset: 0.3, posts: f({ size: 0.7, x: list(34.2, 39.7), z: list(-13.6, -8.4) }), beam: 0.5 }),
  tank: f({ x: span(27.4, 32.1), z: span(4, 8.7), y: span(18, 23.8), every: 0.6, bar: 0.05 }),
  stair: f({ x: span(LENGTH - 1.4, LENGTH + 1.2), z: span(27.2, 31.4), top: 20.2 }),
  hut: f({ x: span(3, 12), z: span(24, 36), top: 21.4 }),
  end: f({ every: 4, deep: 0.9, hole: span(0.55, 2.75), side: 0.35, rail: 1.05 }),
  back2: f({ every: 4.2, wide: 2.2, y: span(0.9, 2.3) }),
  ground: 2.2,
});
