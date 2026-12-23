import { STAND_BACK } from "./standBackConfig.js";
import { ROAD_WALL_GROWN } from "./roadWallConfig.js";
import { MEDIAN_ROW, SCIENCE_APRON, SCIENCE_HOLES, STREETSIDE_AREAS, STREETSIDE_CUT, STREETSIDE_DRIVES, STREETSIDE_FENCES, STREETSIDE_KERB_GAPS, STREETSIDE_SHRUBS, STREETSIDE_TREES, STREETSIDE_WALKS, STREETSIDE_WALLS } from "./meilunStreetside.js";
import { COAST_FILL, COAST_GROUND, COAST_KERB } from "./coastRoadConfig.js";

export { STAND_BACK };

const MINQUAN_WALL_END = Object.freeze([-60, -17, -140, -118]);

const MINQUAN_SCIENCE_BAND = 0xb9bcbc;
const MINQUAN_BLOCKS = Object.freeze({ texture: "granite_tile_04", tint: 0xb2bec6, tile: 1.4 });

export const RAILING = Object.freeze({
  post: Object.freeze([0.18, 1.1, 0.18]),
  cap: 0.02,
  postEvery: 2,
  rails: Object.freeze([0.3, 0.65, 1]),
  pipe: 0.06,
  gateGap: 0.4,
  minPosts: 2,
  radius: 0.3,
  stopEvery: 1,
});

const MEDIAN_DRESS = Object.freeze({
  range: 46,
  lift: 0.02,
  edge: Object.freeze({ band: Object.freeze([0.1, 1.0]), density: 3.6, height: Object.freeze([0.2, 0.55]) }),
  under: Object.freeze({ radius: 2.0, density: 2.2, height: Object.freeze([0.25, 0.6]) }),
  shrubs: Object.freeze({ clip: Object.freeze([-60, -20, -110, -70]), side: "near", inset: 0.6, every: 1.0, scale: 0.6 }),
});

const MINWU_SCRUB = Object.freeze({ shift: 0.7, scale: Object.freeze([0.6, 1.35]) });

const SQUARE_PAVING = Object.freeze({ texture: "concrete_pavement", tint: 0xdcdedd, tile: 2.4 });

const PARK_VERGE = Object.freeze({ ground: "park", tile: 2.4, lift: 0.06 });

const COAST_SLABS = Object.freeze({ texture: "granite_tile_04", tint: 0xb6bbbd, tile: 3.4 });
const COAST_WALK = Object.freeze({ kerb: 4.55, outer: 8.45, plaza: 10.4, coastPlaza: 14.2, park: -4.55, parkFar: -10.5, parkCorner: -13 });

const CORNER_LOT = Object.freeze({ kind: "lot", ring: Object.freeze([[316, -273.5], [329, -278.5], [344.5, -294.3], [340.5, -301], [326, -311], [314, -301], [303.5, -288.5], [316, -273.5]].map((point) => Object.freeze(point))), lowCars: false, gravel: 60 });

export const STONE_WALL =Object.freeze({ material: "rock", cap: Object.freeze([0.55, 0.08]), radius: 0.35, stopEvery: 1, pier: Object.freeze({ size: Object.freeze([0.75, 1.45]), cap: Object.freeze([0.9, 0.12]) }), hedgeTrim: 1.4 });

export const MESH_FENCE = Object.freeze({ height: 1.8, color: 0x3f7a4c, frame: 0x41684a, post: 0.06, postEvery: 2.5, rail: 0.045, roughness: 0.6, stopEvery: 0.5, radius: 0.15 });

export const PALISADE = Object.freeze({
  height: 1.5,
  curb: Object.freeze([0.28, 0.22]),
  postEvery: 2.5,
  post: 0.08,
  rail: 0.06,
  railLifts: Object.freeze([0.12, 1.38]),
  frame: "white",
  bars: Object.freeze({ color: 0xd6cfb2, pitch: 0.125, wire: 0.2, far: Object.freeze([0.25, 0.6]), opacity: 1, roughness: 0.5, metalness: 0.55, diagonal: false, bars: true }),
  radius: 0.35,
  stopEvery: 1,
});

