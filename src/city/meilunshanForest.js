import { QUALITY } from "../quality.js";
import { BANYAN_ISLAND, C28_YARD, MEILUNSHAN_GROUND, NORTH_CURVE_EDGE, START_SLOPE, STATUE, WEDGE_EDGE, XINXING_SOUTH } from "./meilunshanLook.js";
import { SHRINE } from "./meilunshanShrine.js";
import { SHRINE_GROVES, SHRINE_ROWS, SHRINE_SHADE, SHRINE_TREES, SHRINE_ZONE } from "./meilunshanShrineWoods.js";
import { ROADSIDE, XINXING_DITCH } from "./meilunshanRoadside.js";
import { ROW_POT_ROWS } from "./meilunshanRow.js";
import { HILL_LITTER, HILL_THICKET, HILL_WILD_SHRUBS } from "./hillThicketConfig.js";

const range = (low, high) => Object.freeze([low, high]);
const ring = (...points) => Object.freeze(points.map(([x, z]) => Object.freeze([x, z])));
const HIGH = QUALITY.id === "high";
const BROAD = Object.freeze({ banyan: 3, spread: 3, canopy: 2 });

const PLANTER = ROADSIDE.kinds.planter;
const PLANTER_SOIL = 0.1;
const PLANTER_MIX = Object.freeze({ shrub: 1 });
const PLANTER_TINTS = Object.freeze([0xffffff, 0xdfe9c2, 0xc9dba6, 0xeee6b8]);
const PLANTER_ROWS = Object.freeze(ROADSIDE.runs.filter((run) => run.kind === "planter").map((run) => Object.freeze({ line: run.line, side: run.side, offset: run.offset, segment: PLANTER.segment, lift: PLANTER.height - PLANTER_SOIL, spacing: 0.7, scale: range(0.45, 0.75), mix: PLANTER_MIX, herbScale: range(0.55, 0.85), tints: PLANTER_TINTS })));

const MOUND_LINE = ring([-89.04, 47.35], [-102.21, 56.97]);
const MOUND_ROWS = Object.freeze([
  Object.freeze({ line: MOUND_LINE, side: 1, offset: -0.7, lift: 0.4, spacing: 0.6, scale: range(0.5, 0.7), mix: Object.freeze({ fern: 1 }), herbScale: range(0.5, 0.8) }),
  Object.freeze({ line: MOUND_LINE, side: 1, offset: 0, lift: 0.4, spacing: 1.1, scale: range(1.0, 1.4) }),
  Object.freeze({ line: MOUND_LINE, side: 1, offset: 1.3, lift: 1.0, spacing: 1.8, scale: range(1.9, 2.6) }),
]);

const STAIR_TINTS = Object.freeze([0xffffff, 0xd9e6bc, 0xc4d39c, 0xeee3b0]);

const YARD_BANK = ring([87.6, 95.0], [83.4, 89.5], [75.8, 78.0]);
const YARD_BANK_ROWS = Object.freeze([
  Object.freeze({ line: YARD_BANK, side: 1, offset: 0.9, lift: 0, spacing: 1.3, scale: range(1.4, 2.0), tints: STAIR_TINTS }),
  Object.freeze({ line: YARD_BANK, side: 1, offset: 1.8, lift: 0, spacing: 0.6, scale: range(0.5, 0.7), mix: Object.freeze({ fern: 1 }), herbScale: range(0.7, 1.1) }),
]);

const YARD_WEEDS = Object.freeze({ line: C28_YARD.wall, side: 1, offset: 0.3, lift: 0, spacing: 0.5, scale: range(0.5, 0.7), mix: Object.freeze({ fern: 1 }), herbScale: range(0.4, 0.7) });

const YARD_FRONT = ring(...START_SLOPE.ring.slice(0, 3));
const YARD_CORNER = ring([47.6, 97.5], [45.9, 99.0], [46.5, 99.6], [50.3, 104.5], [53.5, 108.6]);
const ROW_BACK = ring([56.5, 112.5], [63.5, 107.5], [69.5, 102.2], [76.5, 97.2], [85.5, 91.5], [88.5, 95.5], [79.5, 101.5], [72.5, 107], [66, 112], [59, 116.5]);

