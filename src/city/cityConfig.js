import { CITIES } from "./cities.js";
import { QUALITY } from "../quality.js";
import { sunShadeOf } from "./sunShadeConfig.js";

export { CITIES };
export const DEFAULT_CITY = "fengchia";
const requested = new URLSearchParams(globalThis.location?.search ?? "").get("city");
export const ACTIVE_CITY = requested && Object.hasOwn(CITIES, requested) ? requested : DEFAULT_CITY;

export const CITY = Object.freeze({
  ...CITIES[ACTIVE_CITY],
  planUrl: `assets/city/${ACTIVE_CITY}/plan.json`,
  mapUrl: `assets/city/${ACTIVE_CITY}/map.svg`,
  attribution: "© OpenStreetMap contributors",
  sunShade: sunShadeOf(ACTIVE_CITY),
  tileSize: 150,
  tileSplitFloor: 12000,
  wallTileTiers: Object.freeze(["high", "low"]),
  lowWallTileSize: 260,
  levelHeight: CITIES[ACTIVE_CITY].levelHeight ?? 3.2,
  groundMargin: 300,
  edgeMargin: 8,
  bodyRadius: 0.45,
  collisionCell: 20,
  bridgeSlack: 1.5,
  fogNear: 230,
  fogFar: 560,
  occlusion: true,
  startRoadClasses: Object.freeze(["walk", "street", "lane"]),
});

const BASE_ROADS = Object.freeze({
  avenue: Object.freeze({ width: 22, lift: 0.06, walkable: true, drivable: true, lanes: 4, laneWidth: 3.25, sidewalk: 4 }),
  street: Object.freeze({ width: 10, lift: 0.05, walkable: true, drivable: true, lanes: 2, laneWidth: 3, sidewalk: 2 }),
  lane: Object.freeze({ width: 5, lift: 0.04, walkable: true, drivable: true, lanes: 1, laneWidth: 5, sidewalk: 0 }),
  walk: Object.freeze({ width: 6, lift: 0.03, walkable: true, drivable: false, surface: "paving", spread: true }),
  paved: Object.freeze({ width: 6, lift: 0.05, walkable: true, drivable: false, surface: "paving", spread: true }),
  path: Object.freeze({ width: 2.5, lift: 0.02, walkable: true, drivable: false, surface: "concrete", tint: 0xa9a59c }),
});

const tunedRoad = (looks) => ([kind, spec]) => [kind, looks[kind] ? Object.freeze({ ...spec, ...looks[kind] }) : spec];
export const roadsFor = (city) => (city.roadLooks ? Object.freeze(Object.fromEntries(Object.entries(BASE_ROADS).map(tunedRoad(city.roadLooks)))) : BASE_ROADS);
export const ROADS = roadsFor(CITY);

export const ROAD_DETAIL = Object.freeze({
  maxLanes: 6,
  sidewalkHeight: 0.16,
  sidewalkStep: 6,
  sidewalkTint: 0xa8a59c,
  spread: Object.freeze({ step: 3, stride: 0.5, max: 12, into: 0.35 }),
  carriagewayInset: 0.2,
  lineWidth: 0.15,
  lineColor: 0xe6e3da,
  centreYellow: 0xe3b23c,
  lineLift: 0.012,
  lineStep: 5,
  edgeInset: 0.45,
  laneEdgeInset: 0.6,
});

export const CROSSWALK = Object.freeze({ length: 3.2, stripe: 0.45, gap: 0.45 });

export const FURNITURE = Object.freeze({
  footwayGap: 0.25,
  featureSnap: 3,
  lampSpacing: 34,
  lampOffset: 0.7,
  lampHeight: 7,
  lampArm: 1.8,
  signalOffset: 0.8,
  signalHeight: 5.6,
  pillarSpacing: 36,
  deckHeight: 11,
  deckWidth: 16,
  deckThickness: 1.4,
  treeTrunk: Object.freeze([2.2, 3.6]),
  treeCrown: Object.freeze([1.8, 3.2]),
  vendingColors: Object.freeze([0xf1f1ee, 0xc8202a, 0x1f4fa3, 0xf1f1ee]),
  vendingCountries: Object.freeze(["japan", "taiwan"]),
  leafColors: Object.freeze([0x4f6f3a, 0x5d7d3f, 0x466436, 0x6a8544, 0x3f5c38]),
  grandLeaf: 0x4a6e34,
  treeScale: Object.freeze([0.8, 1.4]),
  pillarSize: Object.freeze([1.6, 2.4]),
  manholeSpacing: 23,
  manholeAt: 0.22,
  manholeRadius: 0.33,
  manholeLift: 0.045,
  manholeProud: 0.012,
});

