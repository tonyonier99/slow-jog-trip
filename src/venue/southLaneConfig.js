import { QUALITY } from "../quality.js";
import { NIGHT_LIGHTS } from "./southNightConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const f = (spec) => Object.freeze(spec);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const look = (tint, roughness, extra = {}) => f({ tint, roughness, metalness: 0, weather: null, ...extra });

export const SOUTH_LOOK = f({
  laneStone: look(0xcfc9c4, 0.95, { texture: "concrete_floor_01", meters: 0.85, gain: 1.02, weather: "masonry" }),
  laneFoot: look(0xcfc9c4, 0.95, { texture: "concrete_floor_01", meters: 0.85, gain: 1.02, weather: "masonry" }),
  laneIron: look(0x17181a, 0.6),
  laneDisc: look(0x77736b, 0.6),
  laneRed: look(0xb84a58, 0.8),
  laneGrate: look(0x232425, 0.8),
  laneGrateBar: look(0x45474a, 0.8),
  laneCover: look(0x5a5048, 0.8),
  laneCoverRib: look(0x857668, 0.75),
  laneKerb: look(0x8c8a85, 0.9),
  lanePole: look(0x7f8587, 0.6),
  laneLamp: look(0xe9e8e0, 0.6),
  laneLawn: look(0xeaf2d0, 0.95, { texture: "grass_004", meters: 3.4, gain: 1.15, flat: true }),
  laneSoil: look(0xa8866a, 0.95, { texture: "leafy_grass", meters: 2.9, gain: 0.3 }),
  laneGrass: look(0xa294cc, 0.95, { texture: "grass_006", meters: 2.4, gain: 3.0, flat: true }),
  shedSteel: look(0x6f7679, 0.6),
  shedTin: look(0xcfc9bb, 0.85, { texture: "corrugated_iron", meters: 1.1, gain: 0.66 }),
  shedJoist: look(0x5b5a54, 0.9),
  shedRib: look(0x3d3933, 0.9),
  shedGreen: look(0x0f5229, 0.6),
  shedFloor: look(0x6f706d, 0.95),
  annexGrey: look(0xd6d4da, 0.9, { texture: "concrete_wall_007", meters: 3.4, gain: 1.05, weather: "masonry" }),
  annexPale: look(0xdce4ff, 0.9, { texture: "concrete_wall_008", meters: 3, gain: 3.4, weather: "masonry" }),
  annexSteel: look(0x3f4347, 0.7),
  annexSash: look(0xdfe2e0, 0.6),
  annexPane: look(0x6f837f, 0.35),
  annexPaneDark: look(0x46534f, 0.35),
  annexCooler: look(0xdedccf, 0.8),
  annexFan: look(0x4a4b4a, 0.8),
  annexSoffit: look(0x2c2f30, 0.9),
  annexPanel: look(0xa9c2b0, 0.8),
  annexCable: look(0x17181a, 0.8),
  annexCage: look(0x8d9190, 0.6),
  towerWall: look(0x94958f, 0.9),
  towerBase: look(0x83847f, 0.9),
  towerTrim: look(0xa3a4a1, 0.9),
  towerPane: look(0x2a3136, 0.35),
  towerPaneLit: look(0x55626a, 0.35),
  towerSlot: look(0x55585a, 0.9),
  towerCooler: look(0xd3d4d0, 0.8),
  tubGrey: look(0x5b5750, 0.95),
  banyanBark: look(0xb4aca4, 0.95, { texture: "bark_014", meters: 1.9, gain: 0.55 }),
  potGrey: look(0x837f74, 0.95),
  potWhite: look(0xd9d9d2, 0.8),
  cartBlack: look(0x2b2c2d, 0.8),
  barrierBlue: look(0x2f62a8, 0.6),
  barrierWhite: look(0xe9e9e5, 0.7),
});

export const SOUTH_SHADELESS = list("laneIron", "laneDisc", "laneRed", "laneGrate", "laneGrateBar", "laneCover", "laneCoverRib", "nightBrick", "banyanBark", "annexCable", "annexCage", "laneGrass", "laneLawn", "laneSoil", "lanePaver", "laneAsphalt", "shedGreen", "shedFloor", "annexSash", "annexPane", "annexPaneDark", "towerPane", "towerPaneLit", "towerCooler", "towerTrim", "towerSlot");

