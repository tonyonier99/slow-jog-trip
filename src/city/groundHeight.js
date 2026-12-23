// 規則見 docs/技術規範.md 第 9 節第 72 條：地面高度的單一來源。沒有設定高程的地點，高度恆為 0（第 80 條：只有設了局部台階的地點，台階與平台範圍內例外）。
import { gridHeight } from "./groundField.js";
import { stairHeightAt } from "./stairPlan.js";
import { padHeightAt } from "./stepPads.js";

let active = null;
let pads = null;
let paved = null;

// decks：見 docs/技術規範.md 第 9 節第 174 條「第四輪」。
export function useGround(field, runs, decks = []) {
  active = Object.freeze({ field, runs, decks });
}

export function useStepPads(list) {
  pads = list.length > 0 ? Object.freeze([...list]) : null;
}

// 見 docs/技術規範.md 第 9 節第 220 條「腳踩在鋪面上」：heightOf(x, z) 是路面、人行道比地面高多少。
export function useFooting(heightOf) {
  paved = heightOf;
}

export const groundActive = () => active !== null;

export const groundField = () => active?.field ?? null;

export function groundAt(x, z) {
  if (active === null) return pads === null ? 0 : padHeightAt(pads, x, z) ?? 0;
  const ground = stairHeightAt(active.runs, x, z) ?? gridHeight(active.field, x, z);
  return active.decks.reduce((height, deckAt) => Math.max(height, deckAt(x, z) ?? height), ground);
}

export const surfaceAt = (x, z) => (active === null ? 0 : gridHeight(active.field, x, z));

// 鋪面比地面高多少；有高程的地點鋪面已經貼著地形，是 0。
export const pavedAt = (x, z) => (active !== null || paved === null ? 0 : paved(x, z));

// 人站的高度：有高程的地點鋪面已經貼著地形，照地面高度；平地加上路面與人行道的高度。
export const footingAt = (x, z) => (active !== null || paved === null ? groundAt(x, z) : Math.max(groundAt(x, z), paved(x, z)));