export const POLES = Object.freeze({
  classes: Object.freeze(["lane", "street"]),
  spacing: 32,
  inset: 0.45,
  height: 11,
  radius: 0.15,
  arm: 1.8,
  armDrop: 0.8,
  wires: Object.freeze([Object.freeze([-0.8, 10.2]), Object.freeze([0, 10.2]), Object.freeze([0.8, 10.2]), Object.freeze([0, 8.2])]),
  sag: 0.5,
  steps: 6,
  wireWidth: 0.035,
  transformerShare: 0.3,
  color: 0x8a8882,
  wireColor: 0x15171a,
  maxSpan: 60,
});

export const RICH_POLE = Object.freeze({
  arms: Object.freeze([
    Object.freeze({ y: 10.05, long: 2.3, pins: Object.freeze([-1.05, -0.4, 0.4, 1.05]) }),
    Object.freeze({ y: 8.75, long: 2.0, pins: Object.freeze([-0.9, -0.3, 0.3, 0.9]) }),
  ]),
  insulator: Object.freeze({ radius: 0.07, top: 0.045, height: 0.2 }),
  box: Object.freeze({ size: Object.freeze([0.3, 0.62, 0.42]), at: Object.freeze([0.26, 5.2, 0]) }),
  bands: Object.freeze({ from: 0.7, count: 6, height: 0.22 }),
  looks: Object.freeze({ steel: 0x6f7472, pin: 0xc9c4ba, yellow: 0xd9a21c, black: 0x1d1e20 }),
});

export const PARKS = Object.freeze({
  kinds: Object.freeze(["park", "green", "sacred", "forest"]),
  fill: Object.freeze({ park: 0.7, green: 0.6, sacred: 0.25, forest: 0.95 }),
  treeSpacing: 9,
  bushSpacing: 5,
  bush: Object.freeze([0.55, 0.4]),
  bushKinds: Object.freeze(["park", "green", "sacred"]),
});

export const OBSTACLES = Object.freeze({ bushes: 0.6, poles: 0.18, lamps: 0.15, signals: 0.16, trees: 0.22, grandTrees: 0.8, vendings: 0.55, pillars: 1.2, cell: 10 });

const STREET_LUMPS = Object.freeze([
    Object.freeze([0.95, 0, 0.6, 0]),
    Object.freeze([0.7, 0.55, 1.05, 0.3]),
    Object.freeze([0.64, -0.6, 0.95, -0.25]),
    Object.freeze([0.58, 0.1, 1.5, -0.35]),
    Object.freeze([0.55, -0.25, 0.4, 0.65]),
    Object.freeze([0.5, 0.7, 0.45, -0.5]),
    Object.freeze([0.48, -0.75, 0.5, 0.35]),
    Object.freeze([0.42, 0.25, 1.25, 0.6]),
    Object.freeze([0.4, -0.35, 1.6, 0.1]),
]);

const GRAND_LUMPS = Object.freeze([
    Object.freeze([0.78, 0, 0.78, 0]),
    Object.freeze([0.62, 0.72, 0.58, 0.1]),
    Object.freeze([0.6, -0.7, 0.54, -0.15]),
    Object.freeze([0.58, 0.15, 0.54, 0.72]),
    Object.freeze([0.56, -0.2, 0.58, -0.7]),
    Object.freeze([0.5, 0.55, 0.64, -0.55]),
    Object.freeze([0.5, -0.55, 0.66, 0.55]),
    Object.freeze([0.46, 0, 1.18, 0.1]),
    Object.freeze([0.42, 0.95, 0.4, -0.3]),
    Object.freeze([0.42, -0.95, 0.38, 0.35]),
    Object.freeze([0.4, 0.4, 0.36, 0.95]),
    Object.freeze([0.4, -0.45, 0.36, -0.95]),
]);

