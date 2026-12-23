// 文華路96巷與校園西南角。規則見 docs/技術規範.md 第 9 節第 203 條；x 往東、z 往南，尺寸是公尺。
const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const f = (spec) => Object.freeze(spec);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const look = (tint, roughness, extra = {}) => f({ tint, roughness, metalness: 0, weather: null, ...extra });

export const SOUTH_LOOK = f({
  laneStone: look(0xe9e5dc, 0.95, { texture: "brushed_concrete", meters: 1.2, gain: 1.75, weather: "masonry" }),
  laneFoot: look(0xe9e5dc, 0.95, { texture: "brushed_concrete", meters: 1.2, gain: 1.75, weather: "masonry" }),
  laneIron: look(0x17181a, 0.6),
  laneDisc: look(0x77736b, 0.6),
  laneRed: look(0xb8605c, 0.8),
  laneGrate: look(0x2f3032, 0.9),
  laneGrateBar: look(0x6d6f70, 0.8),
  laneCover: look(0x8d7a66, 0.8),
  laneKerb: look(0xa9a69e, 0.9),
  lanePole: look(0x9aa0a2, 0.6),
  laneLamp: look(0xe9e8e0, 0.6),
  // 見第 225 條「西南角草地」。
  laneLawn: look(0x544c1e, 0.95, { texture: "grass_006", meters: 2.4, gain: 2.0, flat: true }),
  laneGrass: look(0xa294cc, 0.95, { texture: "grass_006", meters: 2.4, gain: 3.0, flat: true }),
  shedSteel: look(0x868d91, 0.6),
  shedDeck: look(0x6f6d66, 0.9),
  shedJoist: look(0x5b5a54, 0.9),
  shedRoof: look(0x6d675c, 0.9),
  shedRib: look(0x3d3933, 0.9),
  shedGreen: look(0x1a6637, 0.6),
  shedFloor: look(0x6f706d, 0.95),
  bikeDark: look(0x1b1c1f, 0.6),
  bikeGrey: look(0x55585c, 0.6),
  bikeWhite: look(0xc9cac8, 0.6),
  bikeRed: look(0x7a2a2a, 0.6),
  bikeBlue: look(0x2c4460, 0.6),
  annexGrey: look(0xd2ddff, 0.9, { texture: "concrete_wall_008", meters: 3, gain: 1.9, weather: "masonry" }),
  annexPale: look(0xdce4ff, 0.9, { texture: "concrete_wall_008", meters: 3, gain: 3.4, weather: "masonry" }),
  annexSteel: look(0x565b60, 0.7),
  annexSash: look(0xdfe2e0, 0.6),
  annexPane: look(0x6f837f, 0.35),
  annexPaneDark: look(0x46534f, 0.35),
  annexCooler: look(0xdedccf, 0.8),
  annexFan: look(0x4a4b4a, 0.8),
  annexSoffit: look(0x3f4446, 0.9),
  annexPanel: look(0xa9c2b0, 0.8),
  towerWall: look(0x94958f, 0.9),
  towerBase: look(0x83847f, 0.9),
  towerTrim: look(0xa3a4a1, 0.9),
  towerPane: look(0x2a3136, 0.35),
  towerPaneLit: look(0x55626a, 0.35),
  towerSlot: look(0x55585a, 0.9),
  towerCooler: look(0xd3d4d0, 0.8),
  tubGrey: look(0x4e4b46, 0.95),
  potGrey: look(0x837f74, 0.95),
  potWhite: look(0xd9d9d2, 0.8),
  cartBlack: look(0x2b2c2d, 0.8),
  barrierBlue: look(0x2f62a8, 0.6),
  barrierWhite: look(0xe9e9e5, 0.7),
});

export const SOUTH_SHADELESS = list("laneIron", "laneDisc", "laneRed", "laneGrate", "laneGrateBar", "laneCover", "laneGrass", "laneLawn", "lanePaver", "laneAsphalt", "shedGreen", "shedFloor", "annexSash", "annexPane", "annexPaneDark", "towerPane", "towerPaneLit", "towerCooler", "towerTrim", "towerSlot");

// 見第 203 條「地面」：長條磚沿巷道橫向錯縫；joint 是縫寬、far 是遠處淡掉的範圍（每像素幾格）。
export const LANE_PAVER = f({
  base: look(0xeceae8, 0.95, { texture: "concrete_wall_008", meters: 3.2, gain: 2.6, flat: true }),
  size: pair(0.42, 0.86), joint: 0.014, shade: 0.64, tone: 0.09, far: pair(0.25, 0.7),
});
export const LANE_ASPHALT = look(0xa09e99, 0.95, { texture: "asphalt_02", meters: 3, gain: 1.5, flat: true });
export const LANE_LIFT = 0.052;

