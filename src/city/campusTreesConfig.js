import { EAST_MORE_TREES, EAST_WALK_TREES } from "../venue/eastRingConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 76、89 條（學思湖邊的垂柳與南洋杉；位置照照片推測）、第 79 條（大草坪邊的大樹）。
import { civilTrees } from "../venue/civilHall.js";
// 見 docs/技術規範.md 第 9 節第 180 條「東面」：圖書館東面花台的一排樹。
import { EECS_GROUNDS } from "./eecsGroundsConfig.js";
import { ARCH_LANG_GROUNDS } from "./archLangGroundsConfig.js";
import { GUEST_HOUSE } from "./guestHouseConfig.js";
import { ENG_GROUNDS } from "./engGroundsConfig.js";
import { ZQ_GROUNDS } from "../venue/zhongqinGroundsConfig.js";
import { GYM_TREES, SLOPE_TREES } from "./gymYardConfig.js";
import { ADMIN_GROUNDS } from "./adminGroundsConfig.js";
import { SCI_ALLEY } from "./sciAlleyConfig.js";
import { TWIN_GROUNDS } from "./twinGroundsConfig.js";
import { FIELD_GROUNDS } from "./fieldGroundsConfig.js";
import { LIBRARY_TREES } from "../venue/libraryGroundsConfig.js";
import { recHallTrees } from "../venue/recHallPlan.js";
import { WALL_TREES } from "../venue/outerWallConfig.js";
import { NORTH_RAIN_TREE, NORTH_TREES } from "../venue/northSideConfig.js";
import { SOUTH_TREES, SOUTH_TREE_SWAP } from "../venue/southLaneConfig.js";
import { BUSINESS_TREES } from "./businessHallConfig.js";
import { MOS_TREES } from "../venue/mosTreesConfig.js";
import { LAWN_PARK } from "./lawnParkConfig.js";
import { GONG_GROUNDS } from "../venue/gongGroundsConfig.js";
import { WEST_TREES } from "../venue/westStreetConfig.js";
// 見 docs/技術規範.md 第 9 節第 118 條「樹」：南洋杉照 B52、B54 收窄（squash 是水平方向的比例）。
const ARAUCARIA_SQUASH = 0.75;
const SLIM_BROADLEAF_SQUASH = 0.6;
// 見 docs/技術規範.md 第 9 節第 139 條「南洋杉」：B52、B54 南洋杉是很深的墨綠，遊戲裡比照片亮約四成，葉色整體壓暗。
const ARAUCARIA_DIM = 0.62;
const tree = (x, z, kit, scale = 1) => Object.freeze({ at: Object.freeze([x, z]), kit, scale, ...(kit === "araucaria" ? { squash: ARAUCARIA_SQUASH, dim: ARAUCARIA_DIM } : {}) });
// 見 docs/技術規範.md 第 9 節第 136 條「龍柏」：改用自己烘焙的龍柏組（tools/campus_trees.json 的 juniper_src，模型高 5 公尺），不再借松樹收窄。
const JUNIPER_SCALE = 0.9;
const juniper = (x, z) => tree(x, z, "juniper", JUNIPER_SCALE);
const slimBroadleaf = (x, z, scale) => Object.freeze({ ...tree(x, z, "canopy", scale), squash: SLIM_BROADLEAF_SQUASH });
// 見 docs/技術規範.md 第 9 節第 145 條「樹穴」：種在鋪面上的樹加水泥框樹穴（cities.js 的 treePitLooks.plaza）。
const pitted = (spec) => Object.freeze({ ...spec, pit: "plaza" });
// 見 docs/技術規範.md 第 9 節第 89 條「廣場」。
const young = (x, z, scale = 0.7) => Object.freeze({ at: Object.freeze([x, z]), kit: "canopy", scale, pit: "soil", stake: true });
// 見 docs/技術規範.md 第 9 節第 175 條「第三輪：樹」：B73 平台東緣一排、鏡頭頭頂兩棵、西草坪三棵（位置用照片角度反推，推測）。
const dimmed = (spec, dim) => Object.freeze({ ...spec, dim });
const RENYAN_B73_TREES = Object.freeze([
  ...[[-27, 193, "banyan", 1.3], [-26.5, 182, "banyan", 1.35], [-27, 171, "banyan", 1.25], [-69, 217.4, "spread", 1.6], [-54.2, 218.4, "spread", 1.5]].map(([x, z, kit, scale]) => pitted(dimmed(tree(x, z, kit, scale), 0.78))),
  ...[[-75.6, 207.8, "round", 2.0], [-77, 173, "round", 2.4], [-72, 194, "round", 0.8]].map(([x, z, kit, scale]) => Object.freeze({ ...dimmed(tree(x, z, kit, scale), 0.8), boxed: true })),
]);
const PLAZA_TREES = Object.freeze([
  ...EECS_GROUNDS.eastTrees,
  ...[145, 165, 185, 205, 225].map((x) => young(x, 50, 0.65)),
  ...SLOPE_TREES.slice(0, 2),
  ...[-46, -38, -14, -6].map((x) => tree(x, 211, "banyan", 1.2)),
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

// 見 docs/技術規範.md 第 9 節第 113 條「樹」：照片 B02（商學北側草坪一排大榕樹）、B54（理學大樓南面樓前一排直立的樹；第 118 條改成細高闊葉＋最東一棵南洋杉）、B77（學思樓南側新植小樹）補上；位置照照片推測；理學南面那排大小與前後錯開一點，避免一排五棵一模一樣（巡查 P28）。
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
  // 見 docs/技術規範.md 第 9 節第 191 條「樓前」：佔原本三棵的順位，後面各棵樹的方向不變。
  ...TWIN_GROUNDS.trees,
  ...SCIENCE_TREES,
  ...[-228, -221, -214].map((x) => young(x, -70.5, 0.8)),
  // 見 docs/技術規範.md 第 9 節第 177 條「第三輪」：育樂館東側五棵氣根榕與西側花台的樹（位置在 recHallConfig.js）。
  ...recHallTrees(),
  // 見 docs/技術規範.md 第 9 節第 178 條「土木水利館」：北面步道、入口前與東面臨學思湖那排大樹。
  ...civilTrees().map(pitted),
]);

