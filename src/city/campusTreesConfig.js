import { EAST_WALK_SQUASH, EAST_WALK_TREES } from "../venue/eastGateConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 76、89 條（學思湖邊的垂柳與南洋杉；位置照照片推測）、第 79 條（大草坪邊的大樹）。
import { civilTrees } from "../venue/civilHall.js";
// 見 docs/技術規範.md 第 9 節第 180 條「東面」：圖書館東面花台的一排樹。
import { EECS_GROUNDS } from "./eecsGroundsConfig.js";
import { LIBRARY_TREES } from "../venue/libraryGroundsConfig.js";
import { recHallTrees } from "../venue/recHallPlan.js";
import { NORTH_RAIN_TREE_SCALE, WALL_TREES } from "../venue/outerWallConfig.js";
import { BUSINESS_TREES } from "./businessHallConfig.js";
import { MOS_TREES } from "../venue/mosTreesConfig.js";
// 見 docs/技術規範.md 第 9 節第 118 條「樹」：南洋杉照 B52、B54 收窄（squash 是水平方向的比例）。
const ARAUCARIA_SQUASH = 0.75;
const SLIM_BROADLEAF_SQUASH = 0.6;
// 見 docs/技術規範.md 第 9 節第 139 條「南洋杉」：B52、B54 南洋杉是很深的墨綠，遊戲裡比照片亮約四成，葉色整體壓暗。
const ARAUCARIA_DIM = 0.62;
const tree = (x, z, kit, scale = 1) => Object.freeze({ at: Object.freeze([x, z]), kit, scale, ...(kit === "araucaria" ? { squash: ARAUCARIA_SQUASH, dim: ARAUCARIA_DIM } : {}) });
// 見 docs/技術規範.md 第 9 節第 136 條「龍柏」：改用自己烘焙的龍柏組（tools/campus_trees.json 的 juniper_src，模型高 5 公尺），不再借松樹收窄。
const JUNIPER_SCALE = 0.9;
const juniper = (x, z) => tree(x, z, "juniper", JUNIPER_SCALE);
const WENHWA_CONIFERS = Object.freeze([[-274, 117, 0.95], [-274, 123, 0.85], [-274, 129, 1.0], [-274, 175, 0.9], [-273, 180, 0.95]]);
const slimBroadleaf = (x, z, scale) => Object.freeze({ ...tree(x, z, "canopy", scale), squash: SLIM_BROADLEAF_SQUASH });
// 見 docs/技術規範.md 第 9 節第 145 條「樹穴」：種在鋪面上的樹加水泥框樹穴（cities.js 的 treePitLooks.plaza）。
const pitted = (spec) => Object.freeze({ ...spec, pit: "plaza" });
// 見 docs/技術規範.md 第 9 節第 139 條「人言平台」：兩棵圓冠樹原本種在平台南牆線上（z 195），退到牆前地面；東邊那棵讓開台階口（x −60.5～−49.5）。
const RENYAN_FRONT_TREE_Z = 198.8;
// 見 docs/技術規範.md 第 9 節第 89 條「廣場」。
const young = (x, z, scale = 0.7) => Object.freeze({ at: Object.freeze([x, z]), kit: "canopy", scale, pit: "soil", stake: true });
// 見 docs/技術規範.md 第 9 節第 175 條「人言前大樹」：B73 台階右後方一排大樹冠（位置用照片角度反推，推測）。
const RENYAN_B73_TREES = Object.freeze([
  pitted(tree(-45, 199, "round", 1.6)),
  pitted(tree(-36, 197.5, "round", 1.5)),
]);
const PLAZA_TREES = Object.freeze([
  ...EECS_GROUNDS.eastTrees,
  ...[145, 165, 185, 205, 225].map((x) => young(x, 50, 0.65)),
  young(-190, -88, 0.75),
  young(-154, -88, 0.75),
  ...[-46, -38, -14, -6].map((x) => tree(x, 211, "banyan", 0.85)),
  ...[-78, -66].map((x) => tree(x, RENYAN_FRONT_TREE_Z, "round", 1.2)),
  ...RENYAN_B73_TREES,
]);

// 見 docs/技術規範.md 第 9 節第 95 條「大草坪」（第 113 條：圓冠樹照 B83 放大約三成）：B83（2026）與空拍 R05 草坪內散植松類與闊葉樹，原本只有邊緣一圈；位置避開踩出來的小徑（推測）。
const LAWN_INNER_TREES = Object.freeze([
  tree(-140, 88, "araucaria", 1.05),
  tree(-121, 84, "araucaria", 0.95),
  tree(-158, 66, "araucaria", 1.1),
  tree(-106, 96, "araucaria", 0.9),
  tree(-172, 80, "araucaria", 1.0),
  tree(-132, 72, "round", 1.7),
  tree(-115, 70, "round", 1.6),
  tree(-150, 60, "round", 1.7),
  tree(-170, 66, "round", 1.6),
]);