const DITCH_WEEDS = Object.freeze([
  Object.freeze({ line: XINXING_DITCH.line, side: 1, offset: XINXING_DITCH.floor[1] - 0.15, lift: 0, spacing: 0.55, scale: range(0.5, 0.7), mix: Object.freeze({ fern: 1 }), herbScale: range(0.5, 0.9) }),
  Object.freeze({ line: XINXING_DITCH.bankLine, side: 1, offset: XINXING_DITCH.bank + 0.25, lift: ROADSIDE.kinds.ditchBank.height - 0.25, spacing: 0.8, scale: range(0.5, 0.7), mix: Object.freeze({ fern: 1 }), herbScale: range(0.6, 1.0) }),
  Object.freeze({ line: YARD_FRONT, side: 1, offset: 0.25, lift: 0, spacing: 0.5, scale: range(0.45, 0.65), mix: Object.freeze({ fern: 3, shrub: 1 }), herbScale: range(0.6, 1.0) }),
  ...[0.25, -0.25].map((offset) => Object.freeze({ line: YARD_CORNER, side: 1, offset, lift: 0, spacing: 0.7, scale: range(0.6, 0.9), mix: Object.freeze({ shrub: 2, fern: 1 }), herbScale: range(0.8, 1.2) })),
]);

const WALL_BACK_LINE = ring(WEDGE_EDGE[4], WEDGE_EDGE[3], [65.25, 75.31]);
const WALL_UNDER = Object.freeze([
  Object.freeze({ line: WALL_BACK_LINE, side: 1, offset: 2.8, lift: 0, spacing: 0.7, scale: range(0.5, 0.7), mix: Object.freeze({ fern: 1 }), herbScale: range(0.8, 1.3) }),
  Object.freeze({ line: WALL_BACK_LINE, side: 1, offset: 3.4, lift: 0, spacing: 1.5, scale: range(2.4, 3.3) }),
  Object.freeze({ line: WALL_BACK_LINE, side: 1, offset: 5.2, lift: 0, spacing: 2.2, scale: range(2.8, 3.8) }),
]);

const START_WOODS = Object.freeze({ name: "start", ring: ring([30, 38], [100, 38], [100, 112], [30, 112]), edge: Object.freeze({ tall: 3, canopy: 2, round: 1 }), deep: Object.freeze({ tall: 3, canopy: 2 }), scales: Object.freeze({ edge: range(0.75, 1.0), deep: range(0.85, 1.15) }) });

const STATUE_BACK = ring([64, 74], [71, 70], [85, 60.5], [93, 55.5], [78, 54], [64, 64]);

const ISLAND_EDGE = ring(...BANYAN_ISLAND.base);
const ISLAND_ROWS = Object.freeze([
  Object.freeze({ line: ISLAND_EDGE, side: 1, offset: 1.8, lift: 0, spacing: 0.8, scale: range(0.5, 0.75), mix: Object.freeze({ fern: 2, shrub: 1 }), herbScale: range(0.6, 1.0) }),
  Object.freeze({ line: ISLAND_EDGE, side: 1, offset: 4.5, lift: 0, spacing: 2.2, scale: range(1.6, 2.4) }),
]);
const ISLAND_TREES = Object.freeze([Object.freeze({ at: Object.freeze([111.5, 69.5]), kit: "banyan", scale: 1.2, yaw: 2.2 }), Object.freeze({ at: Object.freeze([-11.6, 47]), kit: "canopy", scale: 0.9, yaw: 0.8 })]);

