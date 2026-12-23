// 文華路東側各段的零件組。見 docs/技術規範.md 第 9 節第 205 條「西側零件」。
import { FOOD_SOLIDS } from "./cornerFoodConfig.js";
import { CORNER_SOLIDS } from "./cornerShopConfig.js";
import { CORNER_STREET_SOLIDS } from "./cornerStreetConfig.js";
import { WEST_SHOP_SOLIDS } from "./westShopConfig.js";
import { WEST_STONE_SOLIDS, WEST_PYLON } from "./westStoneConfig.js";
import { SOUTH_BED, SOUTH_BED_PLANTS, VINE_WALLS, WEST_STREET_SOLIDS, WHITE_FRAME } from "./westStreetConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const WEST_MAIN_SITE = Object.freeze({
  westGates: list({ at: at(-277, 233), part: "gate" }, { at: at(-289, 243), part: "shop" }, { at: at(-289, 221), part: "corner" }, { at: SOUTH_BED.pedestal.at, part: "southBed" }, { at: WHITE_FRAME.at, part: "frame" }),
  hedges: Object.freeze([...SOUTH_BED_PLANTS, ...WEST_PYLON.shrubs.lines.map((line) => Object.freeze({ line, box: WEST_PYLON.shrubs.box, tint: WEST_PYLON.shrubs.tint, cards: WEST_PYLON.shrubs.cards, scale: 1, lift: 0 }))]),
  solids: Object.freeze([...WEST_STONE_SOLIDS, ...WEST_SHOP_SOLIDS, ...CORNER_SOLIDS, ...CORNER_STREET_SOLIDS, ...WEST_STREET_SOLIDS]),
});

const FOOD_SITE = Object.freeze({ view: 130, westGates: list({ at: at(-289, -139.7), part: "food" }), solids: FOOD_SOLIDS });

export const WEST_SIDE_SITES = Object.freeze([...VINE_WALLS, FOOD_SITE]);