export const TREE_LOOK = Object.freeze({
  bark: 0x8a7868,
  barkRepeat: Object.freeze([2, 3]),
  core: 0.8,
  coreShade: 0.55,
  cards: Object.freeze({
    texture: "assets/textures/leaf_cards.webp",
    meanLight: 0.1841,
    detail: Object.freeze([0.45, 1.8]),
    alphaTest: 0.3,
    size: Object.freeze([1.2, 1.9]),
    perSquareMeter: 2.6,
    lift: Object.freeze([0.88, 1.12]),
    tilt: 0.45,
    floor: -0.6,
    buried: 0.82,
    upBias: 0.35,
    underside: 0.5,
    farBoost: 1.4,
    farFrom: 18,
    farTo: 90,
  }),
  street: Object.freeze({
    trunkTop: 0.13,
    trunkBase: 0.2,
    squash: 0.85,
    limb: Object.freeze([0.04, 0.09]),
    lumps: STREET_LUMPS,
    branches: Object.freeze([Object.freeze([0.5, 0.35]), Object.freeze([-0.45, -0.2]), Object.freeze([0.1, -0.5])]),
  }),
  grand: Object.freeze({
    trunk: 3,
    crown: 5.2,
    trunkTop: 0.42,
    trunkBase: 0.72,
    squash: 0.75,
    limb: Object.freeze([0.14, 0.3]),
    lumps: GRAND_LUMPS,
    branches: Object.freeze([Object.freeze([0.75, 0.2]), Object.freeze([-0.7, -0.25]), Object.freeze([0.15, -0.8]), Object.freeze([-0.2, 0.8]), Object.freeze([0.5, 0.6])]),
  }),
});

export const FOLIAGE = Object.freeze({
  leavesPerMeter: 16,
  clumpsPerMeter: 1.6,
  gapShare: 0.42,
  gapsFadeNear: 45,
  gapsFadeFar: 110,
  shade: 0.28,
  underside: 0.55,
  blobDetail: 1,
  bumpiness: 0.14,
  sprigs: Object.freeze({ meters: 0.9, shuffle: 1.3, clumpMeters: 2.7, cut: 0.4, detail: Object.freeze([0.5, 1.6]), hollow: 0.45 }),
});

export const VENDING_LOOK = Object.freeze({
  width: 1,
  height: 1.83,
  depth: 0.72,
  front: 0.37,
  dark: 0x1c1d20,
  panel: 0xeaf4ff,
  price: 0xffe08a,
  shelves: Object.freeze([0.5, 0.62, 0.74, 0.86]),
});

export const CITY_LIGHTS = Object.freeze({
  count: 4,
  color: 0xffd9a0,
  intensity: 320,
  reach: 46,
  decay: 1.6,
  cell: 60,
  refresh: 4,
  samePole: 0.5,
  lens: Object.freeze({ size: Object.freeze([0.6, 0.06, 0.24]), color: 0xffe9c4 }),
  lampDrop: 0.4,
  glow: Object.freeze({ kinds: Object.freeze(["walk", "paved"]), spacing: 16, height: 3.4, share: 0.3 }),
  aimed: Object.freeze({ intensity: 320, reach: 46, decay: 1.6, angle: 1.3, penumbra: 0.3 }),
});

const BASE_AREAS = Object.freeze({
  park: Object.freeze({ color: 0x5c7a45, lift: 0.024, texture: "leafy_grass", tile: 2, tint: 0xaed191 }),
  green: Object.freeze({ color: 0x66844c, lift: 0.02, texture: "leafy_grass", tile: 2, tint: 0xb6d49a }),
  lawn: Object.freeze({ color: 0x66844c, lift: 0.008, texture: "leafy_grass", tile: 2, tint: 0xb6d49a }),
  sacred: Object.freeze({ color: 0x7d7264, lift: 0.016 }),
  lot: Object.freeze({ color: 0x8e8d89, lift: 0.012 }),
  forest: Object.freeze({ color: 0x2f4a26, lift: 0.022 }),
  sand: Object.freeze({ color: 0x8a7654, lift: 0.018, texture: "sand_01", tile: 3.6, tint: 0xb7aa95, relief: 0.45 }),
});