export const LANE_PAVER = f({
  base: look(0xd2dae9, 0.95, { texture: "concrete_wall_008", meters: 3.2, gain: 1.0, flat: true }),
  size: pair(0.4, 0.92), joint: 0.006, shade: 0.62, tone: 0.12, far: pair(0.25, 0.7),
  wear: 0.9, stain: f({ meters: 1.7, depth: 0.17, tint: Object.freeze([0.8, 0.74, 0.64]) }), spot: f({ meters: 0.16, from: 0.76, to: 0.9, depth: 0.16 }), dirt: f({ reach: 0.07, depth: 0.2 }), chip: 0.12,
});
export const LANE_LAWN_WEAR = f({ meters: 2.6, tile: 3.4, tint: Object.freeze([1.35, 0.92, 0.95]), from: 0.4, to: 0.66, depth: 0.9 });
export const LANE_RED = f({ meters: 0.09, wide: 0.8, from: 0.74, to: 0.82 });
export const LANE_ASPHALT = look(0xacb6c8, 0.95, { texture: "concrete_floor_01", meters: 1.7, gain: 0.46, flat: true });
export const LANE_LIFT = 0.052;

const POST = 0.66;
const bars = (from, to) => f({ from, to, rail: 0.06, look: "laneIron", panel: "laneBars" });
const post = (height, every) => f({ size: POST, height, every, look: "laneStone", cap: 0 });
export const LANE_WALLS = f({
  west: f({ batter: f({ height: 1.58, foot: 0.82, top: 0.62, gap: 0.035, look: "laneFoot" }), post: post(3.0, 2.68), bars: bars(1.58, 3.12), ledge: f({ height: 1.24, out: 0.05 }) }),
  plain: f({ base: f({ height: 0.16, thick: 0.5, look: "laneStone" }), post: post(1.82, 3.05), bars: bars(0.16, 2.02), ledge: null }),
  east: f({ batter: f({ height: 1.0, foot: 0.76, top: 0.62, gap: 0.035, look: "laneFoot" }), post: post(2.24, 2.68), bars: bars(1.0, 2.4), ledge: f({ height: 0.72, out: 0.03 }) }),
});
export const LANE_BARS = f({ color: 0x141517, pitch: 0.145, wire: 0.42, far: pair(0.3, 0.8), opacity: 1, roughness: 0.7, metalness: 0, diagonal: false, bars: true });
export const LANE_TIPS = f({ reach: 0.34, tilt: 1.12, beam: 0.055 });
const SHED_BACK = f({ line: line([-200.6, 299.2], [-139.4, 298.0]), box: f({ width: 1.1, height: 2.7, lift: 0 }), scale: 1, lift: 0, tint: 0x2f4420, cards: "laneBack", out: at(0, 1) });
export const LANE_DISC = f({ every: 3, radius: 0.15, thick: 0.03, drop: 0.42, sides: 14 });
export const LANE_STOP = f({ every: 0.8, radius: 0.48 });

const VINE_ENDS = pair(-53.4, 32.8);
const VINE_HEM = list(pair(-53, 1.6), pair(-40, 1.5), pair(-29, 1.35), pair(-22, 1.1), pair(-17, 0.5), pair(-8, 0.35), pair(3, 0.4), pair(12, 0.6), pair(20, 1.0), pair(28, 1.15), pair(32, 1.4));
const VINE_CARDS = f({ above: 0.62, top: 2.78, width: 1.12 });
const vineLeaves = ([x0, z0, hem0], [x1, z1, hem1]) => {
  const lift = (hem0 + hem1) / 2 + VINE_CARDS.above;
  return f({ line: line([x0, z0], [x1, z1]), box: f({ width: VINE_CARDS.width, height: VINE_CARDS.top - lift, lift }), scale: 1, lift: 0, cards: "southVine", cardsOnly: true, out: at(0, 1) });
};
const vineRuns = (points, stops) => [
  f({ skin: "vine", drape: "south", line: line(...points), out: at(0, 1), hem: VINE_HEM, ends: VINE_ENDS, scale: 1, lift: 0 }),
  ...stops.slice(1).map((stop, index) => vineLeaves(stops[index], stop)),
];
const VINES_WEST = vineRuns([[-53.4, 306.0], [-20, 303.3]], [[-52.6, 305.95, 1.65], [-40, 304.9, 1.5], [-29, 304.05, 1.35], [-20, 303.3, 1.0]]);
const VINES_EAST = vineRuns([[-20, 303.3], [32.8, 303.92]], [[-20, 303.3, 0.7], [-8, 303.44, 0.4], [3, 303.57, 0.42], [14, 303.7, 0.7], [24, 303.81, 1.05], [32, 303.9, 1.4]]);

