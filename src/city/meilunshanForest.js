// 地點 meilunshan 的山林（路邊立體樹、樹牆貼片、林下灌木與葉片卡、路面上方的樹冠）。規則見 docs/技術規範.md 第 9 節第 73、81、87、92、96、98 條。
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
// 近處立體樹與遠處貼片的交替帶（公尺）：見 docs/技術規範.md 第 9 節第 92 條。路邊樹 15 公尺內是立體（只畫鏡頭前 15 公尺內的，見 look.tight），見第 98 條。

// 花台裡種灌木（街景 C04：每個花台都長滿矮灌木），見 docs/技術規範.md 第 9 節第 96、98 條。
const PLANTER = ROADSIDE.kinds.planter;
const PLANTER_SOIL = 0.1;
// 花台混種：灌木、大葉、蕨類三種，灌木深淺四色（街景 C04 每個花台的綠色深淺不同），見 docs/技術規範.md 第 9 節第 98 條。
// 見 docs/技術規範.md 第 9 節第 158 條。
const PLANTER_MIX = Object.freeze({ shrub: 1 });
const PLANTER_TINTS = Object.freeze([0xffffff, 0xdfe9c2, 0xc9dba6, 0xeee6b8]);
const PLANTER_ROWS = Object.freeze(ROADSIDE.runs.filter((run) => run.kind === "planter").map((run) => Object.freeze({ line: run.line, side: run.side, offset: run.offset, segment: PLANTER.segment, lift: PLANTER.height - PLANTER_SOIL, spacing: 0.7, scale: range(0.45, 0.75), mix: PLANTER_MIX, herbScale: range(0.55, 0.85), tints: PLANTER_TINTS })));

// 忠烈祠主殿草坡靠預覽路線那面（陡坡）種一排灌木，照 C16 路邊是灌木覆蓋的坡；線的兩端由主殿外框（中心 -90.8, 57.3、轉向 -0.94）的本地座標 (-7, -7.3)～(-7, 9) 換算，見 docs/技術規範.md 第 9 節第 102 條。
const MOUND_LINE = ring([-89.04, 47.35], [-102.21, 56.97]);
// 坡腳分層（照 C16：路邊一條矮草、矮灌木帶開花、後面高灌木），見 docs/技術規範.md 第 9 節第 116 條；offset 正值往草坡那側。
const MOUND_ROWS = Object.freeze([
  Object.freeze({ line: MOUND_LINE, side: 1, offset: -0.7, lift: 0.4, spacing: 0.6, scale: range(0.5, 0.7), mix: Object.freeze({ fern: 1 }), herbScale: range(0.5, 0.8) }),
  Object.freeze({ line: MOUND_LINE, side: 1, offset: 0, lift: 0.4, spacing: 1.1, scale: range(1.0, 1.4) }),
  Object.freeze({ line: MOUND_LINE, side: 1, offset: 1.3, lift: 1.0, spacing: 1.8, scale: range(1.9, 2.6) }),
]);

// C28 院後土坡植栽：見 docs/技術規範.md 第 9 節第 161 條。
const STAIR_TINTS = Object.freeze([0xffffff, 0xd9e6bc, 0xc4d39c, 0xeee3b0]);

const YARD_BANK = ring([87.6, 95.0], [83.4, 89.5], [75.8, 78.0]);
const YARD_BANK_ROWS = Object.freeze([
  Object.freeze({ line: YARD_BANK, side: 1, offset: 0.9, lift: 0, spacing: 1.3, scale: range(1.4, 2.0), tints: STAIR_TINTS }),
  Object.freeze({ line: YARD_BANK, side: 1, offset: 1.8, lift: 0, spacing: 0.6, scale: range(0.5, 0.7), mix: Object.freeze({ fern: 1 }), herbScale: range(0.7, 1.1) }),
]);

// C28 民宅院子擋土牆腳（路那側）的雜草，見 docs/技術規範.md 第 9 節第 132 條。
const YARD_WEEDS = Object.freeze({ line: C28_YARD.wall, side: 1, offset: 0.3, lift: 0, spacing: 0.5, scale: range(0.5, 0.7), mix: Object.freeze({ fern: 1 }), herbScale: range(0.4, 0.7) });

