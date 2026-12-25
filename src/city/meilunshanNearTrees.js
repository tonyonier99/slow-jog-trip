import { SLOPE_BANYAN } from "./meilunshanExtras.js";

const tree = (x, z, kit, scale, yaw) => Object.freeze({ at: Object.freeze([x, z]), kit, scale, yaw });

const HAND_TREE = Object.freeze({ ...tree(82.4, 53.0, "canopy", 1.25, 0.9), dim: 0.75 });

const LANE_TREES = Object.freeze([
  Object.freeze({ ...tree(-22.8, 26.3, "spread", 1.45, 2.1), dim: 0.7 }),
  Object.freeze({ ...tree(-25.0, 36.7, "spread", 1.5, 4.4), dim: 0.7 }),
  tree(-6.8, 9.2, "tall", 1.25, 0.6),
  tree(-5.0, 12.4, "tall", 1.1, 3.4),
]);

const RIVER_TREE = tree(-72.8, 159.9, "spread", 1.4, 1.3);

const BANK_TREES = Object.freeze([tree(...SLOPE_BANYAN, "banyan", 1.1, 0.8), tree(-66.9, 139.5, "round", 0.6, 2.2)]);
export const BANK_TREE_SKIP = Object.freeze([Object.freeze({ ring: Object.freeze([[-65.6, 147], [-62, 147], [-62, 149.2], [-65.6, 149.2]].map(Object.freeze)) })]);
const BOARD_CLEARING = Object.freeze({ at: Object.freeze([-13.4, 53.2]), radius: 2.4 });
const BANK_CLEARING = Object.freeze({ at: Object.freeze([-64.3, 144.2]), radius: 3 });

export const FAR_TREES = Object.freeze([
  tree(150, 73, "canopy", 0.95, 0.3),
  tree(147.5, 80, "spread", 1.5, 1.9),
  tree(140.5, 98.5, "round", 0.9, 4.2),
  tree(126, 101, "round", 0.85, 2.7),
  tree(131.5, 107.5, "canopy", 0.8, 5.5),
  tree(137.5, 114.5, "round", 0.8, 0.9),
  tree(145, 123.5, "canopy", 0.8, 3.6),
  tree(152.5, 130, "round", 0.85, 1.4),
  tree(159, 138, "canopy", 0.8, 4.8),
]);

export const NEAR_TREES = Object.freeze([HAND_TREE, ...LANE_TREES, RIVER_TREE, ...BANK_TREES]);
export const BEND_TREE_SKIP = Object.freeze({ at: Object.freeze([-14.6, 56.4]), radius: 1 });
const BEND_VIEW = Object.freeze({ at: Object.freeze([-12.6, 57.4]), radius: 3.8 });
export const NEAR_CLEARINGS = Object.freeze([...LANE_TREES.map(({ at }) => Object.freeze({ at, radius: 3 })), BEND_VIEW, BANK_CLEARING, BOARD_CLEARING]);