const clump = (x, z, wide, count, tall) => f({ at: at(x, z), reach: pair(wide, 0.13), count, tall });
const sprouts = (from, to, every) => Array.from({ length: Math.floor((to[0] - from[0]) / every) }, (_, index) => (index + 0.35 + ((index * 7) % 5) * 0.13) * every).map((far, index) => {
  const share = far / (to[0] - from[0]);
  return clump(from[0] + far, from[1] + (to[1] - from[1]) * share, 0.1 + ((index * 3) % 4) * 0.08, 2 + ((index * 5) % 3), pair(0.07, 0.19));
});
const weeds = (...tufts) => f({ skin: "vine", tufts: Object.freeze(tufts), line: line(tufts[0].at, tufts.at(-1).at), scale: 1, lift: 0 });
const WEEDS_ANNEX = weeds(clump(-233.2, 314.42, 0.42, 9, pair(0.1, 0.26)), clump(-226.6, 314.3, 0.5, 9, pair(0.1, 0.24)), ...sprouts([-255, 314.83], [-201, 313.78], 3.1));
const WEEDS_SHED = weeds(clump(-152.4, 313.25, 0.75, 26, pair(0.3, 0.72)), clump(-150.4, 313.24, 0.45, 10, pair(0.18, 0.42)), clump(-147.9, 313.2, 0.42, 20, pair(0.3, 0.7)), ...sprouts([-199, 313.75], [-153.5, 313.25], 3.3), ...sprouts([-146.5, 313.15], [-133.0, 312.5], 2.6));
const WEEDS_MID = weeds(clump(-44.2, 305.82, 0.3, 9, pair(0.16, 0.42)), clump(-43.2, 305.72, 0.22, 6, pair(0.16, 0.36)), clump(-46.1, 305.95, 0.2, 5, pair(0.1, 0.24)), ...sprouts([-127, 312.05], [-57, 306.7], 3.7), ...sprouts([-55, 306.7], [-21, 303.95], 2.3));
const WEEDS_EAST = weeds(clump(87.6, 305.78, 0.45, 13, pair(0.24, 0.55)), clump(78.7, 305.6, 0.22, 6, pair(0.14, 0.3)), clump(30.2, 304.45, 0.5, 11, pair(0.12, 0.28)), ...sprouts([-19, 303.9], [91, 305.85], 2.9));

const lamp = (x, z) => f({ at: at(x, z), yaw: 0 });
export const LANE_LAMP = f({ base: list(0.3, 0.42, 0.3), radius: 0.06, armThick: 0.075, height: 4.4, arm: list(pair(0, 4.4), pair(0.2, 4.95), pair(0.7, 5.45), pair(1.25, 5.7)), head: list(0.24, 0.1, 0.62), sides: 10, stop: 0.28 });

const grate = (x, z) => at(x, z);
export const LANE_GRATE = f({ size: pair(0.98, 0.52), thick: 0.02, bars: 17, bar: 0.022, rim: 0.035 });
export const LANE_PAINT = f({ width: 0.12, thick: 0.03, lift: 0.025 });
export const LANE_COVER = f({ round: 0.46, square: pair(0.95, 0.7), thick: 0.02, sides: 28, rib: f({ every: 0.105, wide: 0.035, high: 0.007 }), ring: 0.05 });

export const laneFrame = ({ origin: [x, z], yaw }) => (u, v) => at(x + u * Math.cos(yaw) - v * Math.sin(yaw), z - u * Math.sin(yaw) - v * Math.cos(yaw));

