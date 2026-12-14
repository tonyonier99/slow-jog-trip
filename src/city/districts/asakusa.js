import { LANDMARKS } from "../landmarkConfig.js";
import { hash, insideRing, openRing, ringArea, ringCenter } from "../planMath.js";
import { pushMachiya } from "./asakusa_machiya.js";
import { pushNakamise } from "./asakusa_nakamise.js";
import { pushHoppy, pushRokkuStreet } from "./asakusa_rokku.js";
import { pushHouse, pushZakkyo } from "./asakusa_shitamachi.js";
import { pushTemple } from "./asakusa_temple.js";

const RULES = Object.freeze({
  sacredUses: Object.freeze(["temple", "shrine", "place_of_worship", "pagoda", "gatehouse", "religious", "church", "roof"]),
  landmarkNames: Object.freeze(LANDMARKS.asakusa.map((landmark) => landmark.name)),
  secularUses: Object.freeze(["hospital", "kindergarten", "school", "toilets"]),
  secularName: /ビル|マンション|ハイツ/,
  sacredName: /(?<![会食])堂|寺|神社|不動|稲荷|地蔵|観音|弁天|弁財天/,
  innerPrecinct: Object.freeze([[-60, -120], [-60, -174], [-71, -252], [-19, -243], [0, -317], [25, -330], [83, -313], [110, -319], [101, -296], [113, -294], [104, -185], [152, -180], [136, -120]]),
  houseUses: Object.freeze(["yes", "house", "detached", "residential"]),
  postUses: Object.freeze(["police"]),
  postMaxArea: 80,
  machiyaMaxArea: 400,
  coreMaxLevels: 4,
  templeMaxArea: 3000,
  houseMaxArea: 60,
  houseMaxLevels: 3,
  houseShare: 0.5,
  keepTagged: 40,
});

const areaOf = (source) => ringArea(openRing(source.ring));
const isLandmark = (source) => RULES.landmarkNames.includes(source.name);
const inPrecinct = (source) => {
  const [x, z] = ringCenter(openRing(source.ring));
  return insideRing(x, z, RULES.innerPrecinct);
};
const isSecular = (source) => RULES.secularUses.includes(source.use) || RULES.secularName.test(source.name ?? "");
const isSacred = (source) => !isSecular(source) && (RULES.sacredUses.includes(source.use) || RULES.sacredName.test(source.name ?? "") || inPrecinct(source));
const isOrdinary = (source) => !isSacred(source) && !isLandmark(source);
const isCoreShop = (source) => isOrdinary(source) && areaOf(source) <= RULES.machiyaMaxArea && (source.levels ?? 0) <= RULES.coreMaxLevels;
const rollOf = ([[x, z]]) => hash(Math.round(x * 10) + Math.round(z * 7) * 3, 401);
const NO_CLUTTER = Object.freeze({ balcony: 0, cage: 0, juliet: 0, shutter: 0, cooler: 0, awning: 0, laundry: 0 });

const temple = Object.freeze({
  id: "temple",
  match: Object.freeze({ all: true }),
  only: (source) => isSacred(source) && !isLandmark(source) && areaOf(source) <= RULES.templeMaxArea,
  levels: Object.freeze([1, 1]),
  keepLevelsUpTo: 0,
  wallTextures: Object.freeze(["white_stucco_02", "beige_wall_001"]),
  tones: Object.freeze([0xc8432f, 0xe9e2d2, 0xbf3c2c, 0xefe8da]),
  windowWide: Object.freeze([0.5, 0.7]),
  windowTall: Object.freeze([0.5, 0.6]),
  pitchedRoof: Object.freeze({ inset: 0.36, rise: 2.6 }),
  roofColor: 0x3a3e43,
  detail: NO_CLUTTER,
  shopFront: false,
  signs: false,
  roofKit: false,
  windows: false,
});

const koban = Object.freeze({
  id: "koban",
  match: Object.freeze({ all: true }),
  only: (source) => RULES.postUses.includes(source.use) && areaOf(source) <= RULES.postMaxArea,
  levels: Object.freeze([1, 1]),
  keepLevelsUpTo: 0,
  wallTextures: Object.freeze(["white_stucco_02"]),
  tones: Object.freeze([0xefe8da, 0xe9e2d2]),
  windowWide: Object.freeze([0.5, 0.62]),
  windowTall: Object.freeze([0.42, 0.5]),
  pitchedRoof: Object.freeze({ inset: 0.42, rise: 1.5 }),
  roofColor: 0x3a3e43,
  detail: NO_CLUTTER,
  shopFront: false,
  signs: false,
  calm: true,
  roofKit: false,
});