// 見 docs/技術規範.md 第 9 節第 113 條「樹」：照片 B02（商學北側草坪一排大榕樹）、B24（人文社會館南側停車場邊榕樹列）、B54（理學大樓南面樓前一排直立的樹；第 118 條改成細高闊葉＋最東一棵南洋杉）、B77（學思樓南側新植小樹）補上；位置照照片推測；理學南面那排大小與前後錯開一點，避免一排五棵一模一樣（巡查 P28）。
// 見 docs/技術規範.md 第 9 節第 183 條「第二輪：樹」：B54 南面八棵尖塔形柏樹＋一棵高南洋杉、B52 北面四棵南洋杉（照片反推位置）。
const SCIENCE_CYPRESS = Object.freeze({ squash: 0.62, dim: 0.5 });
const SCIENCE_TREES = Object.freeze([
  ...[[-176, 14, 2.5], [-171.5, 14.4, 2.75], [-167.3, 13.8, 3.2], [-160.8, 14.6, 2.75], [-156.1, 14.2, 3.0], [-151, 14.6, 3.15], [-146.6, 14.2, 3.05], [-137.6, 14, 2.75]].map(([x, z, scale]) => Object.freeze({ ...tree(x, z, "juniper", scale), ...SCIENCE_CYPRESS })),
  tree(-142.2, 23.9, "araucaria", 1.1),
  ...[[-163.3, -39.6, 0.8], [-139.4, -38.2, 0.85], [-134.5, -39.2, 0.75]].map(([x, z, scale]) => tree(x, z, "araucaria", scale)),
]);
const PHOTO_TREES = Object.freeze([
  tree(45.5, 215, "banyan", 0.85),
  tree(57.5, 215.5, "banyan", 0.8),
  ...[2, 14, 26].map((x) => pitted(tree(x, 135.3, "banyan", 1.3))),
  ...SCIENCE_TREES,
  ...[-228, -221, -214].map((x) => young(x, -70.5, 0.8)),
  // 見 docs/技術規範.md 第 9 節第 121 條「缺的樹」：B37 工學館西側大榕樹；B32 建築館西側綠帶的松樹與龍柏（龍柏用 pine 收窄，推測）。位置照照片推測。
  pitted(tree(-182, 160, "banyan", 1.4)),
  // 見 docs/技術規範.md 第 9 節第 177 條「第三輪」：育樂館東側五棵氣根榕與西側花台的樹（位置在 recHallConfig.js）。
  ...recHallTrees(),
  // 見 docs/技術規範.md 第 9 節第 123 條「松柏」：逢甲沒有載入 pine 組（treeConfig.js 的 PLANT_KITS.local.pine 只有美崙山），所以 pine 會隨機換成行道樹組，遠看是闊葉樹；A09、A10、B43 文華路綠籬後是層狀枝的高針葉樹，3 棵松樹改用已載入的南洋杉組，並沿綠籬補 5 棵；3 棵龍柏照舊（建築館西三角形預算）。
  ...[[-274.5, 137, 0.85], [-274.5, 147, 0.8], [-274, 163, 0.9], ...WENHWA_CONIFERS].map(([x, z, scale]) => tree(x, z, "araucaria", scale)),
  ...[[-273.5, 141.5], [-274.5, 152], [-274, 166]].map(([x, z]) => juniper(x, z)),
  // 見 docs/技術規範.md 第 9 節第 178 條「土木水利館」：北面入口前與東面臨學思湖那排大樹。
  ...civilTrees().map(({ at: [x, z], kit, scale, squash }) => pitted({ ...tree(x, z, kit, scale), ...(squash ? { squash } : {}) })),
]);

// 見 docs/技術規範.md 第 9 節第 133 條「走得穿的物件」：榕樹與圓冠樹模型（assets/trees/banyan、round 的 mesh.glb）樹根貼地處半徑約 1.06、0.70，擋人的圓照這個放大（再乘樹的 scale）。
export const TRUNK_REACH = Object.freeze({ banyan: 1.0, round: 0.7 });

// 見 docs/技術規範.md 第 9 節第 168 條「北門」：A33～A36 北門白牆後一棵冠幅很大的雨豆樹（位置推測）。
// 見 docs/技術規範.md 第 9 節第 182 條「北門雨豆樹」。
const OUTER_TREES = Object.freeze([tree(-108, -100.5, "spread", NORTH_RAIN_TREE_SCALE),...EAST_WALK_TREES.map(([x, z, scale]) => Object.freeze({ at: Object.freeze([x, z]), kit: "canopy", scale, squash: EAST_WALK_SQUASH, stake: true })), ...WALL_TREES]);

export const CAMPUS_TREES = Object.freeze({
  fengchia: Object.freeze([
    tree(-133.5, -67.5, "willow", 1.05),
    tree(-147.5, -65.5, "willow", 0.95),
    tree(-182, -84.5, "willow", 0.9),
    tree(-172.5, -37.4, "araucaria", 1.0),
    tree(-154.5, -37.2, "araucaria", 1.08),
    tree(-128, -38.6, "araucaria", 0.95),
    tree(-140, -38.4, "araucaria", 0.9),
    tree(-180.5, 41, "round", 1.75),
    tree(-180, 74, "round", 1.6),
    tree(-158, 100.5, "round", 1.7),
    tree(-117, 100, "round", 1.55),
    tree(-101.5, 58, "round", 1.65),
    ...PLAZA_TREES,
    ...LAWN_INNER_TREES,
    ...PHOTO_TREES,
    ...OUTER_TREES,
    ...LIBRARY_TREES,
    ...BUSINESS_TREES,
    ...EECS_GROUNDS.trees,
    ...MOS_TREES,
  ]),
});
