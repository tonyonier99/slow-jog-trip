import { INSTANCES } from "./cityConfig.js";
import { QUALITY } from "../quality.js";

export const TREE_LOD = Object.freeze({
  cardRange: INSTANCES.nearRange,
  litterRange: INSTANCES.clutterRange,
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

const CARD_TIERS = Object.freeze({
  high: Object.freeze({ scale: 0.62, density: 1.6, lift: Object.freeze([0.7, 1.14]) }),
  low: Object.freeze({ scale: 1, density: 1, lift: null }),
});

export const TREE_CARDS = CARD_TIERS[QUALITY.id] ?? CARD_TIERS.low;

export const TREE_BARK = Object.freeze({
  map: "assets/textures/1k/bark_014_diff.jpg",
  normal: "assets/textures/1k/bark_014_nor.jpg",
  normalScale: 1.4,
});

export const TREE_LITTER = Object.freeze({
  enabled: QUALITY.id === "high",
  texture: "assets/textures/1k/scattered_leaves_009_diff.jpg",
  reach: 1.7,
  tile: 1.2,
  lift: 0.012,
  segments: 20,
  soft: 0.45,
  tint: 0x7a6a55,
  saturation: 0.35,
  meanLuma: 0.1813,
  leaf: Object.freeze([0.1, 0.22]),
  roughness: 0.95,
});
