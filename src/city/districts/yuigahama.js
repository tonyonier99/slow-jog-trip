import { hash, openRing, ringArea } from "../planMath.js";
import { pushHouse, pushSurfHouse } from "./yuigahama_house.js";
import { pushBeachCafe, pushSeaview, pushSurfShop } from "./yuigahama_seaside.js";
import { pushDegeta, pushKanban, pushStreetShop } from "./yuigahama_shotengai.js";

const RULES = Object.freeze({
  sacredName: /寺|神社|(?<!若)宮|院|殿|門$|地蔵堂|弁天堂|大黒堂|手水舎/,
  sacredUses: Object.freeze(["temple", "shrine", "place_of_worship", "church", "roof"]),
  oldShops: Object.freeze(["寸松堂", "石渡源三郎商店", "三留商店", "のり真安齊商店", "山海堂商店", "白日堂", "加賀谷邸", "旅館 對僊閣"]),
  blockUses: Object.freeze(["apartments", "hotel", "public", "public_building", "police", "fire_station", "supermarket", "mall"]),
  shopMaxArea: 420,
  degetaShare: 0.22,
  seaBlockArea: 300,
  bigArea: 420,
  hirayaArea: 32,
  hirayaShare: 0.2,
  surfShare: 0.12,
  cafeShare: 0.5,
});

const SHOTENGAI = Object.freeze(["鎌倉葉山線", "藤沢鎌倉線"]);
const areaOf = (source) => ringArea(openRing(source.ring));
const rollOf = ([[x, z]], salt) => hash(Math.round(x * 10) + Math.round(z * 7) * 3, salt);
const isOrdinary = (source) => !RULES.sacredUses.includes(source.use) && !RULES.sacredName.test(source.name ?? "");
const isBlock = (source) => RULES.blockUses.includes(source.use) || (source.levels ?? 0) >= 3;
const isOldShop = (source) => RULES.oldShops.includes(source.name) || rollOf(source.ring, 601) < RULES.degetaShare;
const isShopLot = (source) => isOrdinary(source) && (RULES.oldShops.includes(source.name) || (!isBlock(source) && areaOf(source) <= RULES.shopMaxArea));
const isSeaBlock = (source) => isOrdinary(source) && (isBlock(source) || areaOf(source) >= RULES.seaBlockArea);
const isHiraya = (source) => source.levels === 1 || areaOf(source) <= RULES.hirayaArea || rollOf(source.ring, 602) < RULES.hirayaShare;
const isHouse = (source) => isOrdinary(source) && !isBlock(source) && areaOf(source) < RULES.bigArea;

const SHOP_TONES = Object.freeze([0xf3eee4, 0xefe3c6, 0xd3eadf, 0xd9e8f0, 0xf4e7cf, 0xf2ddd2]);
const HOUSE_TONES = Object.freeze([0xf4f1ea, 0xece4d2, 0xf1e6c8, 0xd9dcdc, 0xcdd8de, 0xe6dccb, 0xdfe3e0, 0xc9d3d9]);
const SURF_TONES = Object.freeze([0xf6f4ee, 0xd6e6ec, 0xbcd5e0, 0xf1ead8, 0xc8dcd2]);
const QUIET = Object.freeze({ balcony: 0, cage: 0, juliet: 0, shutter: 0, cooler: 0.2, awning: 0, laundry: 0, tank: false });
const HOME = Object.freeze({ balcony: 0, cage: 0, juliet: 0, shutter: 0, cooler: 0.15, awning: 0, laundry: 0.25, tank: false });
const TILE_ROOF = 0x3f4349;
const SLATE_ROOF = 0x4a4e54;
const STEEL_ROOF = 0x66727a;
const STEEL_TILES = Object.freeze({ roofTexture: "corrugated_iron", roofTint: 0x66727a });
const SLATE_TILES = Object.freeze({ roofTexture: "grey_roof_tiles", roofTint: 0x9a9ea6 });
const SHOT_WITHIN = 46;
const WAKAMIYA_WITHIN = 45;
const WALLS = Object.freeze({
  house: Object.freeze([["white_stucco_02", 0.35], ["white_planks_clean", 0.65], ["beige_wall_001", 0.9], ["exterior_wall_cladding", 1]]),
  surf: Object.freeze([["white_planks_clean", 0.75], ["white_stucco_02", 0.88], ["dark_wooden_planks", 1]]),
});
const weighted = (table, salt) => (building, index) => table.find(([, limit]) => hash(index, salt) < limit)[0];
const near = (streets, within) => Object.freeze({ streets: Object.freeze(streets), within });