// 見第 203 條「圍牆」：每種樣式沿用 outerWallParts.js 的柱、牆墩、鐵欄，加柱腳、欄頂外翻、圓牌。
const POST = 0.66;
const bars = (from, to) => f({ from, to, rail: 0.06, look: "laneIron", panel: "laneBars" });
const post = (height, every) => f({ size: POST, height, every, look: "laneStone", cap: 0 });
export const LANE_WALLS = f({
  west: f({ batter: f({ height: 1.58, foot: 0.82, top: 0.62, gap: 0.035, look: "laneFoot" }), post: post(3.0, 2.68), bars: bars(1.58, 3.12), ledge: f({ height: 1.24, out: 0.05 }) }),
  plain: f({ base: f({ height: 0.16, thick: 0.5, look: "laneStone" }), post: post(1.82, 3.05), bars: bars(0.16, 2.02), ledge: null }),
  east: f({ batter: f({ height: 1.0, foot: 0.76, top: 0.62, gap: 0.035, look: "laneFoot" }), post: post(2.24, 2.68), bars: bars(1.0, 2.4), ledge: f({ height: 0.72, out: 0.03 }) }),
});
// 直條扁鐵：間距與寬度照 A60 量，材質沿用 chainLink.js。
export const LANE_BARS = f({ color: 0x141517, pitch: 0.145, wire: 0.42, far: pair(0.3, 0.8), opacity: 1, roughness: 0.7, metalness: 0, diagonal: false, bars: true });
export const LANE_TIPS = f({ reach: 0.3, tilt: 0.95 });
export const LANE_DISC = f({ every: 3, radius: 0.15, thick: 0.03, drop: 0.42, sides: 14 });
export const LANE_STOP = f({ every: 0.8, radius: 0.48 });

// 見第 203 條「爬藤」：上緣高過鐵欄約 0.6，整面披到牆墩頂，再挑幾段垂到牆墩上。
const vine = (points, lift, height, width) => f({ line: line(...points), box: f({ width, height, lift }), scale: 1, lift: 0, tint: 0x4f6b2c, cards: "southVine", out: at(0, 1) });
const VINE_OUT = 0.3;
const VINES = list(
  vine([[-53, 306.0 + VINE_OUT], [-20, 303.35 + VINE_OUT], [32.6, 303.9 + VINE_OUT]], 1.7, 1.2, 0.5),
  vine([[-20, 303.4 + VINE_OUT], [-14.5, 303.45 + VINE_OUT]], 1.0, 0.75, 0.4),
  vine([[-12.5, 303.45 + VINE_OUT], [-4.0, 303.55 + VINE_OUT]], 1.05, 0.7, 0.4),
  vine([[2.0, 303.6 + VINE_OUT], [6.0, 303.65 + VINE_OUT]], 1.1, 0.65, 0.4),
  vine([[8.2, 303.65 + VINE_OUT], [15.0, 303.7 + VINE_OUT]], 0.8, 0.95, 0.4),
);

const weed = (x, z, size) => f({ line: line([x - size, z], [x + size, z]), box: f({ width: 0.22, height: 0.12 + size * 0.45, lift: 0 }), scale: 1, lift: 0, tint: 0x6f8a3c, cards: "laneWeed", out: at(0, 1) });
const WEEDS_WEST = list(weed(-150.2, 313.8, 0.6), weed(-147.6, 313.6, 0.45), weed(-142.0, 313.2, 0.3), weed(-181, 314.0, 0.35), weed(-234.4, 314.9, 0.5), weed(-222.3, 314.6, 0.55));
const WEEDS_EAST = list(weed(86.8, 306.0, 0.5), weed(-41.5, 305.9, 0.3), weed(-38.4, 305.7, 0.35), weed(28.8, 304.6, 0.5), weed(79.0, 305.8, 0.25));

const lamp = (x, z) => f({ at: at(x, z), yaw: 0 });
export const LANE_LAMP = f({ base: list(0.34, 0.5, 0.34), radius: 0.065, height: 4.4, arm: list(pair(0, 4.4), pair(0.2, 4.95), pair(0.7, 5.45), pair(1.25, 5.7)), head: list(0.24, 0.1, 0.62), sides: 10, stop: 0.28 });