export const AREAS = Object.freeze({ ...BASE_AREAS, ...(CITY.areaLooks ?? {}) });

export const MODELS = Object.freeze({
  folder: "assets/models",
  use: Object.freeze({
    potted_plant_04: Object.freeze({ file: "potted_plant_04_lite", as: "planter", scale: 3.5, turn: 0 }),
    outdoor_table_chair_set_01: Object.freeze({ file: "outdoor_table_chair_set_01_lite", as: "cafe", scale: 1, turn: 0 }),
    metal_trash_can: Object.freeze({ file: "metal_trash_can_lite", as: "bin", scale: 1, turn: 0 }),
    water_manhole_cover: Object.freeze({ file: "water_manhole_cover_lite", as: "manhole", scale: 1, turn: 0 }),
  }),
});

export const CARS = Object.freeze({
  classes: Object.freeze(["street", "avenue"]),
  minCarriage: 5.4,
  slot: 6.4,
  length: 4.2,
  width: 1.66,
  kerbGap: 0.25,
  cornerGap: 11,
  wheel: 0.31,
  vanShare: 0.35,
  tints: Object.freeze([0xe9e9e6, 0xd8d9da, 0x1d1f22, 0x8d9296, 0x2b3a52, 0x7a1f1f, 0xb9b3a4, 0x3c4a3e, 0xf2f0ea, 0x55595e]),
  look: Object.freeze({ tyre: 0x17181a, hub: 0xa9acb0, glass: 0x1c252c, headlight: 0xf3f1e6, taillight: 0x8f1a16 }),
  models: Object.freeze({
    sedan: Object.freeze({
      body: Object.freeze([[-2.08, 0.3], [-2.1, 0.78], [-1.55, 0.9], [0.75, 0.92], [1.85, 0.72], [2.1, 0.58], [2.08, 0.3]]),
      cabin: Object.freeze([[-1.5, 0.88], [-1.15, 1.36], [0.35, 1.38], [1.0, 0.9]]),
      roof: Object.freeze([[-1.18, 1.34], [-1.1, 1.43], [0.3, 1.45], [0.42, 1.36]]),
      axles: Object.freeze([-1.3, 1.32]),
      lampHeight: 0.68,
    }),
    van: Object.freeze({
      body: Object.freeze([[-2.08, 0.3], [-2.1, 1.02], [1.25, 1.02], [1.95, 0.82], [2.1, 0.6], [2.08, 0.3]]),
      cabin: Object.freeze([[-2.02, 1.0], [-1.98, 1.72], [0.75, 1.72], [1.35, 1.0]]),
      roof: Object.freeze([[-2.0, 1.7], [-1.95, 1.8], [0.68, 1.8], [0.82, 1.7]]),
      axles: Object.freeze([-1.35, 1.38]),
      lampHeight: 0.78,
    }),
  }),
});

export const GROUND_NOISE = Object.freeze({ patchMeters: 3.5, patchDepth: 0.16, grainMeters: 0.025, grainDepth: 0.07, grainFadeNear: 3, grainFadeFar: 14, stainMeters: 11, stainDepth: 0.1 });

export const CANOPY = Object.freeze({
  use: "roof",
  sampleStep: 2,
  minRun: 20,
  maxWidth: 16,
  minRing: 3,
  shelterArea: 260,
  shelterHeight: 3.3,
  height: 7.4,
  color: 0xf4f1e8,
  opacity: 0.72,
  glow: 0.5,
  beamColor: 0x8d9296,
  beam: Object.freeze([0.3, 0.4]),
  post: 0.14,
  parallel: 0.001,
  rib: Object.freeze({ step: 7, tall: 0.32, thick: 0.18, ridge: 0.14 }),
  banner: Object.freeze({ step: 16, width: 2.6, low: 4.3, tall: 0.75, thick: 0.05, proud: 0.012, boardColor: 0x3a3d40, palettes: Object.freeze(["red", "white", "indigo", "ochre", "green"]) }),
});

export const CANAL = Object.freeze({ gap: 0.4, width: 0.45, wall: 0.15, step: 12, wallLift: 0.07, waterLift: 0.09, wallColor: 0xa9a89f });

export const CALM = Object.freeze({ minRing: 3, cell: 14, match: 0.6, surface: "paved", classes: Object.freeze(["street", "lane"]) });