// 見 docs/技術規範.md 第 9 節第 133 條「走得穿的物件」、第 218 條「擋人的圓」。
export const TRUNK_REACH = Object.freeze({ banyan: 0.65, round: 0.35 });

// 見 docs/技術規範.md 第 9 節第 168 條「北門」：A33～A36 北門白牆後一棵冠幅很大的雨豆樹（位置推測）。
// 見 docs/技術規範.md 第 9 節第 206 條「北門大樹」。
const OUTER_TREES = Object.freeze([NORTH_RAIN_TREE, ...EAST_WALK_TREES, ...WALL_TREES]);

export const CAMPUS_TREES = Object.freeze({
  fengchia: Object.freeze([
    tree(-133.5, -67.5, "willow", 1.05),
    tree(-147.5, -65.5, "willow", 0.95),
    SLOPE_TREES[2],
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
    // 見 docs/技術規範.md 第 9 節第 187 條「樓前」：忠勤樓與建築館西面、廣場雨豆樹、北側。
    ...ZQ_GROUNDS.trees,
    // 見 docs/技術規範.md 第 9 節第 188 條「樹」。
    ...ARCH_LANG_GROUNDS.trees,
    ...ADMIN_GROUNDS.trees,
    ...SCI_ALLEY.trees,
    ...ENG_GROUNDS.trees,
    // 見 docs/技術規範.md 第 9 節第 192 條「樹」。
    ...SLOPE_TREES.slice(3),
    ...GYM_TREES,
    // 見 docs/技術規範.md 第 9 節第 194 條「廣場、草坡與樹」。
    ...GONG_GROUNDS.trees,
    ...TWIN_GROUNDS.moreTrees,
    // 見 docs/技術規範.md 第 9 節第 196 條「第一招待所」。
    ...GUEST_HOUSE.trees,
    ...FIELD_GROUNDS.trees,
    // 見 docs/技術規範.md 第 9 節第 199 條「樹」。
    ...LAWN_PARK.trees,
    // 見 docs/技術規範.md 第 9 節第 204 條「樹」。
    ...EAST_MORE_TREES,
    // 見 docs/技術規範.md 第 9 節第 206 條「樹」。
    ...NORTH_TREES,
    // 見 docs/技術規範.md 第 9 節第 205 條「樹」。
    ...WEST_TREES,
    // 見 docs/技術規範.md 第 9 節第 203 條「樹」。
    ...SOUTH_TREES.slice(SOUTH_TREE_SWAP),
  ]),
});