const grate = (x, z) => at(x, z);
export const LANE_GRATE = f({ size: pair(0.5, 0.95), thick: 0.02, bars: 9, bar: 0.02 });
export const LANE_PAINT = f({ width: 0.12, thick: 0.03, lift: 0.025 });
export const LANE_COVER = f({ round: 0.5, square: pair(0.95, 0.7), thick: 0.025, sides: 24 });

// 建物自己的座標（u 沿正面往東、v 往北進深）換成地圖座標。
export const laneFrame = ({ origin: [x, z], yaw }) => (u, v) => at(x + u * Math.cos(yaw) - v * Math.sin(yaw), z - u * Math.sin(yaw) - v * Math.cos(yaw));

// 見第 203 條「立體停車棚」：u 由西往東、v 由南往北（往校內）。
export const SHED = f({
  origin: at(-201.4, 310.3), yaw: 0.0372,
  length: 67.2, depth: 9.6, bay: 8.4, rows: list(0.15, 4.8, 9.45),
  column: f({ flange: 0.26, web: 0.05, plate: 0.03 }),
  decks: list(4.4, 7.55), deck: 0.12, edge: pair(0.12, 0.32), joist: f({ every: 2.1, size: pair(0.12, 0.24) }),
  rail: f({ lifts: list(0.12, 0.58, 1.04, 1.5), bar: 0.07, post: 0.09, every: 2.1 }),
  roof: f({ eave: 11.7, rise: 0.95, out: 0.35, thick: 0.05, slices: 10, purlins: 8, purlin: 0.1 }),
  brace: 0.09,
  bikes: f({ every: 0.92, rows: list(1.7, 7.9), wheel: 0.27, looks: list("bikeDark", "bikeGrey", "bikeDark", "bikeWhite", "bikeDark", "bikeRed", "bikeDark", "bikeBlue"), salt: 77 }),
});

// 見第 203 條「西段樓背面」：u 由西往東（0 在 x −239），高度照 A62、A63 換算。
export const ANNEX = f({
  origin: at(-239.2, 312.3), yaw: 0.03,
  low: list(31, 6.0, 14.2), high: f({ from: 2.6, to: 31, y: pair(6.0, 9.5), depth: 13.6 }),
  belt: pair(4.85, 5.35),
  canopy: f({ from: 0.5, to: 33, y: 9.75, thick: 0.22, out: 2.2, ribs: 2.4 }),
  columns: list(13.0, 25.5), column: 0.32, columnOut: 0.75,
  windows: list(pair(3.0, 1.75), pair(8.1, 1.8), pair(12.0, 1.7), pair(15.2, 1.35), pair(17.0, 0.5), pair(17.9, 0.5), pair(22.4, 1.7)),
  sill: 6.1, head: 7.4,
  lowWindows: list(pair(1.6, 1.0), pair(5.5, 1.0), pair(9.4, 1.3), pair(12.3, 0.9), pair(15.4, 1.2)), lowSill: 3.2, lowHead: 3.9,
  pipes: list(7.0, 7.22), pipe: 0.13,
  ledge: f({ from: 16.2, to: 21.0, y: 4.5, out: 0.95, thick: 0.18 }),
  coolers: list(17.4, 18.8), cooler: list(1.15, 1.15, 0.5),
  frame: 0.07,
});
export const ANNEX_STAIR = f({ x: -240.5, z: pair(299.2, 311.6), top: 6.0, width: 1.1, steps: 30, rail: 1.0, landing: 1.5 });
export const ANNEX_FENCE = f({ line: line([-241.6, 298.8], [-241.6, 312.6]), height: 1.75, slat: 0.1, gap: 0.07 });
export const STEEL_STAIR = f({ origin: at(-207.7, 310.9), size: pair(5.2, 9.0), top: 11.4, floors: list(4.4, 7.6), post: 0.2, panel: pair(5.4, 10.8) });

// 見第 203 條「住宅大樓」：外框照臺中市建物圖資；窗、陽台、線腳的排法照 A51、A52 看到的北面與東面。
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
const WEST_WALL = line([-256.6, 314.3], [-200, 313.2], [-145, 312.6], [-126.8, 311.7]);
const wall = (style, points) => f({ style, out: at(0, 1), line: points });
const south = (parts) => f({ walls: list(), lamps: list(), grates: list(), covers: list(), paints: list(), pavers: list(), asphalts: list(), lawns: list(), sheds: false, annex: false, corner: false, towers: list(), strips: list(), planters: list(), barriers: false, vines: list(), ...parts });
const site = (view, parts, extra = {}) => f({ view, southLanes: Object.freeze([south(parts)]), ...extra });

