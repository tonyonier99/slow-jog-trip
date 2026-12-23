import { QUALITY } from "../quality.js";
import { TREE_GROUND } from "./qijiaochuanBanks.js";

// 規則見 docs/技術規範.md 第 9 節第 229 條「支架與拉索」。
export const STAKE_KINDS = Object.freeze({
  plain: TREE_GROUND.stake,
  guyed: Object.freeze({ count: 4, foot: 0.95, grip: 0.12, height: 2.05, radius: 0.045, sides: 7, tie: 0.2, color: 0x3a332d, roughness: 0.9 }),
});

export const GUY_WIRES = Object.freeze({
  kinds: Object.freeze(QUALITY.id === "low" ? [] : ["guyed"]),
  count: 4,
  turn: 0.6,
  foot: 2.7,
  height: 3.3,
  radius: 0.004,
  sides: 3,
  range: 22,
  color: 0x8f9290,
  roughness: 0.6,
});

export const stakeKind = (look) => (look?.stake === true ? "plain" : look?.stake);