const nakamise = Object.freeze({
  id: "nakamise",
  match: Object.freeze({ streets: Object.freeze(["仲見世通り"]), within: 15 }),
  only: (source) => isOrdinary(source) && areaOf(source) <= RULES.machiyaMaxArea,
  levels: Object.freeze([2, 2]),
  keepLevelsUpTo: 0,
  wallTextures: Object.freeze(["white_stucco_02"]),
  tones: Object.freeze([0xc8432f, 0xbf3c2c, 0xcf4a35]),
  windowWide: Object.freeze([0.16, 0.22]),
  windowTall: Object.freeze([0.28, 0.34]),
  pitchedRoof: Object.freeze({ inset: 0.5, rise: 1.5 }),
  roofColor: 0x3d4146,
  detail: NO_CLUTTER,
  shopFront: false,
  signs: false,
  calm: true,
  roofKit: false,
  windows: false,
});

const MACHIYA_LOOK = Object.freeze({
  id: "machiya",
  levels: Object.freeze([2, 2]),
  keepLevelsUpTo: 3,
  wallTextures: Object.freeze(["dark_wooden_planks", "beige_wall_001"]),
  tones: Object.freeze([0xe6dccb, 0xd4c7ad, 0xc2b296]),
  windowWide: Object.freeze([0.5, 0.66]),
  windowTall: Object.freeze([0.42, 0.52]),
  pitchedRoof: Object.freeze({ inset: 0.42, rise: 1.7, gable: true }),
  roofColor: 0x3b3f44,
  detail: NO_CLUTTER,
  shopFront: true,
  signs: false,
  calm: true,
  roofKit: false,
  windows: false,
});

const machiya = Object.freeze({
  ...MACHIYA_LOOK,
  match: Object.freeze({ streets: Object.freeze(["伝法院通り", "伝法院通り東", "奥山おまいりまち", "西参道", "雷門柳小路"]), within: 25 }),
  only: (source) => isOrdinary(source) && areaOf(source) <= RULES.machiyaMaxArea,
});

const machiyaCore = Object.freeze({
  ...MACHIYA_LOOK,
  match: Object.freeze({ streets: Object.freeze(["仲見世通り"]), within: 50 }),
  only: isCoreShop,
});

const hoppy = Object.freeze({
  id: "hoppy",
  match: Object.freeze({ streets: Object.freeze(["ホッピー通り"]), within: 12 }),
  only: (source) => isOrdinary(source) && areaOf(source) <= RULES.machiyaMaxArea,
  levels: Object.freeze([2, 3]),
  keepLevelsUpTo: 3,
  wallTextures: Object.freeze(["dark_wooden_planks", "beige_wall_001", "exterior_wall_cladding"]),
  tones: Object.freeze([0xd8cbb2, 0xc9b89a, 0xe2dccf, 0xb8a48a]),
  windowWide: Object.freeze([0.4, 0.6]),
  windowTall: Object.freeze([0.4, 0.52]),
  pitchedRoof: null,
  shopFront: true,
  signs: false,
  calm: true,
  roofKit: false,
  detail: Object.freeze({ balcony: 0, cage: 0, juliet: 0, shutter: 0, cooler: 0.4, awning: 0, laundry: 0 }),
});

const rokku = Object.freeze({
  id: "rokku",
  match: Object.freeze({ streets: Object.freeze(["浅草六区通り", "六区ブロードウェイ", "六区横丁", "浅草すしや通り", "ホッピー通り"]), within: 30 }),
  only: isOrdinary,
  levels: Object.freeze([3, 6]),
  keepLevelsUpTo: RULES.keepTagged,
  wallTextures: Object.freeze(["concrete_tile_facade", "white_stucco_02", "exterior_wall_cladding"]),
  tones: Object.freeze([0xe2dccf, 0xd9d3c6, 0xcdbfa6, 0xb9c0c2, 0xd6c9b0]),
  windowWide: Object.freeze([0.45, 0.75]),
  windowTall: Object.freeze([0.42, 0.58]),
  pitchedRoof: null,
  shopFront: true,
  detail: Object.freeze({ balcony: 0, cage: 0, juliet: 0, shutter: 0, cooler: 0.35, awning: 0, laundry: 0 }),
});