const ZONES = Object.freeze([
  SHRINE_ZONE,
  START_WOODS,
  Object.freeze({ name: "pines", ring: ring([-125, -112], [-52, -112], [-38, -76], [-44, -10], [-125, -10]), edge: Object.freeze({ hill_pine: 4, tall: 1 }), deep: Object.freeze({ hill_pine: 5, tall: 1 }), open: 0.75, crownKits: Object.freeze(["hill_pine"]), dims: Object.freeze({ hill_pine: HIGH ? 0.72 : 1 }) }),
  Object.freeze({ name: "hill", ring: ring([-36, 86], [4, 86], [14, 30], [24, -60], [34, -172], [0, -186], [-26, -150], [-34, -60], [-38, 30]), edge: Object.freeze({ tall: 5, canopy: 2, spread: 1 }), deep: Object.freeze({ tall: 4, canopy: 2, banyan: 1 }), open: 0.45 }),
]);

const CAMERA_CLEARINGS = Object.freeze([
  Object.freeze({ at: Object.freeze([-68, 100]), radius: 5 }),
  Object.freeze({ at: Object.freeze([35.9, 75.8]), radius: 1 }),
  Object.freeze({ at: Object.freeze([14.7, 91.9]), radius: 1 }),
  Object.freeze({ at: Object.freeze([10.9, 93.6]), radius: 1 }),
]);

const STATUE_SIGHT = Object.freeze({ from: Object.freeze([58.5, 84.4]), to: STATUE.at, along: range(0.15, 0.98), trees: 5, shrubs: 3, shrubScale: 1.1 });
const nameSight = (to) => Object.freeze({ from: Object.freeze([100, 62]), to: Object.freeze(to), along: range(0.3, 1.0), trees: 2.5, shrubs: 2.5, shrubScale: 0.3 });
const NAME_SIGHTS = Object.freeze([nameSight([104.9, 48.0]), nameSight([107.6, 48.6]), nameSight([110.3, 49.2])]);
const CURVE_SIGN_SIGHT = Object.freeze({ from: Object.freeze([75, 51]), to: Object.freeze([76.3, 60.6]), along: range(0.5, 1.0), trees: 1.8, shrubs: 1.8, shrubScale: 0.3 });
const NORTH_WALL_HUG = Object.freeze({ from: NORTH_CURVE_EDGE[0], to: NORTH_CURVE_EDGE[1], along: range(-0.05, 1.05), trees: 0.8, shrubs: 1.8, shrubScale: 0.6 });

const LOWER_LANE = ring([-86.1, 92.5], [-64.9, 130]);
const openLine = (from, to, trees) => Object.freeze({ from: Object.freeze(from), to: Object.freeze(to), along: range(0, 1), trees, shrubs: 0, shrubScale: 1 });
const C13_SIGHT = Object.freeze({ from: Object.freeze([-75.1, 112]), to: SHRINE.paifang, along: range(0.05, 0.85), trees: 6, crowns: 7, shrubs: 0, shrubScale: 1 });
const C18_HORSE_SIGHT = Object.freeze({ from: Object.freeze([-73.6, 77.3]), to: Object.freeze([-76.5, 66.7]), along: range(0.1, 0.95), trees: 2.5, shrubs: 3, shrubScale: 0.3 });
const C13_SKIP_STEPS = Object.freeze([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]);
const C13_SKIP_RADIUS = 5;
const sightPoint = (t) => Object.freeze(C13_SIGHT.from.map((value, index) => value + (C13_SIGHT.to[index] - value) * t));
export const C13_TREE_SKIP = Object.freeze(C13_SKIP_STEPS.map((t) => Object.freeze({ at: sightPoint(t), radius: C13_SKIP_RADIUS })));
const OPEN_LINES = Object.freeze([openLine([-88, 89], [-62, 135], 7), openLine([-58.1, 163.3], [-68.8, 156.9], 5.5), openLine([-68.8, 156.9], [-89.4, 128.8], 5.5), C13_SIGHT, C18_HORSE_SIGHT, openLine([-66, 42], [-86, 57], 3.4)]);
const WEST_HEDGE = ring([-63.9, 159.8], [-68.8, 156.9], [-78.5, 144.3], [-89.4, 128.8]);
const BRICK_BEDS = ROADSIDE.runs.filter((run) => run.kind === "brickBed");
const HEDGE_ROWS = Object.freeze([
  Object.freeze({ line: LOWER_LANE, side: -1, offset: 3.8, lift: 0, spacing: 0.9, scale: range(0.5, 0.7) }),
  Object.freeze({ line: WEST_HEDGE, side: -1, offset: 5.0, lift: 0, spacing: 1.0, scale: range(0.8, 1.1) }),
  ...BRICK_BEDS.map((bed) => Object.freeze({ line: bed.line, side: bed.side, offset: bed.offset, lift: ROADSIDE.kinds.brickBed.height - PLANTER_SOIL, spacing: 0.7, scale: range(0.5, 0.65) })),
]);