export const BEACH = Object.freeze({
  step: 14,
  probe: 12,
  wood: 0x9a7a55,
  roof: 0x6f5a45,
  white: 0x9d998f,
  red: 0xc8372f,
  cloths: Object.freeze([0xd9483b, 0x2f6fb0, 0xf2c230, 0xf4f1e8, 0x3aa08a, 0xe8843a]),
  roughness: 0.8,
  hut: Object.freeze({
    every: 3, back: 46, width: 12, depth: 8, floor: 0.35, height: 3.1, post: 0.16, roof: 0.14, overhang: 0.9, counter: 1.05, bench: 0.45, flags: 7,
    valance: 0.45, cloth: 0.03, counterInset: 0.6, counterAcross: Object.freeze([1.2, 1.8]),
    benchFrom: 0.8, benchEnd: 2.4, benchLength: 1.8, benchThick: 0.06, benchAcross: Object.freeze([-2.4, -1.9]),
    flagWide: 0.5, flagTall: 0.9, flagThick: 0.04,
  }),
  parasol: Object.freeze({
    rows: Object.freeze([16, 26, 36]), share: 0.7, pole: 0.05, height: 2.05, span: 2.1, thick: 0.07, towel: Object.freeze([1.8, 0.9]),
    capShare: 0.5, capRise: 1.2, towelFrom: 0.3, towelLift: Object.freeze([0.02, 0.05]), jitter: 0.7, backJitter: 6,
  }),
  tower: Object.freeze({ every: 9, offset: 4, back: 13, leg: 0.12, deck: 2.4, size: 1.8, cabin: 1.5, flag: 1.8, rim: 0.3, slab: 0.12, roofRim: 0.2, mast: 0.06, pennant: Object.freeze([0.7, 0.5, 0.03]) }),
});

const BASE_SHORE = Object.freeze({
  seaName: "sea",
  wetColor: 0x5a4c36,
  wetOpacity: 0.55,
  foamColor: 0xf4f6f4,
  foamOpacity: 0.92,
  lift: 0.04,
  offset: -2,
  roughness: 0.4,
  seaReach: 9,
  sandReach: 11,
  probe: 3,
  pieceStep: 8,
  mitreFloor: 0.35,
  bankRun: 3,
  bankLip: 0.9,
  bankReach: 12,
  swash: Object.freeze({ runup: 4.6, least: 0.5, pace: 0.8, turns: 1.4, drift: 0.012, driftPace: 0.04, ragged: 1.8, raggedScale: 0.3, raggedPace: 0.18, drying: 2.6, dryEdge: 0.5 }),
  film: Object.freeze({ color: 0x79b9ae, thin: 0.22, deep: 0.55, lip: 0.2, blend: 0.6, fadeFrom: 0.2 }),
  foam: Object.freeze({ width: 1.1, core: 0.3, laceShare: 0.6, laceFrom: 0.25, laceTo: 0.7, laceAlong: 1.7, laceAcross: 2.3, lacePace: 0.6, patchFrom: 0.6, patchTo: 0.8, patchAlong: 0.8, patchAcross: 1.3, patchPace: 0.35, patchShare: 0.55 }),
});

export const SHORE = Object.freeze({ ...BASE_SHORE, ...(CITY.shoreLook ?? {}) });

export const FIELDS = Object.freeze({
  lift: 0.02,
  tints: Object.freeze([0x3f6a1c, 0x4a7722, 0x356018, 0x557f26, 0x44701e, 0x67802a]),
  rowDirection: Object.freeze([0.94, 0.34]),
  rowSpacing: 0.3,
  rowDepth: 0.3,
  rowFadeNear: 25,
  rowFadeFar: 120,
});

export const RICE = Object.freeze({
  texture: "assets/textures/rice_cards.png",
  cells: 4,
  maskSize: 2048,
  spacing: Object.freeze([0.3, 0.34]),
  jitter: 0.5,
  blades: 3,
  width: 0.62,
  height: Object.freeze([0.78, 1.02]),
  fadeFrom: 20,
  fadeTo: 30,
  roadGap: 0.7,
  buildingGap: 1.5,
  alphaTest: 0.4,
  meanLight: 0.0975,
  detail: Object.freeze([0.45, 1.9]),
  rootShade: 0.5,
  ear: Object.freeze([1.3, 1.16, 0.6]),
  sway: Object.freeze({ speed: 1.7, ripple: 0.035, gust: 0.16, gustSpeed: 1.1, gustLength: 23, shine: 0.22, direction: Object.freeze([0.8, 0.6]) }),
});