const degeta = Object.freeze({
  id: "degeta", match: near(SHOTENGAI, SHOT_WITHIN), only: (source) => isShopLot(source) && isOldShop(source),
  levels: Object.freeze([2, 2]), keepLevelsUpTo: 2, shopFront: true, signs: false, roofKit: false, windows: false,
  wallTextures: Object.freeze(["dark_wooden_planks", "beige_wall_001"]), tones: Object.freeze([0xd9c9ae, 0xc8b89c, 0xe6dccb]),
  windowWide: Object.freeze([0.5, 0.66]), windowTall: Object.freeze([0.42, 0.52]),
  pitchedRoof: Object.freeze({ gable: true, inset: 0.5, rise: 2.3 }), roofColor: TILE_ROOF, detail: QUIET,
});

const kanban = Object.freeze({
  id: "kanban", match: near(SHOTENGAI, SHOT_WITHIN), only: isShopLot,
  levels: Object.freeze([2, 2]), keepLevelsUpTo: 3, shopFront: true, signs: false, roofKit: false,
  wallTextures: Object.freeze(["white_stucco_02", "beige_wall_001"]), tones: SHOP_TONES,
  windowWide: Object.freeze([0.4, 0.62]), windowTall: Object.freeze([0.4, 0.52]),
  pitchedRoof: Object.freeze({ gable: true, inset: 0.5, rise: 1.8 }), roofColor: TILE_ROOF, detail: QUIET,
});

const wakamiya = Object.freeze({
  id: "wakamiya", match: near(["若宮大路"], WAKAMIYA_WITHIN), only: isOrdinary,
  levels: Object.freeze([2, 4]), keepLevelsUpTo: 4, shopFront: true, roofKit: false,
  wallTextures: Object.freeze(["white_stucco_02", "beige_wall_001"]), tones: SHOP_TONES,
  windowWide: Object.freeze([0.45, 0.7]), windowTall: Object.freeze([0.45, 0.58]),
  pitchedRoof: null, detail: Object.freeze({ ...QUIET, balcony: 0.3, cooler: 0.35 }),
});

const seaview = Object.freeze({
  id: "seaview", match: near(["国道134号"], 40), only: isSeaBlock,
  levels: Object.freeze([3, 5]), keepLevelsUpTo: 5,
  wallTextures: Object.freeze(["white_stucco_02"]), tones: Object.freeze([0xf4f1ea, 0xe9e4d8, 0xdfe6e6, 0xe6dccb]),
  windowWide: Object.freeze([0.6, 0.85]), windowTall: Object.freeze([0.55, 0.68]),
  pitchedRoof: null, detail: Object.freeze({ ...QUIET, cooler: 0.3, laundry: 0.15 }),
});

const beachCafe = Object.freeze({
  id: "beachCafe", match: near(["国道134号"], 40), only: (source) => isOrdinary(source) && rollOf(source.ring, 603) < RULES.cafeShare,
  levels: Object.freeze([1, 2]), keepLevelsUpTo: 2, shopFront: true, roofKit: false,
  wallTextures: Object.freeze(["white_planks_clean", "white_stucco_02", "dark_wooden_planks"]), wallFor: weighted(WALLS.surf, 605), tones: SURF_TONES,
  windowWide: Object.freeze([0.6, 0.85]), windowTall: Object.freeze([0.55, 0.68]),
  pitchedRoof: null, detail: QUIET,
});

const surfShop = Object.freeze({
  id: "surfShop", match: near(["国道134号"], 40), only: isOrdinary,
  levels: Object.freeze([1, 2]), keepLevelsUpTo: 2, shopFront: true, roofKit: false,
  wallTextures: Object.freeze(["white_planks_clean", "white_stucco_02", "dark_wooden_planks"]), wallFor: weighted(WALLS.surf, 606), tones: SURF_TONES,
  windowWide: Object.freeze([0.5, 0.7]), windowTall: Object.freeze([0.5, 0.62]),
  pitchedRoof: Object.freeze({ gable: true, inset: 0.5, rise: 1.4 }), roofColor: STEEL_ROOF, ...STEEL_TILES, detail: QUIET,
});