export const SHED = f({
  origin: at(-201.4, 312.35), yaw: 0.0105,
  length: 63.8, depth: 9.6, bay: 5.8, rows: list(0.15, 4.8, 9.45),
  column: f({ flange: 0.2, web: 0.04, plate: 0.025 }),
  decks: list(3.15, 5.3), deck: 0.09, edge: pair(0.09, 0.22), joist: f({ every: 1.45, size: pair(0.09, 0.16) }),
  rail: f({ lifts: list(0.1, 0.41, 0.72, 1.03), bar: 0.05, post: 0.065, every: 1.45 }),
  roof: f({ eave: 8.15, rise: 1.15, out: 0.25, thick: 0.05, slices: 10, purlins: 8, purlin: 0.08 }),
  brace: 0.07,
  bikes: f({ rows: list(1.7, 7.9) }),
});

export const ANNEX = f({
  origin: at(-239.2, 312.3), yaw: 0.03,
  low: list(31, 6.85, 14.2), high: f({ from: 2.6, to: 31, y: pair(6.85, 8.7), depth: 13.6 }),
  belt: pair(3.95, 4.55),
  canopy: f({ from: -0.2, to: 33, y: 6.85, thick: 0.16, out: 2.3, ribs: 1.9 }),
  eave: f({ y: 8.7, thick: 0.24, out: 1.1 }), deckRail: f({ lifts: list(0.55, 1.05), bar: 0.05, every: 1.9 }),
  columns: list(13.0, 25.5), column: 0.32, columnOut: 0.75,
  windows: list(pair(3.1, 1.8), pair(6.05, 1.65), pair(9.1, 1.5), pair(11.9, 1.55), pair(14.7, 1.4), pair(15.95, 0.45), pair(16.85, 0.5), pair(22.4, 1.7)),
  sill: 5.28, head: 6.6,
  lowWindows: list(pair(2.0, 1.0), pair(5.8, 0.8), pair(8.9, 1.15), pair(11.1, 0.9), pair(15.4, 1.2)), lowSill: 2.95, lowHead: 3.6,
  pipes: list(7.3, 7.52), pipe: 0.13,
  ledge: f({ from: 15.6, to: 20.6, y: 4.42, out: 0.95, thick: 0.18 }),
  coolers: list(17.1, 18.6), cooler: list(1.15, 1.15, 0.5),
  frame: 0.07,
  trim: f({ y: 4.66, high: 0.06, out: 0.05 }),
  cables: list(f({ from: 0.6, to: 12.8, y: 4.72, sag: 0.16, out: 0.62 }), f({ from: 5.2, to: 13.2, y: 4.55, sag: 0.34, out: 0.66 }), f({ from: 12.8, to: 25.4, y: 4.8, sag: 0.24, out: 0.7 }), f({ from: 13.0, to: 19.4, y: 4.2, sag: 0.3, out: 0.8 })), cable: 0.028, cableSteps: 12,
  drops: list(pair(3.9, 1.9), pair(10.6, 2.3), pair(16.1, 1.2), pair(20.6, 2.4)),
  cage: f({ grow: 0.09, bar: 0.03, every: 0.2 }),
  west: f({ beam: 3.35, size: 0.16, columns: list(1.5, 13.9) }),
});
export const ANNEX_STAIR = f({ x: -240.5, z: pair(303.4, 311.6), top: 6.7, width: 1.1, steps: 34, rail: 1.0, landing: 1.5 });
export const ANNEX_FENCE = f({ line: line([-241.6, 298.8], [-241.6, 314.0]), height: 1.75, slat: 0.12, gap: 0.05 });
export const STEEL_STAIR = f({ origin: at(-207.7, 312.3), size: pair(5.2, 9.0), top: 8.0, floors: list(3.15, 5.3), post: 0.16, panel: pair(3.9, 7.6) });