const YARD_FRONT = ring(...START_SLOPE.ring.slice(0, 3));
const YARD_CORNER = ring([47.6, 97.5], [45.9, 99.0], [46.5, 99.6], [50.3, 104.5], [53.5, 108.6]);
// 見 docs/技術規範.md 第 9 節第 167 條。
const ROW_BACK = ring([56.5, 112.5], [63.5, 107.5], [69.5, 102.2], [76.5, 97.2], [85.5, 91.5], [88.5, 95.5], [79.5, 101.5], [72.5, 107], [66, 112], [59, 116.5]);

// 新興路南側亂石溝與溝邊石牆頂的雜草（照 F1、F2）：見 docs/技術規範.md 第 9 節第 161 條。
const DITCH_WEEDS = Object.freeze([
  Object.freeze({ line: XINXING_DITCH.line, side: 1, offset: XINXING_DITCH.floor[1] - 0.15, lift: 0, spacing: 0.55, scale: range(0.5, 0.7), mix: Object.freeze({ fern: 1 }), herbScale: range(0.5, 0.9) }),
  Object.freeze({ line: XINXING_DITCH.bankLine, side: 1, offset: XINXING_DITCH.bank + 0.25, lift: ROADSIDE.kinds.ditchBank.height - 0.25, spacing: 0.8, scale: range(0.5, 0.7), mix: Object.freeze({ fern: 1 }), herbScale: range(0.6, 1.0) }),
  // 見 docs/技術規範.md 第 9 節第 167 條。
  Object.freeze({ line: YARD_FRONT, side: 1, offset: 0.25, lift: 0, spacing: 0.5, scale: range(0.45, 0.65), mix: Object.freeze({ fern: 3, shrub: 1 }), herbScale: range(0.6, 1.0) }),
  ...[0.25, -0.25].map((offset) => Object.freeze({ line: YARD_CORNER, side: 1, offset, lift: 0, spacing: 0.7, scale: range(0.6, 0.9), mix: Object.freeze({ shrub: 2, fern: 1 }), herbScale: range(0.8, 1.2) })),
]);

// 楔形地南牆後（C34、C36）林下灌木與蕨類，牆內 2.7 公尺起（牆腳那條沒墊高）：見 docs/技術規範.md 第 9 節第 132 條。
const WALL_BACK_LINE = ring(WEDGE_EDGE[4], WEDGE_EDGE[3], [65.25, 75.31]);
const WALL_UNDER = Object.freeze([
  Object.freeze({ line: WALL_BACK_LINE, side: 1, offset: 2.8, lift: 0, spacing: 0.7, scale: range(0.5, 0.7), mix: Object.freeze({ fern: 1 }), herbScale: range(0.8, 1.3) }),
  Object.freeze({ line: WALL_BACK_LINE, side: 1, offset: 3.4, lift: 0, spacing: 1.5, scale: range(2.4, 3.3) }),
  Object.freeze({ line: WALL_BACK_LINE, side: 1, offset: 5.2, lift: 0, spacing: 2.2, scale: range(2.8, 3.8) }),
]);

// 起跑點一帶（石坡與楔形地）：街景 C31、C36 是細高、淺灰樹幹的中型樹，不是大榕樹，見 docs/技術規範.md 第 9 節第 98 條。
const START_WOODS = Object.freeze({ name: "start", ring: ring([30, 38], [100, 38], [100, 112], [30, 112]), edge: Object.freeze({ tall: 3, canopy: 2, round: 1 }), deep: Object.freeze({ tall: 3, canopy: 2 }), scales: Object.freeze({ edge: range(0.75, 1.0), deep: range(0.85, 1.15) }) });

// 雕塑後方楔形地（街景 C27～C36 牆後是貼地的濃密樹叢），見 docs/技術規範.md 第 9 節第 126 條。
const STATUE_BACK = ring([64, 74], [71, 70], [85, 60.5], [93, 55.5], [78, 54], [64, 64]);

