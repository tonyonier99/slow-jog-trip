import { QUALITY } from "../quality.js";
import { COS, ORIGIN, SIN, alongOf, slab, spot } from "./minquanFrame.js";
import { MINQUAN_WIDTH, SECTION } from "../venue/minquanConfig.js";
import { SCHOOL_BARE } from "../venue/minquanSchoolConfig.js";
import { NORTH_ROAD_MOVES } from "../venue/meilunStreetside.js";
import { NORTH_BARE } from "../venue/northRoadConfig.js";

const point = (x, z) => Object.freeze([x, z]);

const CORE_HALF = 0.3;
const FADE = 0.3;

const FAR_NODES = [[85.5, -278.5], [54.5, -238.5, 222], [-47.5, -108.4, 53], [-98.8, -42.7], [-141, 15.3]];
const NEAR_NODES = [[99.8, -267.7], [68.2, -227.3, 222], [13.8, -159.1], [-32.7, -96.9, 53], [-127.6, 23.9]];

function shiftTo(side) {
  return ([x, z, along = alongOf([x, z])[0]]) => {
    const [tx, tz] = spot(along, side * SECTION.lane);
    return Object.freeze({ at: point(x, z), by: point(tx - x, tz - z) });
  };
}

const NODE_SHIFTS = Object.freeze([
  ...NORTH_ROAD_MOVES,
  ...FAR_NODES.map(shiftTo(-1)),
  ...NEAR_NODES.map(shiftTo(1)),
]);

const squareAt = ([x, z]) => Object.freeze([point(x - CORE_HALF, z - CORE_HALF), point(x + CORE_HALF, z - CORE_HALF), point(x + CORE_HALF, z + CORE_HALF), point(x - CORE_HALF, z + CORE_HALF)]);

export const MEDIAN_ROAD_MOVES = Object.freeze(NODE_SHIFTS.map(({ at, by }) => Object.freeze({ by, fade: FADE, cores: Object.freeze([squareAt(at)]) })));

const widthRule = (start, next) => Object.freeze({ start: point(...start), next: point(...next), ...MINQUAN_WIDTH });
export const MINQUAN_WIDTHS = Object.freeze([widthRule([-144.5, 38.6], [-127.6, 23.9]), widthRule([140.8, -350], [85.5, -278.5])]);

export const MINQUAN_BARE = Object.freeze([slab(-104, 418, -5, 5), slab(-113, 108, 9, 27), slab(-113, 60, -26, -9), ...SCHOOL_BARE].map((ring) => Object.freeze({ ring })).concat(NORTH_BARE));
const SEEDS = Object.freeze({
  high: [[127, 35], [243, 3], [309, 2], [333, 4], [335, -7], [590, -1], [615, -1], [635, -1], [650, 1], [1521, 6], [1529, 13], [1547, -1], [1751, 1], [1770, 4], [1779, -3], [1816, -1], [1836, -73], [1868, -21], [1871, 21], [2087, -188]],
  low: [[115, 12], [1186, 6], [1216, -1], [1384, -2], [1423, -1], [1465, 2], [1468, -2], [1564, 13], [1569, -84]],
});
const PICKS = Object.freeze({ high: [[243, -1], [335, 2], [1044, 2]], low: [[716, 2]] });
const shiftsOf = (table) => Object.freeze(table[QUALITY.id === "low" ? "low" : "high"].map(([from, add]) => Object.freeze({ from, add })));
export const MEILUN_TREE_SEEDS = shiftsOf(SEEDS);
export const MEILUN_TREE_PICKS = shiftsOf(PICKS);

export const MINQUAN_ASPHALT = Object.freeze({ origin: ORIGIN, heading: Object.freeze([SIN, COS]), along: Object.freeze([-113, 610]), half: 13.2, tone: 0.58, tint: 0xf0f6ff });
export const MINQUAN_ZONE = Object.freeze({ at: ORIGIN, along: Object.freeze([SIN, -COS]), side: Object.freeze([COS, SIN]), reach: Object.freeze([-113, 610]), across: Object.freeze([-11.6, 13.2]), fade: 4, tone: Object.freeze([1, 1, 1]) });