const avenue = Object.freeze({
  id: "avenue",
  match: Object.freeze({ streets: Object.freeze(["雷門通り", "馬道通り", "国際通り", "江戸通り", "浅草通り", "言問通り", "並木通り"]), within: 22 }),
  only: isOrdinary,
  levels: Object.freeze([6, 10]),
  keepLevelsUpTo: RULES.keepTagged,
  wallTextures: Object.freeze(["concrete_tile_facade", "brushed_concrete", "exterior_wall_cladding", "white_stucco_02"]),
  tones: Object.freeze([0xd9d3c6, 0xe2dccf, 0xbfb8aa, 0xcdbfa6, 0xb9c0c2, 0x9da3a6, 0xc7a58d]),
  windowWide: Object.freeze([0.55, 0.85]),
  windowTall: Object.freeze([0.5, 0.64]),
  pitchedRoof: null,
  detail: Object.freeze({ balcony: 0.15, cage: 0, juliet: 0, shutter: 0, cooler: 0.25, awning: 0.35, laundry: 0.1 }),
});

const house = Object.freeze({
  id: "house",
  match: Object.freeze({ all: true }),
  only: (source) => isOrdinary(source) && RULES.houseUses.includes(source.use) && areaOf(source) < RULES.houseMaxArea && (source.levels ?? 0) <= RULES.houseMaxLevels && rollOf(source.ring) < RULES.houseShare,
  levels: Object.freeze([2, 3]),
  keepLevelsUpTo: RULES.houseMaxLevels,
  wallTextures: Object.freeze(["exterior_wall_cladding", "beige_wall_001"]),
  tones: Object.freeze([0xd8d2c4, 0xc9c3b5, 0xb7bcbf, 0xa9b2b6, 0xd2c3a8, 0x9c958a]),
  windowWide: Object.freeze([0.38, 0.58]),
  windowTall: Object.freeze([0.4, 0.55]),
  pitchedRoof: Object.freeze({ inset: 0.5, rise: 1.3 }),
  roofColor: 0x4a4f55,
  detail: Object.freeze({ balcony: 0.35, cage: 0, juliet: 0, shutter: 0, cooler: 0.45, awning: 0.12, laundry: 0.6 }),
});

const zakkyo = Object.freeze({
  id: "zakkyo",
  match: Object.freeze({ all: true }),
  only: isOrdinary,
  levels: Object.freeze([3, 4]),
  keepLevelsUpTo: RULES.keepTagged,
  wallTextures: Object.freeze(["concrete_tile_facade", "brushed_concrete", "exterior_wall_cladding", "beige_wall_001"]),
  tones: Object.freeze([0xd9d3c6, 0xbfb8aa, 0xcdbfa6, 0x9da3a6, 0xb5a896, 0xe2dccf, 0xa08f7c, 0xb9c0c2, 0xc7a58d]),
  windowWide: Object.freeze([0.42, 0.72]),
  windowTall: Object.freeze([0.42, 0.58]),
  pitchedRoof: null,
  detail: Object.freeze({ balcony: 0.3, cage: 0, juliet: 0, shutter: 0, cooler: 0.45, awning: 0.4, laundry: 0.4 }),
});

const PUSHERS = Object.freeze({
  temple: (buffers, building) => (pushTemple(buffers, building), true),
  nakamise: (buffers, building) => (pushNakamise(buffers, building), true),
  machiya: (buffers, building) => (pushMachiya(buffers, building), true),
  hoppy: (buffers, building) => (pushHoppy(buffers, building), false),
  rokku: (buffers, building) => (pushRokkuStreet(buffers, building), false),
  avenue: (buffers, building) => (pushZakkyo(buffers, building, { signs: true }), false),
  zakkyo: (buffers, building) => (pushZakkyo(buffers, building, { signs: false }), false),
  house: (buffers, building) => (pushHouse(buffers, building), false),
});

function pushExtras(buffers, building) {
  const push = PUSHERS[building.district?.id];
  return push ? push(buffers, building) : false;
}

export default Object.freeze({ districts: Object.freeze([temple, koban, nakamise, machiya, hoppy, rokku, avenue, machiyaCore, house, zakkyo]), pushExtras });