// 路口東北角石砌高島（照 E3、E4）：一棵大榕樹、牆內一圈灌木與蕨類；見 docs/技術規範.md 第 9 節第 140 條。
const ISLAND_EDGE = ring(...BANYAN_ISLAND.base);
const ISLAND_ROWS = Object.freeze([
  Object.freeze({ line: ISLAND_EDGE, side: 1, offset: 1.8, lift: 0, spacing: 0.8, scale: range(0.5, 0.75), mix: Object.freeze({ fern: 2, shrub: 1 }), herbScale: range(0.6, 1.0) }),
  Object.freeze({ line: ISLAND_EDGE, side: 1, offset: 4.5, lift: 0, spacing: 2.2, scale: range(1.6, 2.4) }),
]);
// 第二棵見 docs/技術規範.md 第 9 節第 158 條。
const ISLAND_TREES = Object.freeze([Object.freeze({ at: Object.freeze([111.5, 69.5]), kit: "banyan", scale: 1.2, yaw: 2.2 }), Object.freeze({ at: Object.freeze([-11.6, 47]), kit: "canopy", scale: 0.9, yaw: 0.8 })]);

const ZONES = Object.freeze([
  SHRINE_ZONE,
  START_WOODS,
  Object.freeze({ name: "pines", ring: ring([-125, -112], [-52, -112], [-38, -76], [-44, -10], [-125, -10]), edge: Object.freeze({ hill_pine: 4, tall: 1 }), deep: Object.freeze({ hill_pine: 5, tall: 1 }), open: 0.75, crownKits: Object.freeze(["hill_pine"]), dims: Object.freeze({ hill_pine: HIGH ? 0.72 : 1 }) }),
  Object.freeze({ name: "hill", ring: ring([-36, 86], [4, 86], [14, 30], [24, -60], [34, -172], [0, -186], [-26, -150], [-34, -60], [-38, 30]), edge: Object.freeze({ tall: 5, canopy: 2, spread: 1 }), deep: Object.freeze({ tall: 4, canopy: 2, banyan: 1 }), open: 0.45 }),
]);

// 預覽路線中心 2.5 公尺內、或下停車場邊上會塞滿第三人稱鏡頭的樹（gen_hill11/treescan.mjs 掃出來的位置），見 docs/技術規範.md 第 9 節第 102 條。
const CAMERA_CLEARINGS = Object.freeze([
  Object.freeze({ at: Object.freeze([-68, 100]), radius: 5 }),
  Object.freeze({ at: Object.freeze([35.9, 75.8]), radius: 1 }),
  Object.freeze({ at: Object.freeze([14.7, 91.9]), radius: 1 }),
  Object.freeze({ at: Object.freeze([10.9, 93.6]), radius: 1 }),
]);

// 起跑點（cities.js 的 start）第一人稱看雕塑的視線：兩側 5 公尺內不種樹、3 公尺內灌木壓低，見 docs/技術規範.md 第 9 節第 135 條。
const STATUE_SIGHT = Object.freeze({ from: Object.freeze([58.5, 84.4]), to: STATUE.at, along: range(0.15, 0.98), trees: 5, shrubs: 3, shrubScale: 1.1 });
// E5 機位看「美崙山公園」字牆五個字：見 docs/技術規範.md 第 9 節第 144 條。
const nameSight = (to) => Object.freeze({ from: Object.freeze([100, 62]), to: Object.freeze(to), along: range(0.3, 1.0), trees: 2.5, shrubs: 2.5, shrubScale: 0.3 });
const NAME_SIGHTS = Object.freeze([nameSight([104.9, 48.0]), nameSight([107.6, 48.6]), nameSight([110.3, 49.2])]);
// 見 docs/技術規範.md 第 9 節第 167 條。
const CURVE_SIGN_SIGHT = Object.freeze({ from: Object.freeze([75, 51]), to: Object.freeze([76.3, 60.6]), along: range(0.5, 1.0), trees: 1.8, shrubs: 1.8, shrubScale: 0.3 });
// 北彎道白牆前後的灌木壓低、不種樹（原本灌木穿出牆面）：見 docs/技術規範.md 第 9 節第 144 條。
const NORTH_WALL_HUG = Object.freeze({ from: NORTH_CURVE_EDGE[0], to: NORTH_CURVE_EDGE[1], along: range(-0.05, 1.05), trees: 0.8, shrubs: 1.8, shrubScale: 0.6 });

// 見 docs/技術規範.md 第 9 節第 158 條。
const LOWER_LANE = ring([-86.1, 92.5], [-64.9, 130]);
const openLine = (from, to, trees) => Object.freeze({ from: Object.freeze(from), to: Object.freeze(to), along: range(0, 1), trees, shrubs: 0, shrubScale: 1 });
// C13_SIGHT：見 docs/技術規範.md 第 9 節第 174 條。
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