const block = Object.freeze({
  id: "mansion", match: Object.freeze({ all: true }), only: (source) => isOrdinary(source) && !isHouse(source),
  levels: Object.freeze([3, 4]), keepLevelsUpTo: 5, shopFront: false,
  wallTextures: Object.freeze(["white_stucco_02", "beige_wall_001"]), tones: HOUSE_TONES,
  windowWide: Object.freeze([0.5, 0.75]), windowTall: Object.freeze([0.5, 0.62]),
  pitchedRoof: null, detail: Object.freeze({ ...HOME, balcony: 0.6, cooler: 0.4 }),
});

const surfHouse = Object.freeze({
  id: "surfHouse", match: Object.freeze({ all: true }), only: (source) => isHouse(source) && rollOf(source.ring, 604) < RULES.surfShare,
  levels: Object.freeze([1, 2]), keepLevelsUpTo: 2, shopFront: false, roofKit: false,
  wallTextures: Object.freeze(["white_planks_clean", "white_stucco_02", "dark_wooden_planks"]), wallFor: weighted(WALLS.surf, 607), tones: SURF_TONES,
  windowWide: Object.freeze([0.4, 0.6]), windowTall: Object.freeze([0.45, 0.6]),
  pitchedRoof: Object.freeze({ gable: true, inset: 0.5, rise: 1.5 }), roofColor: STEEL_ROOF, ...STEEL_TILES, detail: HOME,
});

const hiraya = Object.freeze({
  id: "hiraya", match: Object.freeze({ all: true }), only: (source) => isHouse(source) && isHiraya(source),
  levels: Object.freeze([1, 1]), keepLevelsUpTo: 1, shopFront: false, roofKit: false,
  wallTextures: Object.freeze(["white_stucco_02", "white_planks_clean", "beige_wall_001", "exterior_wall_cladding"]), wallFor: weighted(WALLS.house, 608), tones: HOUSE_TONES,
  windowWide: Object.freeze([0.4, 0.6]), windowTall: Object.freeze([0.45, 0.6]),
  pitchedRoof: Object.freeze({ gable: true, inset: 0.5, rise: 1.7 }), roofColor: TILE_ROOF, detail: HOME,
});

const house = Object.freeze({
  id: "house", match: Object.freeze({ all: true }), only: isHouse,
  levels: Object.freeze([2, 2]), keepLevelsUpTo: 2, shopFront: false, roofKit: false,
  wallTextures: Object.freeze(["white_stucco_02", "white_planks_clean", "beige_wall_001", "exterior_wall_cladding"]), wallFor: weighted(WALLS.house, 609), tones: HOUSE_TONES,
  windowWide: Object.freeze([0.38, 0.58]), windowTall: Object.freeze([0.45, 0.6]),
  pitchedRoof: Object.freeze({ gable: true, inset: 0.5, rise: 1.9 }), roofColor: SLATE_ROOF, ...SLATE_TILES, detail: HOME,
});

const PUSHERS = new Map([
  [degeta, (buffers, building) => pushDegeta(buffers, building)],
  [kanban, (buffers, building) => pushKanban(buffers, building)],
  [beachCafe, (buffers, building) => pushBeachCafe(buffers, building)],
  [surfShop, (buffers, building) => pushSurfShop(buffers, building)],
  [surfHouse, (buffers, building) => pushSurfHouse(buffers, building)],
  [hiraya, (buffers, building) => pushHouse(buffers, building, { hiraya: true })],
  [house, (buffers, building) => pushHouse(buffers, building, { hiraya: false })],
]);
const DECORATORS = new Map([
  [wakamiya, pushStreetShop],
  [seaview, pushSeaview],
]);

function pushExtras(buffers, building) {
  const own = PUSHERS.get(building.district);
  if (own) {
    own(buffers, building);
    return true;
  }
  DECORATORS.get(building.district)?.(buffers, building);
  return false;
}

export default Object.freeze({
  districts: Object.freeze([degeta, kanban, wakamiya, seaview, beachCafe, surfShop, block, surfHouse, hiraya, house]),
  pushExtras,
});
