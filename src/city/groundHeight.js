// 規則見 docs/技術規範.md 第 9 節第 72 條：地面高度的單一來源。沒有設定高程的地點，高度恆為 0（第 80 條：只有設了局部台階的地點，台階與平台範圍內例外）。
import { gridHeight } from "./groundField.js";
import { stairHeightAt } from "./stairPlan.js";
import { padHeightAt } from "./stepPads.js";

let active = null;
let pads = null;

// decks：見 docs/技術規範.md 第 9 節第 174 條「第四輪」。
export function useGround(field, runs, decks = []) {
  active = Object.freeze({ field, runs, decks });
}

export function useStepPads(list) {
  pads = list.length > 0 ? Object.freeze([...list]) : null;
}

export const groundActive = () => active !== null;

export const groundField = () => active?.field ?? null;

export function groundAt(x, z) {
  if (active === null) return pads === null ? 0 : padHeightAt(pads, x, z) ?? 0;
  const ground = stairHeightAt(active.runs, x, z) ?? gridHeight(active.field, x, z);
  return active.decks.reduce((height, deckAt) => Math.max(height, deckAt(x, z) ?? height), ground);
}

export const surfaceAt = (x, z) => (active === null ? 0 : gridHeight(active.field, x, z));
