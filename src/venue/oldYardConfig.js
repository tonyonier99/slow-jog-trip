import { QUALITY } from "../quality.js";
import { westPoint } from "./eighthStreetConfig.js";

const f = Object.freeze;
const FULL = QUALITY.id !== "low";
const span = (from, to) => f([from, to]);
const list = (...items) => f(items.map((item) => f(item)));

export const OLD_YARD_COLORS = f({ sootWall: 0x5d5a55, sootCap: 0x4a4844, sootPost: 0x9a8a78, oldTimber: 0x3b3531, oldPlaster: 0x5d5853, blackTile: 0x2f3134, tileRib: 0x24262a, shedTeal: 0x8fb3a4, shedPale: 0xc9cfc9, shedRoof: 0x4f7f66, brickOrange: 0xa85f3e, brickShade: 0x87492f, barWhite: 0xe8e8e4, barBlack: 0x1c1c1e, warnRed: 0xc2281f });
export const OLD_YARD_AT = f({ at: westPoint(0, 0), toward: westPoint(1, 0) });

export const OLD_WALLS = f({ high: 2.05, thick: 0.24, cap: 0.08, u: 9.8, runs: list(span(-60.2, -40.6), span(-96, -66)), posts: f([-41.2, -50.2, -57.6, -68, -76, -84]), post: f([0.42, 1.98, 0.3]) });
export const BUNGALOWS = list(f({ x: span(-73.5, -61.5), z: span(17, 25), high: 2.9, eave: 0.9, rise: 2.3 }), f({ x: span(-90, -77), z: span(16, 24), high: 2.9, eave: 0.9, rise: 2.2 }));
export const OPPOSITE = f({
  shed: f({ x: span(-75.6, -66.6), z: span(-16.5, -8.4), high: 3.1, roof: f({ out: 1, low: 3.1, high: 4.2, rib: 0.45 }), door: f({ x: span(-70.6, -67.4), high: 2.5 }), green: 1.1 }),
  brick: f({ x: span(-90.4, -76.4), z: span(-20, -8.8), top: 10.4, rows: list(span(1, 2.6), span(4.5, 6.1), span(7.8, 9.4)), holes: list(span(-89, -86.8), span(-85.6, -83.4), span(-82.2, -80), span(-79, -77.2)), sash: 0.7 }),
});
export const WARNING = f({ at: span(-36.6, 7.4), high: 2.5, radius: 0.05, bands: 9, size: 0.62, plate: f([0.34, 0.5]) });

const box4 = ([x0, x1], [z0, z1]) => f([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((spot) => f(spot)));
export const OLD_YARD_SOLIDS = f([...OLD_WALLS.runs.map((x) => box4(x, [OLD_WALLS.u - 0.2, OLD_WALLS.u + 0.2])), ...BUNGALOWS.map(({ x, z }) => box4(x, z)), box4(OPPOSITE.shed.x, OPPOSITE.shed.z), box4(OPPOSITE.brick.x, OPPOSITE.brick.z)]);

const tree = ([s, u, kit, scale, squash = 1, dim = 0.5]) => ({ at: westPoint(s, u), kit, scale, squash, dim, free: true });
const CROWNS = [[-40.4, 15.4, "banyan", 1.5, 1.2], [-45.8, 17.6, "banyan", 1.6, 1.25], [-52.2, 16.8, "round", 1.7, 1.05], [-58.8, 17.5, "round", 1.6, 1.05]];
const UNDER = Array.from({ length: 11 }, (_, index) => [-39.4 - index * 1.9, 11.5 + (index % 3) * 0.8, "shrub", 2.7 + ((index * 7) % 4) * 0.35, 1, 0.55]);
const VERGE = [[-38.6, 9.2, "shrub", 1.9], [-40.2, 8.7, "shrub", 1.5], [-53.4, 8.8, "shrub", 1.1], [-52.4, 9, "shrub", 0.9]];
export const OLD_YARD_TREES = f(FULL ? [...CROWNS, ...UNDER, ...VERGE].map(tree).map((item) => f(item)) : []);
