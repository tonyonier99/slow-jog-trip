import { STAND_BACK } from "./standBackConfig.js";
import { ROAD_WALL_SPAN } from "./roadWallConfig.js";
import { SCIENCE_APRON, SCIENCE_HOLES, STREETSIDE_AREAS, STREETSIDE_DRIVES, STREETSIDE_FENCES, STREETSIDE_KERB_GAPS, STREETSIDE_SHRUBS, STREETSIDE_TREES, STREETSIDE_WALKS, STREETSIDE_WALLS } from "./meilunStreetside.js";
import { LEAF_RINGS, TALL_RINGS, THIN_LEAF_RINGS, LAMP_FOOT, BEDS, ISLANDS, MEDIAN_SPOTS, OPENINGS, SECTION, WALK_REACH } from "./minquanConfig.js";
import { coastRoadPoint } from "./coastLine.js";
import { COAST_KERB, COAST_GRATES, COAST_GROUND, COAST_SECTION } from "./coastRoadConfig.js";
import { EIGHTH_SIDES } from "./eighthStreetConfig.js";
import { MINWU_BEDS, MINWU_GHOSTS } from "./minwuStreetConfig.js";

export { STAND_BACK };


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
  tall: Object.freeze({ rings: TALL_RINGS, density: 13, height: Object.freeze([0.4, 0.68]), gain: Object.freeze([1.9, 2.5, 1.15]), tints: Object.freeze([0xffffff, 0xf0ffd8, 0xfffff0, 0xe0f0c0]) }),
  leaves: Object.freeze({ rings: LEAF_RINGS, density: 1.5, cells: Object.freeze([0, 1, 2]), size: Object.freeze([1.5, 2.3]), lift: 0.085, tints: Object.freeze([0xe8c8a4, 0xd8b088, 0xf0dcb8, 0xc89c78]), salt: 173, thin: Object.freeze({ rings: THIN_LEAF_RINGS, density: 0.25, lift: 0.2, salt: 191 }), look: Object.freeze({ atlas: "assets/trees/hill_litter/atlas.webp", relief: "assets/trees/hill_litter/atlas_nor.webp", grid: Object.freeze([2, 2]), range: 42, fade: 16, steps: 1 }) }),
  range: 46,
  lift: 0.02,
  edge: Object.freeze({ band: Object.freeze([0.1, 1.0]), density: 2.4, height: Object.freeze([0.1, 0.24]) }),
  under: Object.freeze({ radius: 2.0, density: 1.4, height: Object.freeze([0.1, 0.22]) }),
});

const MINWU_SCRUB = Object.freeze({ shift: 0.7, scale: Object.freeze([0.6, 1.35]) });

const COAST_PAVING = Object.freeze({ texture: "concrete_pavement", tint: 0xd2d6d8, tile: 2.2, across: 0.5, strips: Object.freeze({ long: 1.2, wide: 0.3, joint: 0.014, depth: 0.62, tone: Object.freeze([0.88, 1.06]) }) });

const PARK_VERGE = Object.freeze({ ground: "park", tile: 2.4, lift: 0.06 });

const COAST_SLABS = Object.freeze({ texture: "concrete_pavement", tint: 0x979da3, tile: 2.2, across: 0.5, strips: Object.freeze({ long: 0.62, wide: 0.31, joint: 0.012, depth: 0.5, tone: Object.freeze([0.8, 1.06]) }) });
const COAST_WALK = Object.freeze({ kerb: COAST_SECTION.kerb, outer: COAST_SECTION.walk, coastPlaza: 19.6, park: COAST_SECTION.parkKerb, parkFar: -9.05, parkCorner: -11.55 });

const CORNER_LOT = Object.freeze({ kind: "lot", ring: Object.freeze([[316, -273.5], [329, -278.5], [344.5, -294.3], [340.5, -301], [326, -311], [314, -301], [303.5, -288.5], [316, -273.5]].map((point) => Object.freeze(point))), lowCars: false, gravel: 60 });