const WILD = Object.freeze({
  thicket: HILL_THICKET,
  ...(HIGH ? { litter: HILL_LITTER, wild: HILL_WILD_SHRUBS } : {}),
  fixtures: Object.freeze({ runs: ROADSIDE.runs, walls: Object.freeze(MEILUNSHAN_GROUND.ledges.map(({ base }) => base)), runMargin: 0.35, wallMargin: 0.9, litterMargin: 0.3 }),
});

const eastTree = (x, z, kit, scale) => Object.freeze({ at: Object.freeze([x, z]), kit, scale, yaw: x * 1.7 });
const EAST_TREES = Object.freeze([eastTree(158, 54, "canopy", 1.25), eastTree(151, 65, "round", 1.2), eastTree(166, 46, "spread", 1.15), eastTree(177, 41, "canopy", 1.35), eastTree(187, 36, "round", 1.3), eastTree(198, 31, "canopy", 1.2), eastTree(172, 58, "spread", 1.2), eastTree(206, 46, "canopy", 1.4), eastTree(161, 72, "canopy", 1.1), eastTree(222, 36, "round", 1.4), eastTree(226, 16, "canopy", 1.3), eastTree(240, 24, "spread", 1.3)]);

export const FOREST = Object.freeze({
  ...WILD,
  sightlines: Object.freeze([STATUE_SIGHT, ...NAME_SIGHTS, CURVE_SIGN_SIGHT, NORTH_WALL_HUG, ...OPEN_LINES]),
  woods: Object.freeze(["park", "forest", "green", "sacred"]),
  skipAreas: Object.freeze(["lot", "water", "plaza", "shrineLot", "shrineOldLot", "shrineAsphalt", "hillLot", "shrineLawn", "shoulder", "parkBricks", "ditch", "islandFloor"]),
  woodsReach: 9,
  maskCell: 3,
  roads: Object.freeze(["lane", "path", "street"]),
  clearings: Object.freeze([
    Object.freeze({ at: STATUE.at, radius: 6.5 }),
    Object.freeze({ at: Object.freeze([78.6, 59.4]), radius: 6 }),
    Object.freeze({ at: Object.freeze([64.5, 65.5]), radius: 6 }),
    ...SHRINE.clearings,
    Object.freeze({ at: Object.freeze([-17.2, 80.8]), radius: 2.6 }),
    Object.freeze({ at: Object.freeze([-67.8, 71.4]), radius: 3.6 }),
    ...CAMERA_CLEARINGS,
  ]),
  bare: Object.freeze([XINXING_SOUTH.ring]),
  groves: Object.freeze([ROW_BACK, STATUE_BACK, ...SHRINE_GROVES]),
  shade: SHRINE_SHADE,
  rows: Object.freeze([...PLANTER_ROWS, ...MOUND_ROWS, YARD_WEEDS, ...WALL_UNDER, ...ISLAND_ROWS, ...HEDGE_ROWS, ...DITCH_WEEDS, ...SHRINE_ROWS, ...YARD_BANK_ROWS, ...ROW_POT_ROWS]),
  specimens: Object.freeze([...ISLAND_TREES, ...EAST_TREES, ...SHRINE_TREES]),
  groveFill: Object.freeze({ shrub: HIGH ? 1.7 : 2.6, herb: HIGH ? 1.0 : 2.0 }),
  groveTrees: Object.freeze({ spacing: HIGH ? 3.6 : 4.6, scale: range(0.5, 0.85), kits: Object.freeze({ tall: 3, canopy: 2, round: 1 }) }),
  roadClear: 0.9,
  buildingClear: 2.5,
  streetExtra: 1.6,
  zones: ZONES,
  edge: Object.freeze({ gap: range(0.9, 2.4), spacing: 7, jitter: 0.4, scale: range(0.95, 1.35), kits: BROAD, obstacle: 0.45, meshes: 20, look: Object.freeze({ tight: true }) }),
  deep: Object.freeze({ solidBands: HIGH ? 1 : 0, bands: Object.freeze([range(4.5, 9), range(9, 15), range(15, 24), range(24, 34), range(34, 46)]), spacing: 5, jitter: 0.45, scale: range(1.05, 1.7), kits: BROAD }),
  shrub: Object.freeze({ gap: range(0.25, 3.2), spacing: HIGH ? 1.6 : 2.4, jitter: 0.45, scale: range(1.2, 2.6), meshes: 12 }),
  herb: Object.freeze({ gap: range(0.05, 2.6), spacing: HIGH ? 0.9 : 1.9, jitter: 0.45, broadShare: 0, fern: range(0.9, 1.6), broad: range(1.1, 1.9), range: HIGH ? 70 : 26 }),
  crown: Object.freeze({ spacing: 5.5, open: 0.25, jitter: 0.3, lift: 2.4, scale: range(1.05, 1.35), kits: Object.freeze(["canopy", "round"]), range: 40, classes: Object.freeze(["lane", "path"]) }),
  deepShrub: HIGH ? null : Object.freeze({ clear: 5, bands: Object.freeze([range(7, 12), range(12, 24), range(24, 40)]), spacing: 4.5, jitter: 0.5, scale: range(1.2, 2.4), zones: Object.freeze(["pines", "hill"]) }),
  salt: Object.freeze({ edge: 11, deep: 23, shrub: 37, herb: 51, crown: 67, hedge: 79 }),
  understory: Object.freeze({
    atlas: "assets/models/understory/atlas.webp",
    grid: Object.freeze([4, 2]),
    ferns: Object.freeze([0, 1, 2, 3]),
    broads: Object.freeze([4, 5]),
    cards: 2,
    alphaTest: 0.45,
    roughness: 0.85,
    rootShade: 0.55,
    tints: Object.freeze([0xffffff, 0xe6efd2, 0xd8e2c0, 0xf2f0dc]),
  }),
});