export const TOWER = f({
  bar: 9.6, core: list(11, 10), floor: 3.15, base: 3, baseGrow: 0.35,
  belt: f({ out: 0.12, thick: 0.18 }), cornice: f({ out: 0.55, thick: 0.5 }), crown: f({ inset: 2.2, high: 3.4, cap: 0.3, capOut: 0.5 }),
  long: list(f({ kind: "window", s: 0.07, w: 1.3 }), f({ kind: "balcony", s: 0.2, w: 3.1 }), f({ kind: "window", s: 0.345, w: 1.5 }), f({ kind: "slot", s: 0.5, w: 1.6 }), f({ kind: "window", s: 0.655, w: 1.5 }), f({ kind: "balcony", s: 0.8, w: 3.1 }), f({ kind: "window", s: 0.93, w: 1.3 })),
  short: list(f({ kind: "window", s: 0.12, w: 1.2 }), f({ kind: "balcony", s: 0.38, w: 2.4 }), f({ kind: "slot", s: 0.64, w: 1.2 }), f({ kind: "window", s: 0.86, w: 1.2 })),
  window: f({ low: 1.0, high: 2.3 }), balcony: f({ rail: 1.05, out: 1.05, head: 2.75 }),
  cooler: list(0.8, 0.62, 0.35), salt: 19,
});
const tower = (x, z, floors, wide = 27.6, deep = 28.6) => f({ at: at(x, z), size: pair(wide, deep), floors });

const strip = (points, width) => f({ line: line(...points), width });
export const STRIP = f({ kerb: 0.22, high: 0.22, hedge: f({ width: 0.95, height: 0.85, tint: 0x3f5a26, cards: "laneShrub" }) });

const EAST_WALL = line([-56, 306.2], [-20, 303.3], [32, 303.9], [92.4, 305.3]);
const WEST_WALL = line([-257.6, 314.35], [-200, 313.2], [-145, 312.6], [-132.9, 312.1]);
const wall = (style, points) => f({ style, out: at(0, 1), line: points });
const south = (parts) => f({ walls: list(), night: false, lamps: list(), grates: list(), covers: list(), paints: list(), pavers: list(), asphalts: list(), lawns: list(), sheds: false, annex: false, corner: false, towers: list(), strips: list(), planters: list(), barriers: false, bank: false, vines: list(), ...parts });
const site = (view, parts, extra = {}) => f({ view, southLanes: Object.freeze([south(parts)]), ...extra });

