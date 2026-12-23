import { gridHeight } from "./groundField.js";
import { stairHeightAt } from "./stairPlan.js";
import { padHeightAt } from "./stepPads.js";

let active = null;
let pads = null;
let paved = null;

export function useGround(field, runs, decks = []) {
  active = Object.freeze({ field, runs, decks });
}

export function useStepPads(list) {
  pads = list.length > 0 ? Object.freeze([...list]) : null;
}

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

export const pavedAt = (x, z) => (active !== null || paved === null ? 0 : paved(x, z));

export const footingAt = (x, z) => (active !== null || paved === null ? groundAt(x, z) : Math.max(groundAt(x, z), paved(x, z)));