export const BACKDROP = Object.freeze({
  radius: 540,
  stepDeg: 1.5,
  taperDeg: 14,
  nearShare: 0.55,
  nearInset: 12,
  nearDarken: 0.78,
  base: -4,
  slopeDeg: 50,
  tone: 0.55,
  haze: 0.3,
  nearHaze: 0.14,
  crown: 9,
  crownSquash: 1.6,
  fineShare: 0.4,
  fineScale: 2.7,
  crownTone: Object.freeze([0.5, 1.25]),
  footShade: 0.7,
  footRise: 26,
  townBlocks: 80,
  townTone: Object.freeze([0.82, 1.18]),
});

export const RIVER = Object.freeze({
  skyShare: 0.18,
  lift: 0.008,
  pondLift: 0.027,
  roughness: 0.14,
  metalness: 0.1,
  waves: Object.freeze([
    Object.freeze([1, 0, 0.55, 0.9, 0.05]),
    Object.freeze([0.6, 0.8, 0.9, 1.3, 0.04]),
    Object.freeze([-0.7, 0.71, 1.7, 1.9, 0.03]),
    Object.freeze([0.2, -0.98, 3.1, 2.6, 0.02]),
  ]),
});

export const BUILDING_LEVELS = Object.freeze([
  Object.freeze({ maxArea: 60, levels: Object.freeze([2, 3]) }),
  Object.freeze({ maxArea: 200, levels: Object.freeze([2, 5]) }),
  Object.freeze({ maxArea: 800, levels: Object.freeze([4, 8]) }),
  Object.freeze({ maxArea: Infinity, levels: Object.freeze([5, 10]) }),
]);


export const MINIMAP = Object.freeze({ pixelsPerMeter: 0.5 });

export const FACADE = Object.freeze({
  tileMeters: Object.freeze({ rectangular_facade_tiles: 1.0, tw_small_tile: 1.0,  brick_wall_001: 1.1, church_bricks_03: 1.2 }),
  gain: Object.freeze({ white_planks_clean: 1.5, corrugated_iron: 1.8, white_stucco_02: 1.3, rectangular_facade_tiles: 1.7, tw_small_tile: 1.5, pebble_embedded_concrete: 1.75, large_sandstone_blocks: 1.9, red_sandstone_wall: 1.2, concrete_floor_01: 1.9, concrete_tile_facade: 2.1, dark_wooden_planks: 1.35, brushed_concrete: 1.3, painted_concrete: 1.4 }),
  texture: "beige_wall_001",
  textureTile: 2.5,
  bay: 2.6,
  sillShare: 0.3,
  windowGlow: 0.22,
  albedoKnee: 0.16,
  albedoCap: 0.3,
  shopTones: Object.freeze([0x2f4a3c, 0x6a2b30, 0x2c3c5c, 0x3a3835, 0x7a6a4c]),
  shopTrim: 1.35,
  shutterTone: 0x737679,
  shopTop: 0.98,
  parapet: 0.6,
  eave: 0.15,
  parapetFromLevels: 3,
  gableEndBelow: 0.2,
  streetProbe: 3.5,
  sightSteps: Object.freeze([0.15, 0.3, 0.45, 0.6, 0.75, 0.9]),
  shopKinds: Object.freeze(["walk", "paved", "street", "avenue"]),
  laneShopShare: 0.4,
  grille: Object.freeze({ share: 0.65, every: 0.12, rail: 0.32, bar: 0.022, near: 18, far: 45, light: 0xb8bab8, rust: 0x3e3530, rustShare: 0.35 }),
});

