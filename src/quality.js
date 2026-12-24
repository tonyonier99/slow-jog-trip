import { chosenHere } from "./qualityTiers.js";

export * from "./qualityTiers.js";

const CHOSEN = chosenHere();

export const QUALITY = CHOSEN.tier;
export const CRASHED_TIER = CHOSEN.crashed ?? null;
export const QUALITY_SOURCE = CHOSEN.source;
export const TOUCH_FIRST = CHOSEN.coarse;

export const smallerPath = (path, kind, tier = QUALITY) => path.replace(/[^/]*$/, (name) => `${tier.smaller[kind]}${name}`);