export const WALK = Object.freeze({
  pavers: Object.freeze({ texture: "concrete_pavers", tint: 0xdcdcd8, tile: 1.8, roughness: 0.9 }),
  lift: 0.055,
  shoulderLift: 0.041,
  driveLift: 0.062,
  edgeFromLane: 2.5,
  shoulder: 2.1,
  width: 4.2,
  kerb: Object.freeze({ width: 0.18, height: 0.14 }),
  grate: Object.freeze({ size: Object.freeze([1.0, 0.45]), thick: 0.03, lift: 0.025, inset: 0.32, bars: Object.freeze({ count: 16, width: 0.026, rim: 0.05, rise: 0.004, metal: "steel" }) }),
  plazaReach: 2.5,
  sideStep: 4,
  median: Object.freeze({ kind: "green", edge: 2.9, every: 6, minWidth: 1.5, trees: Object.freeze({ step: 2, clear: 1.6 }) }),
  verge: Object.freeze({ reach: 4.85, depth: 1.5, clear: 0, shrubEvery: 0.85, shrubScale: 1.05, tints: Object.freeze([0x56763c, 0x6b8a45, 0x4f6b35]) }),
});

export const LOW_MATERIALS = Object.freeze({ facadeTile: "wallWhite", facadeCream: "wallWhite", pinkColumn: "column", shutterWarm: "shutter" });

export const MOSAIC = Object.freeze({
  tile: 0.05,
  joint: 0.12,
  jitter: 0.22,
  patchScale: 0.6,
  roughness: 0.62,
  lines: Object.freeze({
    sky: Object.freeze([0, 0.42, 0.25, 1]),
    bandTop: Object.freeze([0, 0.23, 0.34, 1]),
    bandLow: Object.freeze([0.25, 0, 0.87, 1]),
    sand: Object.freeze([0.66, 0, 1, 0.55]),
  }),
  lanes: Object.freeze({ count: 7, width: 0.012, wobble: 0.012, wobbleScale: 0.8 }),
  edgeWobble: Object.freeze({ amount: 0.012, scale: 1.3 }),
  colors: Object.freeze({ sky: 0x7891ab, skyPale: 0x9fb0bf, hill: 0x5d7a55, field: 0x718c62, fieldDeep: 0x60795a, band: 0xd0cbc0, lane: 0xaaa499, sand: 0xc8b996, grout: 0xb9b4a9 }),
});