export const SOUTH_SITES = Object.freeze([
  site(150, {
    walls: list(wall("west", WEST_WALL.slice(0, 2))),
    annex: true, corner: true, night: true,
    lamps: list(lamp(-227.8, 314.35)),
    grates: list(grate(-230.2, 314.75), grate(-225.2, 314.65), grate(-237.6, 314.95)),
    paints: list(line([-256, 315.05], [-200, 313.95])),
    pavers: list(line([-268, 319], [-257.4, 315.0], [-200, 313.4], [-200, 322.3], [-268, 324.5])),
    lawnLook: "laneLawn",
    lawns: list(line([-258.2, 299.6], [-257.7, 307.2], [-258.9, 310.4], [-259.3, 314.4], [-241.8, 313.6], [-241.8, 299.0])),
    asphalts: list(line([-264.9, 288.5], [-258.1, 288.5], [-258.1, 299.6], [-257.6, 307.2], [-258.8, 310.4], [-259.2, 314.9], [-264.9, 316.4])),
    vines: list(WEEDS_ANNEX),
  }, { lights: NIGHT_LIGHTS }),
  site(150, {
    walls: list(wall("west", WEST_WALL.slice(1))),
    sheds: true,
    lamps: list(lamp(-187.5, 313.75), lamp(-153.9, 313.2)),
    grates: list(grate(-193.7, 314.25), grate(-188.7, 314.2), grate(-183.6, 314.1), grate(-147.2, 313.75), grate(-142.6, 313.6), grate(-137.4, 313.4), grate(-136.2, 319.9)),
    covers: list(f({ kind: "round", at: at(-131.3, 317.8) })),
    paints: list(line([-200, 313.95], [-145, 313.35], [-134.2, 312.9]), line([-137.3, 318.7], [-133.7, 322.9], [-133.2, 331.8])),
    pavers: list(line([-200, 313.4], [-145, 312.8], [-132.1, 312.05], [-129.0, 311.95], [-127.1, 312.4], [-126.9, 332], [-138.9, 332], [-138.9, 320.7], [-153, 321.3], [-200, 322.3])),
    planters: list(f({ ring: line([-153, 321.3], [-138.9, 320.8], [-138.9, 332], [-153, 332]), high: 0.72 })),
    vines: list(WEEDS_SHED, SHED_BACK),
  }),
  site(150, {
    walls: list(wall("plain", line([-130.07, 311.98], [-56, 306.2])), wall("east", EAST_WALL.slice(0, 2))),
    lamps: list(lamp(-110.9, 311.0), lamp(-64.5, 307.5)),
    bank: true,
    asphalts: list(line([-127.0, 311.9], [-56, 306.4], [-35.4, 304.7], [-38.2, 306.4], [-41.5, 313.6], [-45, 315.6], [-101, 318.6], [-126.9, 320.2])),
    lawns: list(line([-66, 317.0], [-45, 315.8], [-31, 314.0], [-31, 345], [-126.7, 345], [-126.7, 331.6], [-66, 331.6])),
    paints: list(),
    vines: list(...VINES_WEST, WEEDS_MID),
  }),
  site(150, {
    walls: list(wall("east", EAST_WALL.slice(1))),
    lamps: list(lamp(-23.8, 304.45), lamp(56, 304.9), lamp(93.6, 306.1)),
    grates: list(grate(29.7, 304.85), grate(34.6, 304.95), grate(22, 304.75), grate(-10.6, 304.4), grate(79.2, 306.1), grate(83.6, 306.15), grate(62, 305.7), grate(46, 305.3)),
    covers: list(f({ kind: "round", at: at(-26.4, 307.1) }), f({ kind: "square", at: at(-29.0, 305.9) })),
    pavers: list(line([-28, 314.0], [-41.6, 313.7], [-38.2, 306.3], [-35.4, 304.6], [-20, 303.5], [32, 304.1], [92.6, 305.5], [97.2, 305.9], [97.2, 312.0], [32, 312.4])),
    strips: list(strip([[-28, 313.4], [31.5, 312.9], [92, 312.5]], 1.5)),
    barriers: true,
    vines: list(...VINES_EAST, WEEDS_EAST, f({ line: line([92.8, 316], [92.8, 341]), box: f({ width: 1.2, height: 0.9, lift: 0 }), scale: 1, lift: 0, tint: STRIP.hedge.tint, cards: "laneShrub" })),
  }),
  site(330, { towers: list(tower(63.6, 314.3, 9), tower(29.6, 315.6, 11), tower(-5.4, 316.4, 13), tower(63.6, 352, 12), tower(29.6, 352, 12)) }, { lowView: 330 }),
  site(330, { towers: list(tower(-180.6, 322.6, 14), tower(-217, 324.4, 14)) }, { lowView: 330 }),
]);

const plant = (x, z, half, lift, height, width) => f({ line: line([x - half, z], [x + half, z]), box: f({ width, height, lift }), scale: 1, lift: 0, tint: 0x44622b, cards: "laneShrub" });
export const CORNER = f({
  tubs: f({ line: line([-265.4, 312.6], [-265.4, 291.6]), every: 1.12, radius: 0.54, high: 0.72, sides: 18, rings: list(0.2, 0.42), hedge: f({ width: 0.95, height: 0.5, lift: 0.66 }) }),
  pots: list(
    f({ at: at(-263.0, 304.6), radius: 0.4, high: 0.66, look: "potGrey" }), f({ at: at(-261.1, 304.5), radius: 0.33, high: 0.6, look: "potGrey" }), f({ at: at(-259.4, 304.3), radius: 0.32, high: 0.58, look: "potGrey" }),
    f({ at: at(-258.9, 305.8), radius: 0.24, high: 0.34, look: "potGrey" }), f({ at: at(-258.9, 307.6), radius: 0.28, high: 0.45, look: "potWhite" }), f({ at: at(-258.7, 309.2), radius: 0.3, high: 0.45, look: "potWhite" }),
  ),
  plants: list(plant(-263.0, 304.6, 0.34, 0.6, 0.5, 0.75), plant(-261.1, 304.5, 0.24, 0.55, 0.36, 0.55), plant(-259.4, 304.3, 0.2, 0.54, 0.34, 0.45), plant(-258.9, 305.8, 0.24, 0.3, 0.36, 0.5), plant(-258.9, 307.6, 0.2, 0.4, 1.1, 0.36), plant(-258.7, 309.2, 0.2, 0.4, 0.5, 0.36), f({ ...plant(-259.4, 310.2, 0.9, 0.36, 0.42, 0.55), line: line([-259.6, 309.3], [-259.1, 310.9]) }), f({ ...plant(-258.4, 311.0, 0.8, 0.02, 0.16, 0.42), line: line([-258.6, 310.6], [-257.9, 311.5]) })),
  cart: f({ at: at(-259.45, 310.2), yaw: -1.2, size: list(2.0, 0.42, 0.7) }),
});

