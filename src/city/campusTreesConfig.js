import { EAST_MORE_TREES, EAST_WALK_TREES } from "../venue/eastRingConfig.js";

import { civilTrees } from "../venue/civilHall.js";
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
const ARAUCARIA_SQUASH = 0.75;
const SLIM_BROADLEAF_SQUASH = 0.6;
const ARAUCARIA_DIM = 0.62;
const tree = (x, z, kit, scale = 1) => Object.freeze({ at: Object.freeze([x, z]), kit, scale, ...(kit === "araucaria" ? { squash: ARAUCARIA_SQUASH, dim: ARAUCARIA_DIM } : {}) });
const JUNIPER_SCALE = 0.9;
const juniper = (x, z) => tree(x, z, "juniper", JUNIPER_SCALE);
const slimBroadleaf = (x, z, scale) => Object.freeze({ ...tree(x, z, "canopy", scale), squash: SLIM_BROADLEAF_SQUASH });
const pitted = (spec) => Object.freeze({ ...spec, pit: "plaza" });
const young = (x, z, scale = 0.7) => Object.freeze({ at: Object.freeze([x, z]), kit: "canopy", scale, pit: "soil", stake: true });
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

const SCIENCE_UPRIGHT = Object.freeze({ squash: 0.46, dim: 0.62, share: 0.56 });
const SCIENCE_TREES = Object.freeze([
  ...[[-176, 14, 2.5], [-171.5, 14.4, 2.75], [-167.3, 13.8, 3.2], [-160.8, 14.6, 2.75], [-156.1, 14.2, 3.0], [-151, 14.6, 3.15], [-146.6, 14.2, 3.05], [-137.6, 14, 2.75]].map(([x, z, scale]) => Object.freeze({ ...tree(x, z, "canopy", scale * SCIENCE_UPRIGHT.share), squash: SCIENCE_UPRIGHT.squash, dim: SCIENCE_UPRIGHT.dim })),
  tree(-142.2, 23.9, "araucaria", 1.1),
  ...[[-163.3, -39.6, 0.8], [-139.4, -38.2, 0.85], [-134.5, -39.2, 0.75]].map(([x, z, scale]) => tree(x, z, "araucaria", scale)),
]);
const PHOTO_TREES = Object.freeze([
  tree(45.5, 215, "banyan", 0.85),
  tree(57.5, 215.5, "banyan", 0.8),
  ...TWIN_GROUNDS.trees,
  ...SCIENCE_TREES,
  ...[-70.4, -65.9, -61.4].map((z) => Object.freeze({ ...young(-212.9, z, 1.2), kit: "staked", squash: 0.6 })),
  ...recHallTrees(),
  ...civilTrees().map(pitted),
]);

export const TRUNK_REACH = Object.freeze({ banyan: 0.65, round: 0.35, broadfork: 0.25, broadbend: 0.25, tiered: 0.2 });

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
    ...ZQ_GROUNDS.trees,
    ...ARCH_LANG_GROUNDS.trees,
    ...ADMIN_GROUNDS.trees,
    ...SCI_ALLEY.trees,
    ...ENG_GROUNDS.trees,
    ...SLOPE_TREES.slice(3),
    ...GYM_TREES,
    ...GONG_GROUNDS.trees,
    ...TWIN_GROUNDS.moreTrees,
    ...GUEST_HOUSE.trees,
    ...FIELD_GROUNDS.trees,
    ...LAWN_PARK.trees,
    ...EAST_MORE_TREES,
    ...NORTH_TREES,
    ...WEST_TREES,
    ...SOUTH_TREES.slice(SOUTH_TREE_SWAP),
  ]),
});
