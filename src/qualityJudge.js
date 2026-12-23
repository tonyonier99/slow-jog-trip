import { LEARNING } from "./config.js";

// 規則見 docs/技術規範.md 第 13 節第 9 條。沒有瀏覽器依賴，檢查可以直接算。
const ORDER = Object.freeze(["eco", "low", "high", "max"]);
const MS_PER_SECOND = 1000;

const below = (tier, steps) => ORDER[Math.max(0, ORDER.indexOf(tier) - steps)];

function slowSteps({ fps, costMs }) {
  const locked = costMs < (LEARNING.idleShare * MS_PER_SECOND) / fps;
  if (locked || fps >= LEARNING.slowFps) return 0;
  return fps < LEARNING.verySlowFps ? 2 : 1;
}

function roomFor(tier, { fps, workMs, costMs }) {
  const limits = LEARNING.raise[tier];
  return Boolean(limits) && fps >= limits.fps && workMs <= limits.workMs && costMs <= limits.costMs;
}

export function judgeTier({ tier, touch, seen, learned, nowMs }) {
  const drop = tier === "eco" ? 0 : slowSteps(seen);
  if (drop > 0) return Object.freeze({ tier: below(tier, drop), avoid: tier, until: nowMs + LEARNING.avoidMs });
  const higher = ORDER[ORDER.indexOf(tier) + 1];
  const avoided = learned.avoid !== null && nowMs < learned.until && ORDER.indexOf(higher) >= ORDER.indexOf(learned.avoid);
  const allowed = higher && !avoided && !(higher === "max" && touch);
  return Object.freeze({ ...learned, tier: allowed && roomFor(tier, seen) ? higher : tier });
}

export const strained = (tier, nowMs) => Object.freeze({ tier: below(tier, 1), avoid: tier, until: nowMs + LEARNING.avoidMs });