export const LABELS = Object.freeze({
  flat: Object.freeze({ columns: 5, rows: 32, cell: Object.freeze([256, 64]) }),
  upright: Object.freeze({ columns: 12, rows: 8, cell: Object.freeze([64, 256]) }),
  serif: '"Hiragino Mincho ProN", "Songti TC", "Noto Serif CJK TC", "Didot", "Times New Roman", serif',
  glyph: 0.62,
  uprightGlyph: 0.8,
  fill: 0.88,
  frame: 0.05,
  glow: 0.12,
  roughness: 0.7,
  anisotropy: 8,
  proud: 0.012,
  salt: 97,
  palettes: Object.freeze({
    paper: Object.freeze({ background: "#f3eee2", text: "#1d1a17" }),
    plaque: Object.freeze({ background: "#17120e", text: "#d8b25a" }),
    wood: Object.freeze({ background: "#6b4a2e", text: "#f2e6cf" }),
    red: Object.freeze({ background: "#b5322a", text: "#f6eee0" }),
    indigo: Object.freeze({ background: "#23355e", text: "#f1ece0" }),
    green: Object.freeze({ background: "#2f5d46", text: "#f3ecd9" }),
    ochre: Object.freeze({ background: "#d9a441", text: "#2a1c10" }),
    white: Object.freeze({ background: "#ffffff", text: "#b5322a" }),
    black: Object.freeze({ background: "#1b1b1d", text: "#f2efe8" }),
    cream: Object.freeze({ background: "#efe6d0", text: "#4a2f1c" }),
    yellow: Object.freeze({ background: "#f2c531", text: "#1d1a17" }),
    blue: Object.freeze({ background: "#1f5fa8", text: "#ffffff" }),
    gilt: Object.freeze({ background: "#1f3a2c", text: "#d8b25a" }),
    bordeaux: Object.freeze({ background: "#5c1f2a", text: "#e2c27a" }),
    navy: Object.freeze({ background: "#1c2742", text: "#e2c27a" }),
    vermilion: Object.freeze({ background: "#c8391f", text: "#f7efe0", framed: true }),
    lantern: Object.freeze({ background: "#f4ead2", text: "#b5322a" }),
    slate: Object.freeze({ background: "#4a5058", text: "#f2efe8" }),
  }),
});

export const SIGNS = Object.freeze({
  colorsPerShop: 2,
  glow: 0.25,
  standoff: 0.09,
  minEdge: 3.2,
  boardBase: 2.46,
  boardHeight: 0.66,
  boardMaxWidth: 4.6,
  boardAtlas: Object.freeze({ columns: 4, cell: Object.freeze([512, 128]) }),
  pillarFromLevels: 3,
  pillarHeight: 4.2,
  pillarWidth: 0.85,
  pillarAtlas: Object.freeze({ columns: 10, cell: Object.freeze([112, 560]) }),
});

export const INFILL = Object.freeze({
  cell: 2,
  inset: 0.6,
  gap: 0.6,
  edge: 4,
  width: Object.freeze([4.6, 7.5]),
  depth: Object.freeze([10, 16]),
  levels: Object.freeze({ avenue: Object.freeze([5, 9]), street: Object.freeze([3, 6]), lane: Object.freeze([2, 4]), walk: Object.freeze([2, 4]) }),
});

export const EXTRAS = Object.freeze({
  trimColor: 0xb4b1a8,
  parapet: Object.freeze({ height: 0.32, out: 0.1, back: 0.18 }),
  plinth: Object.freeze({ height: 0.38, out: 0.035, color: 0x6f6d68 }),
  band: Object.freeze({ height: 0.14, out: 0.06, share: 0.45 }),
  laundry: Object.freeze({ rodHeight: 2.05, rod: 0.03, width: 0.5, gap: 0.14, drop: 0.85, thick: 0.02, inset: 0.3, most: 9, skip: 0.2, rodColor: 0x9a9da0, colors: Object.freeze([0xf2f0ea, 0xdfe6ee, 0x4a5f86, 0xb5483e, 0x2e2f33, 0xd8c7a0, 0x7fa88f, 0xe8b9c0]) }),
  plant: Object.freeze({ size: 0.32, pot: 0.22, share: 0.5, leaf: 0x3d6b3a, potColor: 0x9a5a3c }),
  aerial: Object.freeze({ height: 2.6, thick: 0.04, arm: 1.1, arms: 4, share: 0.5, color: 0x8d9093 }),
});

