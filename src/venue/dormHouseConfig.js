import { FAR_BARS } from "./minquanSchoolConfig.js";
import { COS, SIN, spot } from "../city/minquanFrame.js";

const f = Object.freeze;
const list = (...items) => f(items);
const span = (from, to) => f([from, to]);
const ORIGIN = f({ a: 205, o: -25.4 });
const along = (a) => Math.round((ORIGIN.a - a) * 100) / 100;
const spanA = (a0, a1) => span(along(a1), along(a0));
const volume = (x, y, z, material) => f({ x, y, z, material });

const WALL = "mqStucco";
const FACE = 0.5;
const EAVE = 7.5;

export const DORM_HOUSE_GONE = list(6.1, -217.4);
export const DORM_HOUSE_AT = f({ at: spot(ORIGIN.a, ORIGIN.o), toward: spot(142.5, ORIGIN.o) });

export const DORM_HOUSE = f({
  face: FACE,
  wall: WALL,
  volumes: list(
    volume(spanA(172.7, 193.9), span(0, EAVE), span(FACE, 13.6), WALL),
    volume(spanA(167.6, 172.7), span(0, 8), span(-0.1, 13.6), WALL),
    volume(spanA(142.5, 167.6), span(0, EAVE), span(2, 15), WALL),
    volume(spanA(190.1, 202.2), span(0, 4.9), span(0, 9), "mqBrick"),
    volume(spanA(202.2, 204.6), span(0, 5.4), span(0.2, 9), "mqPink"),
    volume(spanA(194.2, 203.4), span(0, 6.6), span(9, 14), WALL),
  ),
  eaves: list(volume(spanA(172.4, 194.6), span(EAVE, EAVE + 0.42), span(-0.1, 14), "mqEave"), volume(spanA(142.3, 167.6), span(EAVE, EAVE + 0.35), span(1.5, 15.2), "mqEave")),
  copings: list(volume(spanA(190, 202.3), span(4.9, 5.02), span(-0.08, 9), "mqCoping"), volume(spanA(172.7, 193.9), span(5.72, 5.8), span(FACE - 0.14, FACE), "mqLedge"), volume(spanA(172.7, 191), span(3.98, 4.1), span(FACE - 0.95, FACE), "mqLedgeDim"), volume(spanA(167.4, 172.8), span(8, 8.16), span(-0.7, 6), "mqLedge")),
  windows: list(list(173.6, 176.2, 4), list(176.8, 179.7, 4), list(181.1, 184.1, 4), list(184.8, 185.8, 1), list(186.9, 187.7, 1), list(189.3, 192.7, 5)),
  lower: list(list(174.2, 177.4, 4), list(178.6, 180.4, 2), list(182, 185.4, 4), list(186.6, 189.6, 4)),
  window: f({ upper: span(6.05, 7.35), low: span(2.55, 3.75), rim: 0.07, glass: list("mqPane", "mqPanePale", "mqPaneDeep"), frame: "mqFrame" }),
  bay: f({ u: spanA(170.7, 172.1), y: span(5.95, 7.4), glass: "mqPaneTeal", plane: -0.1 }),
  endWindow: f({ z: span(1.1, 1.9), y: span(6.05, 7.3), glass: "mqPaneDark" }),
  coolers: f({ upper: list(173.4, 175.7, 179, 182.6, 186.1, 188.8), low: list(182.5, 186.2, 189.2), lifts: span(4.8, 2.3), size: list(0.82, 0.6, 0.32), body: "mqCooler", grill: "mqGrill", fan: 0.23, bracket: 0.05, stain: f({ color: "mqStain", width: 0.16, drop: 0.62 }) }),
  weather: f({ x: spanA(173, 193.6), every: 0.62, width: span(0.05, 0.2), rows: list(list(EAVE - 0.02, 0.3, 1.5), list(5.7, 0.4, 1.6), list(3.96, 0.3, 1.5)), color: "mqStain", peel: f({ every: 3.1, y: span(0.5, 5.2), size: span(0.25, 0.75), sides: 9, color: "mqStuccoWorn" }) }),
  posts: f({ spots: list(172.7, 180.8, 187.8, 192.6), out: 0.12, size: 0.1, top: 9.35, color: "mqPost", brace: f({ reach: 1.15, from: 8.45, thick: 0.06 }) }),
  shed: f({ x: spanA(172, 194.9), front: -0.75, ridge: 6.8, back: 14.3, low: 9.35, high: 9.95, thick: 0.06, soffit: "mqSoffit", top: "mqTin", trim: "mqTrim", edge: "mqEdge", purlins: list(1, 3, 5), purlin: 0.08 }),
  parapet: f({ rail: span(8, 8.8), every: 0.28, bar: 0.035, color: "mqRailDark", back: 9.5 }),
  stair: f({ x: span(9.7, 10.8), from: list(2.4, 7.85), to: list(8, 5.02), count: 13, color: "mqStair", rail: 0.95, pipe: 0.05 }),
  pipe: f({ x: 11, z: 3.4, size: 0.16, high: 7.6, color: "mqPipe" }),
});

const ring = ([x0, x1], [z0, z1]) => list(list(x0, z0), list(x1, z0), list(x1, z1), list(x0, z1));
export const DORM_HOUSE_SOLIDS = f(DORM_HOUSE.volumes.map(({ x, z }) => ring(x, z)));

export const DORM_WALL_STAIN = f({ every: 0.42, front: 0.125, thick: 0.008, tones: f([0x716a5e, 0x8d8677]), cap: f({ y: 2.2, high: span(0.04, 0.22) }), streak: f({ share: 0.8, width: span(0.03, 0.16), drop: span(0.2, 1.05) }) });
export const DORM_RAIL = f({ line: FAR_BARS.line, every: 2.6, post: 0.07, lifts: list(2.38, 3.2), pipe: 0.045, foot: 2.2, high: 1.12, color: FAR_BARS.color });

const vine = (from, to, lift, height) => f({ line: list(spot(from, -17.6), spot(to, -17.6)), box: f({ width: 0.55, height, lift }), scale: 1, lift: 0, tint: 0x4c6428, cards: "southVine", out: f([COS, SIN]) });
export const DORM_GREENS = list(f({ view: 55, hedges: list(vine(190.2, 194.6, 2.75, 0.75), vine(194.6, 198.2, 2.55, 0.9)) }));
const bench = (from, to) => f({ line: list(spot(from, -14.6), spot(to, -14.6)), kind: "darkBench", fullOnly: true });
export const DORM_BENCHES = list(bench(178.2, 179.8), bench(183.8, 185.5), bench(189.6, 191.2));