export const EDGE = Object.freeze({
  meilun: Object.freeze({
    railings: Object.freeze([
      Object.freeze({ from: 84, to: 186, offset: 32.4, lift: 1.2, wall: Object.freeze([0.3, 1.2]) }),
      Object.freeze({ from: 306, to: 320, offset: 32.4, lift: 0 }),
      Object.freeze({ from: 323.5, to: 398.2, offset: 32.4, lift: 0 }),
    ]),
    terraceRails: true,
    walks: Object.freeze([
      Object.freeze({ road: "民權路", from: 3.5, to: 3.95, clip: Object.freeze([-60, 175, -345, -269]), tint: 0xd8a597, grates: 11 }),
      Object.freeze({ road: "民權路", from: 3.95, to: 4.8, clip: Object.freeze([-60, 175, -345, -269]), kerb: false }),
      Object.freeze({ road: "民權路", from: 4.8, to: 5.25, clip: Object.freeze([-60, 175, -345, -269]), tint: 0xd8a597, kerb: false }),
      Object.freeze({ road: "民權路", from: 3.5, to: 3.95, clip: Object.freeze([-60, 175, -260, -140]), holes: SCIENCE_HOLES, tint: MINQUAN_SCIENCE_BAND, paving: MINQUAN_BLOCKS, grates: 11 }),
      Object.freeze({ road: "民權路", from: 3.95, to: 4.8, clip: Object.freeze([-60, 175, -260, -140]), holes: SCIENCE_HOLES, paving: MINQUAN_BLOCKS, kerb: false }),
      Object.freeze({ road: "民權路", from: 4.8, to: 5.25, clip: Object.freeze([-60, 175, -260, -140]), holes: SCIENCE_HOLES, tint: MINQUAN_SCIENCE_BAND, paving: MINQUAN_BLOCKS, kerb: false }),
      Object.freeze({ path: SCIENCE_APRON.walk, from: 0, to: SCIENCE_APRON.width, clip: Object.freeze([0, 120, -260, -140]), paving: MINQUAN_BLOCKS }),
      Object.freeze({ road: "民權路", from: 3.5, to: 3.95, clip: MINQUAN_WALL_END, tint: 0xd8a597, grates: 11 }),
      Object.freeze({ road: "民權路", from: 3.95, to: 4.8, clip: MINQUAN_WALL_END, kerb: false }),
      Object.freeze({ road: "民權路", from: 4.8, to: 5.25, clip: MINQUAN_WALL_END, tint: 0xd8a597, kerb: false }),
      Object.freeze({ road: "民權八街", from: 2.7, to: 5.75, clip: Object.freeze([224.5, 304, -345, -240]), grates: 11 }),
      Object.freeze({ road: "海岸路", from: COAST_KERB, to: COAST_WALK.coastPlaza, clip: Object.freeze([190, 320, -260, -30]), holes: Object.freeze([Object.freeze([308.8, -251.9, 5])]), paving: COAST_SLABS, grates: 11, meets: true }),
      Object.freeze({ road: "海岸路", from: COAST_KERB, to: COAST_WALK.plaza, clip: Object.freeze([100, 190, -260, -10]), paving: COAST_SLABS, grates: 11, meets: true }),
      Object.freeze({ road: "海岸路", from: COAST_WALK.kerb, to: COAST_WALK.outer, clip: Object.freeze([-70, 100, -60, 125]), paving: SQUARE_PAVING, grates: 11 }),
      Object.freeze({ road: "民權八街", from: -2.7, to: -5.2, clip: Object.freeze([238, 312, -312, -250]) }),
      Object.freeze({ road: "民權八街", from: -2.7, to: -5.2, clip: Object.freeze([182, 238, -352, -300]) }),
      Object.freeze({ road: "海岸路", from: COAST_WALK.kerb, to: COAST_WALK.outer, clip: Object.freeze([311, 350, -295, -253]) }),
      Object.freeze({ road: "海岸路", from: COAST_WALK.park, to: COAST_WALK.parkCorner, clip: Object.freeze([-34, 30, 60, 126]), paving: PARK_VERGE, lift: PARK_VERGE.lift }),
      Object.freeze({ road: "海岸路", from: COAST_WALK.park, to: COAST_WALK.parkFar, clip: Object.freeze([30, 300, -240, 60]), paving: PARK_VERGE, lift: PARK_VERGE.lift }),
      ...COAST_GROUND,
      ...STREETSIDE_WALKS,
    ]),
    palisade: Object.freeze({ from: Object.freeze([-95 - ROAD_WALL_GROWN, 53.76]), to: Object.freeze([87, 53.76]), height: 1.1, roadWall: true }),
    lane: Object.freeze({ name: "民權路", class: "lane", beyond: 42, stretch: Object.freeze([80, 42]), capBack: true, treesBeyond: 150, medianKerb: true, median: Object.freeze({ kind: "medianVerge", ...MEDIAN_ROW, dress: MEDIAN_DRESS }), open: Object.freeze({ slice: 0.75, ring: Object.freeze([[97.0, -256.2], [108.26, -271.02], [92.12, -283.66], [80.86, -268.84]].map((point) => Object.freeze(point))) }), cuts: Object.freeze([Object.freeze({ slice: 0.75, ring: Object.freeze([[69.79, -230.65], [60.04, -238.49], [55.66, -232.99], [65.43, -225.17]].map((point) => Object.freeze(point))) }), STREETSIDE_CUT]) }),
    bikePath: Object.freeze({ name: "美崙海濱公園健走步道", width: 3, tint: 0x8c4a40, lift: 0.045, lineInset: 0.2, lineWidth: 0.1, lineGaps: Object.freeze([Object.freeze([-54, -116, -26, -86])]) }),
    plantings: Object.freeze({
      treeClear: 2,
      shrubClear: 0.8,
      tints: Object.freeze([0x46602f, 0x557038, 0x3d572b, 0x4d6838]),
      trees: Object.freeze([
        Object.freeze({ from: Object.freeze([-122.8, 39.85]), to: Object.freeze([-38.6, 105.85]), every: 13, scale: 1.3 }),
        Object.freeze({ from: Object.freeze([65.6, 84.7]), to: Object.freeze([154.0, -10.2]), every: 5, scale: 1.3 }),
        Object.freeze({ from: Object.freeze([69.9, 88.8]), to: Object.freeze([158.3, -6.1]), every: 5, scale: 1.3 }),
        Object.freeze({ from: Object.freeze([74.3, 92.9]), to: Object.freeze([162.7, -2.0]), every: 5, scale: 1.3 }),
        Object.freeze({ from: Object.freeze([0, -120.6]), to: Object.freeze([-25, -87.6]), every: 7, scale: 1.1, fullOnly: true, kit: "banyan" }),
        Object.freeze({ from: Object.freeze([4.7, -116.9]), to: Object.freeze([-20.3, -83.9]), every: 8, scale: 1.2, fullOnly: true, kit: "banyan" }),
        Object.freeze({ from: Object.freeze([20.2, -118.4]), to: Object.freeze([60, -85]), every: 8 }),
        Object.freeze({ from: Object.freeze([121.5, -253.5]), to: Object.freeze([121.6, -253.6]), every: 5, scale: 1.2 }),
        Object.freeze({ from: Object.freeze([75.2, -247.2]), to: Object.freeze([79.4, -252.6]), every: 6.5, scale: 1.45, kit: "canopy", fullOnly: true }),
        Object.freeze({ from: Object.freeze([66.8, -237.1]), to: Object.freeze([81.4, -255.6]), every: 6, scale: 1.6, kit: "spread", lowOnly: true }),
        Object.freeze({ from: Object.freeze([53, -247]), to: Object.freeze([80.5, -282.5]), every: 7, scale: 1.45 }),
        Object.freeze({ from: Object.freeze([104.7, -285.7]), to: Object.freeze([119.6, -305]), every: 8, scale: 1.2 }),
        Object.freeze({ from: Object.freeze([116.0, -275.0]), to: Object.freeze([135.6, -300.3]), every: 6.4, scale: 0.75 }),
        Object.freeze({ from: Object.freeze([120.0, -243.9]), to: Object.freeze([128.7, -237.2]), every: 10, scale: 1.35, fullOnly: true, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([133.0, -248.5]), to: Object.freeze([133.1, -248.6]), every: 5, scale: 1.45, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([170.1, -289.4]), to: Object.freeze([187.2, -275.5]), every: 7, scale: 1.2, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([165.7, -281.5]), to: Object.freeze([144.2, -255.2]), every: 8, scale: 1.05, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([121.5, -236.1]), to: Object.freeze([126.9, -231.7]), every: 7, scale: 1.15, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([137.8, -222.8]), to: Object.freeze([143.2, -218.4]), every: 7, scale: 1.15, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([174.7, -258.6]), to: Object.freeze([151.9, -230.7]), every: 10, scale: 1.3, fullOnly: true, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([246.9, -247.4]), to: Object.freeze([262.6, -234.6]), every: 8, scale: 1.1, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([96.6, -215.1]), to: Object.freeze([141.6, -178.5]), every: 8, scale: 1.2, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([80.2, -195.0]), to: Object.freeze([125.1, -158.3]), every: 19, scale: 0.95, fullOnly: true, kit: "spread" }),
        Object.freeze({ from: Object.freeze([149.6, -204.2]), to: Object.freeze([137.0, -188.7]), every: 8, scale: 1.15, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([-68.3, -37.6]), to: Object.freeze([-68.2, -37.7]), every: 5, scale: 1.05, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([185.36, -223.06]), to: Object.freeze([185.46, -223.16]), every: 5, scale: 2.4, kit: "banyan" }),
        Object.freeze({ from: Object.freeze([205.28, -246.89]), to: Object.freeze([205.38, -246.99]), every: 5, scale: 1.1, kit: "spread" }),
        Object.freeze({ from: Object.freeze([213.71, -256.77]), to: Object.freeze([213.81, -256.87]), every: 5, scale: 1.1, kit: "spread" }),
        Object.freeze({ road: "美崙海濱公園健走步道", offset: -5.5, every: 7, clip: Object.freeze([-40, 215, -90, 180]), fullOnly: true }),
        Object.freeze({ road: "美崙海濱公園健走步道", offset: -12, every: 9, clip: Object.freeze([-40, 215, -90, 180]), fullOnly: true }),
        Object.freeze({ road: "美崙海濱公園健走步道", offset: 6, every: 6.5, clip: Object.freeze([-40, 215, -90, 180]) }),
        Object.freeze({ road: "美崙海濱公園健走步道", offset: 12.5, every: 8, clip: Object.freeze([-40, 215, -90, 180]), fullOnly: true }),
        ...STREETSIDE_TREES,
      ]),
      shrubs: Object.freeze([
        Object.freeze({ from: Object.freeze([-126.1, 44.1]), to: Object.freeze([-41.9, 110.1]), every: 1.7, scale: 1.15, scatter: MINWU_SCRUB }),
        Object.freeze({ from: Object.freeze([-123.7, 41.1]), to: Object.freeze([-39.5, 107.1]), every: 2.6, scale: 1.35, fullOnly: true, scatter: MINWU_SCRUB }),
        Object.freeze({ from: Object.freeze([109.5, -270.6]), to: Object.freeze([129.4, -295.6]), every: 1.1, scale: 1.4 }),
        Object.freeze({ from: Object.freeze([111.4, -270.2]), to: Object.freeze([133.6, -298.8]), every: 1.6, scale: 1.25, fullOnly: true }),
        Object.freeze({ from: Object.freeze([90.0, -243.4]), to: Object.freeze([96.6, -253.2]), every: 1.5, scale: 1.3 }),
        Object.freeze({ from: Object.freeze([296.16, -251.21]), to: Object.freeze([279.53, -233.23]), every: 1.6, scale: 0.8, fullOnly: true }),
        Object.freeze({ from: Object.freeze([190.99, -131.92]), to: Object.freeze([186.68, -135.36]), every: 1.5, scale: 1.7 }),
        Object.freeze({ from: Object.freeze([177.56, -117.11]), to: Object.freeze([138.18, -74.54]), every: 1.9, scale: 1.45, fullOnly: true }),
        Object.freeze({ from: Object.freeze([167.1, -284.7]), to: Object.freeze([156.4, -271.7]), every: 1.4, scale: 1.1 }),
        Object.freeze({ from: Object.freeze([-35.0, -78.4]), to: Object.freeze([-19.0, -98.8]), every: 0.8, scale: 0.95, lowOnly: true }),
        Object.freeze({ from: Object.freeze([138.3, -246.2]), to: Object.freeze([151.3, -235.6]), every: 1.4, scale: 1.1, fullOnly: true }),
        Object.freeze({ from: Object.freeze([97.9, -209.4]), to: Object.freeze([120.2, -191.2]), every: 1.6, scale: 1.05, fullOnly: true }),
        ...[[[199.06, -246.68], [204.58, -253.14]], [[207.5, -256.56], [213.0, -263.0]], [[206.12, -240.65], [211.64, -247.11]], [[214.56, -250.53], [220.07, -256.99]]].map(([from, to]) => Object.freeze({ from: Object.freeze(from), to: Object.freeze(to), every: 1.2, scale: 0.9, fullOnly: true })),
        Object.freeze({ road: "美崙海濱公園健走步道", offset: 2.9, every: 9, scale: 1.1, clip: Object.freeze([-40, 215, -90, 180]) }),
        ...STREETSIDE_SHRUBS,
      ]),
    }),
    courts: Object.freeze([Object.freeze({ sport: "basketball", ring: Object.freeze([[244.41, -242.83], [262.36, -228.95], [220.44, -180.69], [203.59, -193.69], [244.41, -242.83]].map((point) => Object.freeze(point))) })]),
    areas: Object.freeze([...[Object.freeze([[167.0, -285.5], [184.0, -271.6], [172.6, -257.7], [155.6, -271.6], [167.0, -285.5]].map((point) => Object.freeze(point))), Object.freeze([[143.2, -253.3], [157.2, -241.9], [152.1, -235.7], [138.2, -247.1], [143.2, -253.3]].map((point) => Object.freeze(point))), Object.freeze([[90.9, -216.0], [128.1, -185.6], [115.4, -170.1], [78.3, -200.5], [90.9, -216.0]].map((point) => Object.freeze(point))), Object.freeze([[-34.3, -77.8], [-18.3, -98.3], [-10.0, -91.8], [-26.1, -71.3], [-34.3, -77.8]].map((point) => Object.freeze(point)))].map((ring) => Object.freeze({ kind: "lawn", ring })), Object.freeze({ kind: "lot", ring: Object.freeze([[121.8, -263.3], [134.4, -253.4], [131.2, -249.4], [118.6, -259.3], [121.8, -263.3]].map((point) => Object.freeze(point))), lowCars: false, gravel: 30 }), CORNER_LOT, ...STREETSIDE_AREAS]),
    standBack: 0,
    yardWalls: STREETSIDE_WALLS,
    drives: Object.freeze([...STREETSIDE_DRIVES, ...COAST_FILL]),
    kerbGaps: STREETSIDE_KERB_GAPS,
    stoneWalls: Object.freeze([Object.freeze({ line: Object.freeze([Object.freeze([21.77, -205.39]), Object.freeze([-40.93, -125.39])]), size: Object.freeze([0.45, 1.25]), hedge: 0.5 })]),
    meshFences: Object.freeze([
      ...STREETSIDE_FENCES,
      { lines: [[[121.8, -263.3], [134.4, -253.4], [131.2, -249.4], [118.6, -259.3]]], near: 30 },
    ].map(({ lines, near }) => Object.freeze({ near, lines: Object.freeze(lines.map((line) => Object.freeze(line.map((point) => Object.freeze(point))))) }))),
  }),
});