export const SOUTH_SITES = Object.freeze([
  site(150, {
    walls: list(wall("west", WEST_WALL.slice(0, 2))),
    annex: true, corner: true,
    lamps: list(lamp(-226.8, 314.3)),
    grates: list(grate(-229.3, 315.3), grate(-222.2, 315.2), grate(-237.6, 315.5)),
    paints: list(line([-256, 315.05], [-200, 313.95])),
    pavers: list(line([-268, 319], [-257.4, 315.0], [-200, 313.4], [-200, 322.3], [-268, 324.5])),
    lawnLook: "laneLawn",
    lawns: list(line([-257.0, 299.6], [-257.0, 313.9], [-241.8, 313.6], [-241.8, 299.0])),
    vines: WEEDS_WEST.slice(4),
  }),
  site(150, {
    walls: list(wall("west", WEST_WALL.slice(1))),
    sheds: true,
    lamps: list(lamp(-185.4, 313.7), lamp(-153.9, 313.2)),
    grates: list(grate(-191.7, 314.6), grate(-187.0, 314.5), grate(-182.4, 314.4), grate(-147.0, 313.95), grate(-142.2, 313.7), grate(-137.4, 313.4), grate(-131.9, 320.6)),
    paints: list(line([-200, 313.95], [-145, 313.35], [-129, 312.55]), line([-134.6, 318.4], [-128.7, 324.6])),
    pavers: list(line([-200, 313.4], [-145, 312.8], [-126.9, 311.8], [-123.8, 311.6], [-121.3, 312.4], [-120.8, 332], [-134.4, 332], [-134.4, 320.4], [-148, 321.2], [-200, 322.3])),
    planters: list(f({ ring: line([-148, 321.2], [-134.5, 320.5], [-134.5, 332], [-148, 332]), high: 0.48 })),
    vines: WEEDS_WEST.slice(0, 4),
  }),
  site(150, {
    walls: list(wall("plain", line([-123.9, 311.5], [-56, 306.2])), wall("east", EAST_WALL.slice(0, 2))),
    lamps: list(lamp(-110.1, 311.15), lamp(-64.5, 307.5)),
    asphalts: list(line([-121.2, 311.5], [-56, 306.4], [-24.5, 303.9], [-21.0, 304.2], [-24.5, 313.0], [-45, 315.6], [-101, 319.2], [-120.9, 320.6])),
    lawns: list(line([-120.7, 320.8], [-101, 319.4], [-45, 315.8], [-31, 314.0], [-31, 345], [-120.7, 345])),
    paints: list(),
    vines: list(f({ ...VINES[0], line: VINES[0].line.slice(0, 2) }), ...WEEDS_EAST.slice(1, 3)),
  }),
  site(150, {
    walls: list(wall("east", EAST_WALL.slice(1))),
    lamps: list(lamp(-16.0, 304.15), lamp(56, 304.9), lamp(93.6, 306.1)),
    grates: list(grate(28.6, 305.0), grate(34.6, 305.2), grate(24, 304.95), grate(-17.2, 304.3), grate(78.9, 306.3), grate(84.0, 306.4), grate(62, 305.9), grate(46, 305.5)),
    covers: list(f({ kind: "round", at: at(-18.5, 306.9) }), f({ kind: "square", at: at(-20.8, 305.7) })),
    pavers: list(line([-24.5, 313.0], [-21.0, 304.2], [-20, 303.5], [32, 304.1], [92.6, 305.5], [97.2, 305.9], [97.2, 312.0], [32, 312.4])),
    strips: list(strip([[-28, 313.4], [31.5, 312.9], [92, 312.5]], 1.5)),
    barriers: true,
    vines: list(f({ ...VINES[0], line: VINES[0].line.slice(1) }), ...VINES.slice(1), WEEDS_EAST[0], WEEDS_EAST[3], WEEDS_EAST[4], f({ line: line([92.8, 316], [92.8, 341]), box: f({ width: 1.2, height: 0.9, lift: 0 }), scale: 1, lift: 0, tint: STRIP.hedge.tint, cards: "laneShrub" })),
  }),
  site(330, { towers: list(tower(63.6, 314.3, 9), tower(29.6, 315.6, 11), tower(-5.4, 316.4, 13), tower(63.6, 352, 12), tower(29.6, 352, 12)) }, { lowView: 330 }),
  site(330, { towers: list(tower(-180.6, 322.6, 14), tower(-217, 324.4, 14)) }, { lowView: 330 }),
]);

