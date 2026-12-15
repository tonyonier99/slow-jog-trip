import { INSTANCES } from "./cityConfig.js";

export const TREE_LOD = Object.freeze({
  cardRange: INSTANCES.nearRange,
});

export const TREE_SHAPE = Object.freeze({
  luma: Object.freeze([0.2126, 0.7152, 0.0722]),
  undersideFade: Object.freeze([-0.9, 0.5]),
  cardRoughness: 0.9,
  barkRoughness: 1,
  cardSeed: 7919,
  trunkSides: 10,
  trunkOverrun: 1.15,
  limbSides: 6,
  limbLength: 1.1,
  limbReach: 0.5,
  limbRise: 0.3,
});

export const LEAF_LIGHT = Object.freeze({
  through: 0.22,
  backlit: 0.9,
  backlitPower: 3,
  throughTint: Object.freeze([0.95, 1.05, 0.55]),
  tintScale: 0.35,
  tintWarm: Object.freeze([1.1, 1.02, 0.72]),
  tintCool: Object.freeze([0.86, 1.0, 0.92]),
  tintShare: 0.35,
});
