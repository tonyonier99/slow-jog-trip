import { FOOD_SOLIDS } from "./cornerFoodConfig.js";
import { ROW_SOLIDS } from "./rowFrontConfig.js";
import { ROW_BUSHES } from "./rowStreetConfig.js";
import { CLAW_SOLIDS } from "./clawShopConfig.js";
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

const FOOD_SITE = Object.freeze({ view: 130, westGates: list({ at: at(-289, -139.7), part: "food" }, { at: at(-283, -121), part: "claw" }), solids: Object.freeze([...FOOD_SOLIDS, ...CLAW_SOLIDS]) });

const ROW_SITE = Object.freeze({ view: 110, westGates: list({ at: at(-297, -40), part: "row" }), hedges: ROW_BUSHES, solids: ROW_SOLIDS });

const BANYAN_SHADE = Object.freeze({ core: Object.freeze({ sides: 20, tiers: 6, shrink: 0.7, color: 0x0a1206, leafMeters: 1.3 }), depth: at(0.74, 1.04), underEvery: 3, underShade: 0.5, density: 80, size: at(0.6, 1.2), flat: 0.7, lump: 0.1, tint: 0x42552e, shades: at(0.3, 0.9) });
const BANYAN_SITE = Object.freeze({
  view: 90,
  stops: list(at(-270.6, 22.6)),
  crowns: list({ at: at(-270.6, 22.6), y: at(2.7, 9.6), radius: 5.4, look: BANYAN_SHADE }),
});

export const WEST_SIDE_SITES = Object.freeze([...VINE_WALLS, FOOD_SITE, ROW_SITE, BANYAN_SITE]);