// 見第 203 條「西南角」。
const plant = (x, z, half, lift, height, width) => f({ line: line([x - half, z], [x + half, z]), box: f({ width, height, lift }), scale: 1, lift: 0, tint: 0x44622b, cards: "laneShrub" });
export const CORNER = f({
  tubs: f({ line: line([-265.4, 309.6], [-265.4, 295.4]), every: 1.06, radius: 0.5, high: 0.68, sides: 14, hedge: f({ width: 1.0, height: 0.62, lift: 0.62 }) }),
  pots: list(
    f({ at: at(-263.0, 304.6), radius: 0.4, high: 0.66, look: "potGrey" }), f({ at: at(-261.1, 304.5), radius: 0.33, high: 0.6, look: "potGrey" }), f({ at: at(-259.4, 304.3), radius: 0.32, high: 0.58, look: "potGrey" }),
    f({ at: at(-258.9, 305.8), radius: 0.24, high: 0.34, look: "potGrey" }), f({ at: at(-258.9, 307.6), radius: 0.28, high: 0.45, look: "potWhite" }), f({ at: at(-258.7, 309.2), radius: 0.3, high: 0.45, look: "potWhite" }),
  ),
  plants: list(plant(-263.0, 304.6, 0.34, 0.6, 0.5, 0.75), plant(-261.1, 304.5, 0.24, 0.55, 0.36, 0.55), plant(-259.4, 304.3, 0.2, 0.54, 0.34, 0.45), plant(-258.9, 305.8, 0.24, 0.3, 0.36, 0.5), plant(-258.9, 307.6, 0.32, 0.4, 1.35, 0.6), plant(-258.7, 309.2, 0.35, 0.4, 0.8, 0.7), f({ ...plant(-258.6, 312.0, 1.2, 0.35, 0.6, 1.1), line: line([-259.0, 311.0], [-257.2, 313.0]) })),
  cart: f({ at: at(-258.6, 311.6), yaw: -0.84, size: list(2.0, 0.42, 0.7) }),
});

export const BARRIER = f({ posts: list(at(99.6, 299.4), at(99.6, 292.6)), box: list(0.4, 1.05, 0.45), arm: f({ y: 0.95, length: 2.9, size: 0.09 }) });

// 見第 203 條「樹」。
const tree = (x, z, kit, scale, dim, extra = {}) => f({ at: at(x, z), kit, scale, dim, free: true, ...extra });
export const SOUTH_TREES = list(
  tree(-22.4, 301.9, "spread", 1.15, 0.95), tree(-9.3, 300.6, "spread", 0.9, 0.95), tree(4.6, 300.7, "spread", 0.92, 0.95), tree(16.4, 300.8, "spread", 0.86, 0.9), tree(-139.0, 325.0, "canopy", 1.35, 0.6),
  tree(-266.2, 289.5, "round", 1.15, 0.7),
  tree(-252.7, 304.2, "banyan", 1.9, 0.5), tree(-248.6, 304.4, "banyan", 1.75, 0.5),
  tree(-114.6, 326.4, "banyan", 1.5, 0.45), tree(-101.0, 323.4, "banyan", 1.2, 0.55), tree(-86.0, 322.6, "round", 1.6, 0.6), tree(-71.0, 321.8, "banyan", 1.1, 0.6), tree(-57.0, 320.4, "round", 1.55, 0.6), tree(-43.0, 319.6, "banyan", 1.0, 0.6),
  tree(98.6, 314.0, "canopy", 0.85, 0.6),
);
// 原本 outerWallConfig.js 的六棵由前六棵原位取代，後面各棵樹的方向才不會跟著變。
export const SOUTH_TREE_SWAP = 6;

// cities.js 的 walkBeyond。
export const LANE_WALK = Object.freeze([
  [-268, 300, -148, 322], [-148, 300, -121, 331], [-121, 300, -31, 332], [-31, 300, 32, 312.8], [32, 285, 96, 312.4], [96, 285, 118, 321],
].map((rect) => Object.freeze(rect)));

// 被取代的平面圖建築（cities.js 的 absent）：兩棟一層的停車棚與已拆掉的西南角平房。
export const SOUTH_ABSENT = Object.freeze([at(-170, 308), at(-220, 309), at(-250, 311), at(-266, 315.7)]);

// A58、A61 牆腳停的三台機車（scooterRowConfig.js 的 lines）；每段線只放得下一台，車身順著牆。
const parked = (x, z) => f({ line: line([x - 0.8, z], [x + 0.8, z]), turn: 0, model: "scooter" });
export const LANE_SCOOTERS = list(parked(-187.8, 314.75), parked(-183.5, 314.6), parked(-30.8, 305.5));