export const BARRIER = f({ posts: list(at(99.6, 299.4), at(99.6, 292.6)), box: list(0.4, 1.05, 0.45), arm: f({ y: 0.95, length: 2.9, size: 0.09 }) });

const tree = (x, z, kit, scale, dim, extra = {}) => f({ at: at(x, z), kit, scale, dim, free: true, ...extra });
export const SOUTH_TREES = list(
  tree(-30.0, 304.0, "round", 1.36, 1.9, { squash: 0.92, boxed: true }), tree(-14.6, 303.25, "canopy", 0.9, 1.8, { squash: 0.86, boxed: true }), tree(-6.9, 303.35, "canopy", 0.96, 1.8, { squash: 0.86, boxed: true }), tree(3.2, 303.45, "canopy", 0.84, 1.8, { squash: 1.08, boxed: true }), tree(-142.2, 321.6, "canopy", 1.35, 0.5, { boxed: true }),
  tree(-266.2, 289.5, "round", 1.15, 0.7),
  tree(-252.9, 304.2, "banyan", 1.3, 0.5, { squash: 1.55 }), tree(-250.4, 304.7, "banyan", 1.26, 0.5, { squash: 1.05 }),
  tree(-116.2, 321.6, "banyan", 1.42, 0.32, { squash: 1.45, boxed: true }), tree(-106.8, 324.6, "banyan", 1.36, 0.36, { squash: 1.1, boxed: true }), tree(-96.6, 321.6, "round", 1.8, 0.5, { boxed: true }), tree(-71.0, 321.8, "banyan", 1.1, 0.6, { boxed: true }), tree(-57.0, 320.4, "round", 1.55, 0.6), tree(-43.0, 319.6, "banyan", 1.0, 0.6),
  tree(98.6, 314.0, "canopy", 0.85, 0.6),
  tree(-265.2, 276.8, "round", 0.9, 1.1), tree(-261.2, 280.2, "round", 1.95, 0.9), tree(-265.2, 281.6, "round", 1.0, 1.1), tree(-257.0, 301.0, "banyan", 1.12, 0.5, { squash: 1.35 }),
  tree(-127.8, 302.6, "canopy", 1.2, 0.42, { squash: 0.62 }),
);
export const SOUTH_TREE_SWAP = 6;

export const LANE_WALK = Object.freeze([
  [-268, 300, -148, 322], [-148, 300, -121, 331], [-121, 300, -31, 332], [-31, 300, 32, 312.8], [32, 285, 96, 312.4], [96, 285, 118, 321],
].map((rect) => Object.freeze(rect)));

export const SOUTH_ABSENT = Object.freeze([at(-170, 308), at(-220, 309), at(-250, 311), at(-266, 315.7)]);

const parked = (x, z) => f({ line: line([x - 0.8, z], [x + 0.8, z]), turn: 0, model: "scooter" });
export const LANE_SCOOTERS = list(parked(-189.7, 314.6), parked(-185.3, 314.5), parked(-38.0, 305.75));

const SHED_RUN = f({ inset: 0.45, pitch: 0.92, fineEvery: 0, coarse: QUALITY.id === "low" ? 0 : 1 });
const shedAt = laneFrame(SHED);
const shedBays = Array.from({ length: Math.round(SHED.length / SHED.bay) }, (_, index) => index * SHED.bay);
export const SHED_SCOOTERS = list(...SHED.bikes.rows.flatMap((v) => shedBays.map((u) => f({
  line: line(shedAt(u + SHED_RUN.inset, v), shedAt(u + SHED.bay - SHED_RUN.inset, v)), turn: Math.PI / 2, pitch: SHED_RUN.pitch, inside: true, model: "scooter", fineEvery: SHED_RUN.fineEvery, coarse: SHED_RUN.coarse,
}))));
