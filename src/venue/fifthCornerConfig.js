import { JUNCTION, JUNCTION_COLORS } from "./fifthJunctionConfig.js";
import { minwuPoint } from "./minwuStreetConfig.js";

const f = Object.freeze;
const span = (from, to) => f([from, to]);
const spans = (...items) => f(items.map((item) => f(item)));
const list = (...items) => f(items);
const WEST = 224;
const FRONT_T = -22;
const local = (x, z) => minwuPoint(WEST - x, FRONT_T - z);
const rect = ([x0, x1], [z0, z1]) => f([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((point) => f(point)));
const ringAt = (corners) => f([...corners, corners[0]].map(([x, z]) => local(x, z)));

export const BRICK_NAME = "民權五街口紅磚樓";
export const FAR_FLATS_NAME = "民權路口南側磚色大樓";
const LEG = f({ x: span(55, 69.4), z: span(0, 33) });
const WING = f({ x: span(12, 55), z: span(1.2, 16) });
const FLATS = f({ x: span(87.6, 114.4), z: span(52, 67) });
export const FIFTH_CORNER_AT = f({ at: local(0, 0), toward: local(100, 0) });
export const fifthLocal = ([s, t]) => [WEST - s, FRONT_T - t];
const around = ([s, t, r]) => { const [x, z] = fifthLocal([s, t]); return rect([x - r, x + r], [z - r, z + r]); };
export const FIFTH_CORNER_SOLIDS = list(rect(LEG.x, LEG.z), rect(WING.x, WING.z), rect(FLATS.x, FLATS.z), ...JUNCTION.stops.map(around));
export const FIFTH_CORNER_RINGS = f({
  brick: ringAt([[12, 1.2], [55, 1.2], [55, 0], [69.4, 0], [69.4, 33], [55, 33], [55, 16], [12, 16]]),
  flats: ringAt(rect(FLATS.x, FLATS.z)),
});
export const FIFTH_CORNER_GONE = list(f([-178.6, 109.5]), f([-196, 125]));

export const FIFTH_CORNER_TILES = list("bkRed", "bkBand", "ftTan", "ftBrown");
export const FIFTH_CORNER_COLORS = f({ ...JUNCTION_COLORS, bkRed: 0x7c594d, bkBand: 0x644840, ftTan: 0xa8806c, ftBrown: 0x7d4a38, bkGrey: 0xd6dae4, bkGreyDeep: 0x9a9ea6, bkSoffit: 0x8c8f94, bkDark: 0x2c3034, bkFrame: 0x3b4046, ftPale: 0xcdb9ab });

export const BRICK = f({
  leg: LEG, wing: WING,
  base: 6.4, open: 5.2, top: 22.9, storey: 4,
  rows: spans([0, spans([0.74, 1.5], [3.2, 6.1], [7.2, 10])], [1, spans([0.74, 3.7], [4.7, 7.7], [9.2, 10])], [2, spans([0.74, 3.7], [4.7, 5.4], [7.2, 10])], [3, spans([0.74, 2.3], [4.4, 6], [8.4, 10])]),
  repeat: 10.8, sill: 1.15, tall: 1.55, recess: 0.18, mullion: 1.45,
  tower: f({ x: span(50.4, 59.2), z: span(-0.8, 7), top: 27, slot: f({ x: span(54.4, 56.1), y: span(3.4, 21), every: 2 }) }),
  pier: f({ wide: 0.9, every: 5.4, back: 5.5 }),
  coping: f({ out: 0.08, high: 0.3 }),
});

export const FAR_FLATS = f({ x: FLATS.x, z: FLATS.z, floors: 8, storey: 3.05, base: 1, top: 25.8, tower: f({ x: span(94.6, 101.6), out: 0.8, top: 27.6 }), window: f({ every: 3.3, wide: 1.9, y: span(0.9, 2.2) }), band: 0.75 });