export const STONE_WALL =Object.freeze({ material: "cobbleWall", cap: Object.freeze([0.55, 0.08]), radius: 0.35, stopEvery: 1, pier: Object.freeze({ size: Object.freeze([0.75, 1.45]), cap: Object.freeze([0.9, 0.12]) }), hedgeTrim: 1.4 });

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
  driveLift: 0.062,
  width: 4.2,
  kerb: Object.freeze({ width: 0.18, height: 0.14 }),
  grate: Object.freeze({ size: Object.freeze([1.0, 0.45]), thick: 0.03, lift: 0.025, inset: 0.32, bars: Object.freeze({ count: 16, width: 0.026, rim: 0.05, rise: 0.004, metal: "steel", wideMetal: "rubber" }) }),
  plazaReach: 2.5,
  sideStep: 4,
  verge: Object.freeze({ shrubEvery: 0.85, shrubScale: 1.05, tints: Object.freeze([0x56763c, 0x6b8a45, 0x4f6b35]) }),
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
      Object.freeze({ from: 313, to: 320, offset: 32.4, lift: 0 }),
      Object.freeze({ from: 323.5, to: 398.2, offset: 32.4, lift: 0 }),
    ]),
    terraceRails: true,
    walks: Object.freeze([
      Object.freeze({ road: "民權路", from: 4.55, to: 5, clip: Object.freeze([-60, 175, -345, -269]), paving: MINQUAN_BLOCKS, grates: 11 }),
      Object.freeze({ road: "民權路", from: 5, to: 5.85, clip: Object.freeze([-60, 175, -345, -269]), kerb: false }),
      Object.freeze({ road: "民權路", from: 5.85, to: 6.3, clip: Object.freeze([-60, 175, -345, -269]), paving: MINQUAN_BLOCKS, kerb: false }),
      Object.freeze({ road: "民權路", from: 4.55, to: 5, clip: Object.freeze([-60, 175, -260, -140]), holes: SCIENCE_HOLES, tint: MINQUAN_SCIENCE_BAND, paving: MINQUAN_BLOCKS, grates: 11 }),
      Object.freeze({ road: "民權路", from: 5, to: 5.85, clip: Object.freeze([-60, 175, -260, -140]), holes: SCIENCE_HOLES, paving: MINQUAN_BLOCKS, kerb: false }),
      Object.freeze({ road: "民權路", from: 5.85, to: 6.3, clip: Object.freeze([-60, 175, -260, -140]), holes: SCIENCE_HOLES, tint: MINQUAN_SCIENCE_BAND, paving: MINQUAN_BLOCKS, kerb: false }),
      Object.freeze({ path: SCIENCE_APRON.walk, from: 0, to: SCIENCE_APRON.width, clip: Object.freeze([0, 120, -260, -140]), paving: MINQUAN_BLOCKS }),
      EIGHTH_SIDES.school,
      Object.freeze({ road: "海岸路", stone: COAST_KERB.campus, from: COAST_WALK.kerb, to: COAST_WALK.coastPlaza, clip: Object.freeze([190, 320, -260, -30]), holes: Object.freeze([Object.freeze([...coastRoadPoint(121.5, 0), 7.5])]), paving: COAST_SLABS, grates: COAST_GRATES, meets: true }),
      Object.freeze({ road: "海岸路", stone: COAST_KERB.campus, from: COAST_WALK.kerb, to: COAST_WALK.outer, clip: Object.freeze([100, 190, -260, -10]), paving: COAST_PAVING, grates: COAST_GRATES, meets: true }),
      Object.freeze({ road: "海岸路", stone: COAST_KERB.campus, from: COAST_WALK.kerb, to: COAST_WALK.outer, clip: Object.freeze([-70, 100, -60, 125]), paving: COAST_PAVING, grates: COAST_GRATES }),
      EIGHTH_SIDES.far,
      EIGHTH_SIDES.near,
      Object.freeze({ road: "海岸路", stone: COAST_KERB.campus, from: COAST_WALK.kerb, to: 12.1, clip: Object.freeze([320.5, 372, -312, -253]), paving: COAST_PAVING }),
      Object.freeze({ road: "海岸路", stone: COAST_KERB.park, from: COAST_WALK.park, to: COAST_WALK.parkCorner, clip: Object.freeze([-34, 40, 48, 126]), paving: PARK_VERGE, lift: PARK_VERGE.lift }),
      Object.freeze({ road: "海岸路", stone: COAST_KERB.park, from: COAST_WALK.park, to: COAST_WALK.parkFar, clip: Object.freeze([30, 300, -240, 60]), paving: PARK_VERGE, lift: PARK_VERGE.lift }),
      ...COAST_GROUND,
      ...STREETSIDE_WALKS,
    ]),
    palisade: Object.freeze({ from: Object.freeze([-ROAD_WALL_SPAN.north, ROAD_WALL_SPAN.out]), to: Object.freeze([ROAD_WALL_SPAN.south, ROAD_WALL_SPAN.out]), height: 1.25, roadWall: true }),
    lane: Object.freeze({ islands: ISLANDS, openings: OPENINGS, section: SECTION, beds: BEDS, reach: WALK_REACH, kind: "medianVerge", plaza: 1.7, trees: MEDIAN_SPOTS, dress: MEDIAN_DRESS, lampFoot: LAMP_FOOT }),
    bikePath: Object.freeze({ name: "美崙海濱公園健走步道", width: 3, tint: 0x8c4a40, lift: 0.045, lineInset: 0.2, lineWidth: 0.1, lineGaps: Object.freeze([Object.freeze([-54, -116, -26, -86])]) }),
    plantings: Object.freeze({
      treeClear: 2,
      shrubClear: 0.8,
      tints: Object.freeze([0x46602f, 0x557038, 0x3d572b, 0x4d6838]),
      trees: Object.freeze([
        Object.freeze({ ...MINWU_GHOSTS[0], scale: 1.3 }),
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
        Object.freeze({ ...MINWU_BEDS.front, scatter: MINWU_SCRUB }),
        Object.freeze({ ...MINWU_BEDS.back, fullOnly: true, scatter: MINWU_SCRUB }),
        Object.freeze({ from: Object.freeze([113.56, -272.57]), to: Object.freeze([133.6, -298.8]), every: 1.6, scale: 1.25, fullOnly: true }),
        Object.freeze({ from: Object.freeze([91.14, -243.14]), to: Object.freeze([99.59, -253.66]), every: 1.5, scale: 1.3 }),
        Object.freeze({ from: Object.freeze([296.16, -251.21]), to: Object.freeze([279.53, -233.23]), every: 1.6, scale: 0.8, fullOnly: true }),
        Object.freeze({ from: Object.freeze([177.56, -117.11]), to: Object.freeze([138.18, -74.54]), every: 6.3, scale: 0.7, fullOnly: true }),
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
    drives: Object.freeze([...STREETSIDE_DRIVES]),
    kerbGaps: STREETSIDE_KERB_GAPS,
    stoneWalls: Object.freeze([Object.freeze({ line: Object.freeze([Object.freeze([-31.61, -137.21]), Object.freeze([-40.93, -125.39]), Object.freeze([-47.88, -119.09])]), size: Object.freeze([0.45, 1.25]), hedge: 0.5 })]),
    meshFences: Object.freeze([
      ...STREETSIDE_FENCES,
      { lines: [[[121.8, -263.3], [134.4, -253.4], [131.2, -249.4], [118.6, -259.3]]], near: 30 },
    ].map(({ lines, near }) => Object.freeze({ near, lines: Object.freeze(lines.map((line) => Object.freeze(line.map((point) => Object.freeze(point))))) }))),
  }),
});