const HILL_IMPOSTOR_BARK = Object.freeze({ texture: "bark_014", meters: 1.1, strength: 0.85 });

export const HILL_PLANT_MESH = Object.freeze({ high: Object.freeze({ treeMesh: 20, shrubMesh: 14, fade: 0.8, impostorSoft: Object.freeze({ reach: 2, normalLod: 2.5, from: 0.25, to: 0.6, bark: HILL_IMPOSTOR_BARK }) }), low: Object.freeze({ impostorSoft: Object.freeze({ reach: 2.5, normalLod: 2.5, from: 0.25, to: 0.6, detail: Object.freeze({ scale: 0.9, depth: 0.45, edge: 0.55 }) }) }) });

const cell = (u0, v0, u1, v1) => Object.freeze([u0, v0, u1, v1]);
export const FLOWER_SPRAY = Object.freeze({
  atlas: "assets/flowers/ixora/flowers.webp",
  lines: Object.freeze([MOUND_LINE, LOWER_LANE]),
  near: 0.6,
  perShrub: Object.freeze({ high: 22, low: 10 }),
  cluster: Object.freeze({ count: 1, spread: 0 }),
  shrub: Object.freeze({ reach: 0.85, height: 1 }),
  surface: 0.9,
  rise: range(-0.3, 1.2),
  size: range(0.08, 0.12),
  tint: 0xffffff,
  alphaTest: 0.5,
  roughness: 0.7,
  seed: 31,
  seedStep: 211,
  qualities: Object.freeze(["high", "low"]),
  hideBeyond: Object.freeze({ high: 45, low: 35 }),
  cells: Object.freeze([cell(0, 0, 1, 1)]),
});