export const DETAIL = Object.freeze({
  buildMs: 5,
  blockStep: 1.5,
  labelStandoff: 0.05,
  cell: 50,
  radius: 95,
  keep: 140,
  roughness: 0.55,
  metalness: 0.2,
  frame: Object.freeze({ thick: 0.06, depth: 0.08, sillDepth: 0.16, sillDrop: 0.06, mullion: 0.02 }),
  frameLevels: 9,
  cooler: Object.freeze({ width: 0.8, height: 0.55, depth: 0.3, gap: 0.06, drop: 0.22 }),
  cage: Object.freeze({ depth: 0.36, bar: 0.025, bars: 7, margin: 0.08 }),
  juliet: Object.freeze({ height: 0.5, depth: 0.14, bars: 8 }),
  shutter: Object.freeze({ width: 0.3, depth: 0.045 }),
  balcony: Object.freeze({ fromLevels: 4, minLength: 6, depth: 1.1, slab: 0.14, rail: 1.05, panel: 0.07, inset: 0.25 }),
  awning: Object.freeze({ top: 2.95, drop: 0.45, reach: 1.15, valance: 0.18, inset: 0.15 }),
  roof: Object.freeze({ hut: Object.freeze([2.6, 2.3, 2.4]), share: 0.55 }),
  pipe: Object.freeze({ inset: 0.18, size: 0.09 }),
  hood: Object.freeze({ skip: 0.35, rise: 0.14, reach: 0.5, drop: 0.2, margin: 0.12, lip: 0.04, underShade: 0.55 }),
  shed: Object.freeze({ height: 2.5, along: Object.freeze([0.45, 0.85]), deep: Object.freeze([4, 8]), inset: 0.5, rise: 0.55, overhang: 0.25, minLevels: 2, minLength: 2 }),
  roundTank: Object.freeze({ sides: 8, lowSides: 4, radius: 0.62, height: 1.45, legs: 0.45, leg: 0.06 }),
  grille: Object.freeze({ inset: 0.07, proud: 0.012, color: 0x3d4043 }),
  colors: Object.freeze({
    lightFrame: 0xc8c8c4, darkFrame: 0x2a2c2e, unit: 0xd9d8d2, metal: 0x6f7377, pipe: 0x8b8e8c, concrete: 0x9a9892, steel: 0xb9bdc0,
    shutters: Object.freeze([0x35574a, 0x3c5273, 0x6b332a, 0x8a8f7a, 0x4a4f55]),
    awnings: Object.freeze([0x9a2e2a, 0x1f4f3a, 0x26426e, 0xc9a23a, 0xd8d2c4, 0x6a3a22]),
  }),
});

export const INSTANCES = Object.freeze({ farRange: 420, nearRange: 170, clutterRange: 120 * QUALITY.far.clutter, groundRange: 60, smallShadowReach: 45, refreshStep: 12, sectors: 6, startCapacity: 16, growth: 2 });

export const CLUTTER = Object.freeze({
  slot: 3.2,
  jitter: 0.5,
  arcadeExtra: 0.2,
  standoff: Object.freeze({ bin: 0.5, bicycle: 0.55, scooter: 0.6, moto: 0.95, planter: 0.45, standSign: 0.7, cone: 0.9, cafe: 0.95 }),
  radius: Object.freeze({ bin: 0.32, bicycle: 0.35, scooter: 0.4, moto: 0.4, planter: 0.3, standSign: 0.3, cone: 0.18, cafe: 0.55 }),
  moto: Object.freeze({ wheel: 0.21, base: 1.28, tail: Object.freeze([0.42, 0.2, 0.85]), tailLight: 0x8a1a14, tints: Object.freeze([0xe8e8e4, 0x1c1d20, 0x8e9196, 0x24324a, 0xd9dcdf, 0x2a2b2e, 0x9a2a22, 0xb8b2a4]) }),
  tints: Object.freeze([0xc8372d, 0x2f5fa8, 0x2f7d4f, 0xe0e0dc, 0x2a2c30, 0xd9a520, 0x7a4a8a, 0x4f6f3a]),
  look: Object.freeze({ rubber: 0x1b1c1e, steel: 0x9a9da0, lamp: 0xf4f0d8, pot: 0x9a5a3c, board: 0x3a2c22, cone: 0xe8571c, table: 0xd8d4cc }),
});