// 路邊野生植物、落葉、野生灌木：見 docs/技術規範.md 第 9 節第 217 條。
const WILD = Object.freeze({
  thicket: HILL_THICKET,
  ...(HIGH ? { litter: HILL_LITTER, wild: HILL_WILD_SHRUBS } : {}),
  fixtures: Object.freeze({ runs: ROADSIDE.runs, walls: Object.freeze(MEILUNSHAN_GROUND.ledges.map(({ base }) => base)), runMargin: 0.35, wallMargin: 0.9, litterMargin: 0.3 }),
});

// E5、C22、C24：新興路東端過路口後是一排行道樹，不是空草地；位置是推測。見 docs/技術規範.md 第 9 節第 217 條。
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
    Object.freeze({ at: Object.freeze([64.5, 65.5]), radius: 6 }),
    ...SHRINE.clearings,
    // 見 docs/技術規範.md 第 9 節第 158 條。
    Object.freeze({ at: Object.freeze([-17.2, 80.8]), radius: 2.6 }),
    // 第 140 條：木造涼亭四周不長樹（樹幹會穿過亭子）。
    Object.freeze({ at: Object.freeze([-67.8, 71.4]), radius: 3.6 }),
    ...CAMERA_CLEARINGS,
  ]),
  bare: Object.freeze([XINXING_SOUTH.ring]),
  // 見 docs/技術規範.md 第 9 節第 174 條「第四輪」。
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
  // 林子深處的灌木只種在 pines、hill 兩區（見第 98 條）。
  // 精緻版的深處灌木改由 HILL_WILD_SHRUBS.deep 種（第 217 條），這組只給流暢版。
  deepShrub: HIGH ? null : Object.freeze({ clear: 5, bands: Object.freeze([range(7, 12), range(12, 24), range(24, 40)]), spacing: 4.5, jitter: 0.5, scale: range(1.2, 2.4), zones: Object.freeze(["pines", "hill"]) }),
  salt: Object.freeze({ edge: 11, deep: 23, shrub: 37, herb: 51, crown: 67, hedge: 79 }),
  // 路邊林下不放大葉卡（清晨天光下是深藍色彎片），花台的大葉只用葉子沒被圖格裁掉的 4、5 兩格；見 docs/技術規範.md 第 9 節第 102 條。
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

// 第 147 條：精緻版近處貼片樹的樹幹部分疊一層樹皮貼圖（每 meters 公尺一格、strength 是疊上的比例），貼片放大時才出現。
const HILL_IMPOSTOR_BARK = Object.freeze({ texture: "bark_014", meters: 1.1, strength: 0.85 });

// 精緻版的樹：立體範圍、立體與貼片的交替帶（公尺）、近處貼片柔化；流暢版只有近處貼片柔化，第 106 條起再疊近處葉片細碎明暗 detail（見 docs/技術規範.md 第 9 節第 92、96、106 條）。
export const HILL_PLANT_MESH = Object.freeze({ high: Object.freeze({ treeMesh: 20, shrubMesh: 14, fade: 0.8, impostorSoft: Object.freeze({ reach: 2, normalLod: 2.5, from: 0.25, to: 0.6, bark: HILL_IMPOSTOR_BARK }) }), low: Object.freeze({ impostorSoft: Object.freeze({ reach: 2.5, normalLod: 2.5, from: 0.25, to: 0.6, detail: Object.freeze({ scale: 0.9, depth: 0.45, edge: 0.55 }) }) }) });

// 牌坊前路邊灌木坡上的仙丹花（照 C16 是一簇簇小花；花卡素材見 docs/技術規範.md 第 9 節第 106、111、116 條）。shrub 是 shrub 這種灌木的 reach／height（assets/trees/shrub/tree.json），花簇撒在縮 surface 倍的橢球面上、仰角 rise（弧度），每叢灌木 perShrub 簇（依畫質）、每簇 cluster.count 朵、散在 cluster.spread 公尺內；cells 是貼圖上每朵花的 [u0, v0, u1, v1]。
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
  // 離花叢中心超過這麼多公尺整片不畫（花只有 4～6 公分，遠了看不到）；見 docs/技術規範.md 第 9 節第 116 條。
  hideBeyond: Object.freeze({ high: 45, low: 35 }),
  cells: Object.freeze([cell(0, 0, 1, 1)]),
});
