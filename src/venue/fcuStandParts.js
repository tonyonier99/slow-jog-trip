import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { FCU_STAND } from "./fcuStandConfig.js";
import { spread } from "./standDetailParts.js";
import { paintKey } from "./venueMaterials.js";

// 見 docs/技術規範.md 第 9 節第 198 條「看台」。
export const SIDES = Object.freeze([-1, 1]);
export const lookOf = (name) => {
  const look = FCU_STAND.looks[name];
  return typeof look === "string" ? look : paintKey(look.paint);
};

export const front = (look, [left, right], [low, high], z) => metricGrid(lookOf(look), [[[left, low, z], [right, low, z]], [[left, high, z], [right, high, z]]], [0, 0, -1]);
export const flat = (look, [left, right], y, [near, far]) => metricGrid(lookOf(look), [[[left, y, near], [right, y, near]], [[left, y, far], [right, y, far]]], [0, 1, 0]);
export const flank = (look, x, [near, far], [low, high], facing) => metricGrid(lookOf(look), [[[x, low, near], [x, low, far]], [[x, high, near], [x, high, far]]], [facing, 0, 0]);
export const slab = (look, [left, right], [low, high], [near, far]) => box(lookOf(look), [right - left, high - low, far - near], [(left + right) / 2, low, (near + far) / 2]);

export function straightRail([left, right], level, z, height) {
  const { bar, post, every } = FCU_STAND.rail;
  const posts = Math.max(2, Math.round((right - left) / every) + 1);
  return [
    slab("rail", [left, right], [level + height - bar, level + height], [z - bar / 2, z + bar / 2]),
    slab("rail", [left, right], [level + bar, level + 2 * bar], [z - bar / 2, z + bar / 2]),
    ...spread(posts, left + post / 2, right - post / 2).map((x) => box(lookOf("rail"), [post, height, post], [x, level, z])),
    front("balusters", [left, right], [level, level + height], z),
  ];
}

export function slopingRail(from, to, height, posts, mid = 0.5) {
  const { bar } = FCU_STAND.rail;
  const lifted = (point, lift) => [point[0], point[1] + lift, point[2]];
  return [
    beam(lookOf("rail"), lifted(from, height), lifted(to, height), [bar, bar]),
    beam(lookOf("rail"), lifted(from, height * mid), lifted(to, height * mid), [bar * 0.7, bar * 0.7]),
    ...spread(posts, 0, 1).map((share) => box(lookOf("rail"), [bar, height, bar], from.map((value, axis) => value + (to[axis] - value) * share))),
  ];
}
