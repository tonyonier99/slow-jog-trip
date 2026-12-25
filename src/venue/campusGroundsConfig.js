import { NORTH_LETTERS } from "./northSideConfig.js";
import { zhongqinCrownSite, zhongqinGroundSite } from "./zhongqinGrounds.js";
import { scienceHedges } from "./scienceEntry.js";
import { RENYAN_DAIS, RENYAN_PLAZA_DRESS } from "./campusPlazaConfig.js";
import { liftHeight, RAMP_RAIL_BARS } from "../city/campusMassConfig.js";
import { XUESI_EDGING } from "./campusEdgingConfig.js";
import { RENYAN_FRONT } from "./renyanFrontConfig.js";
import { eecsGroundSite } from "./eecsGrounds.js";
import { archLangSite } from "./archLangGrounds.js";
import { engGroundSites } from "./engGrounds.js";
import { adminGroundSite } from "./adminGrounds.js";
import { QIU_SIGN, SCI_SIGN, sciAlleySite } from "./sciAlley.js";
import { twinGroundSite } from "./twinGrounds.js";
import { CIVIL_HALL } from "./civilHallConfig.js";
import { GUEST_HOUSE } from "../city/guestHouseConfig.js";
import { INNO } from "../city/innoHallConfig.js";
import { civilBedSite, civilGroundSite } from "./civilHall.js";
import { xuesiStairsSite } from "./xuesiStairs.js";
import { gardenSites } from "./lakeGardenConfig.js";
import { libraryGroundSite } from "./libraryGroundsConfig.js";
import { lawnParkSites } from "./lawnPark.js";
import { MOS_SIDE_LOOK, MOS_SIDE_SHADELESS } from "./mosSideLooks.js";
const XUESI_NAME_LIFT = 17.7;
const NAME_INK = 0x1c1e20;
const NAME_METAL = 0.05;
const NAME_STROKE = 0.05;
const BIZ_NAME_LIFT = 3.7;


const at = (x, z) => Object.freeze([x, z]);
const look = (tint, roughness, weather, extra = {}) => Object.freeze({ tint, roughness, metalness: 0, weather, ...extra });
const NORTH = Math.PI;
const SOUTH = 0;
const EAST = Math.PI / 2;
const WEST = -Math.PI / 2;
const NONE_LIST = Object.freeze([]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const GROUND_LOOK = Object.freeze({
  granite: look(0xb3afa7, 0.7, "masonry", { texture: "granite_tile_04", meters: 1.6, gain: 1.35 }),
  paving: look(0x9a9c9b, 0.85, null, { texture: "granite_tile_04", meters: 2, gain: 1.2, flat: true }),
  terrazzo: look(0x94704f, 0.6, "masonry", { texture: "concrete_wall_008", meters: 2.4, gain: 1.05 }),
  steel: look(0xd4d7d9, 0.28, "metal", { metalness: 0.85 }),
  railSteel: look(0xd4d7d9, 0.28, "metal", { metalness: 0.85, near: Object.freeze([0.45, 1.1]) }),
  grate: look(0x2c2d2e, 0.9, null, { metalness: 0.15 }),
  darkStone: look(0x3a3634, 0.3, null, { texture: "granite_tile_04", meters: 4, gain: 0.55 }),
  redTile: look(0x9a5a48, 0.75, "masonry", { texture: "brick_4", meters: 1.2, gain: 1.1 }),
  blocks: look(0x8fa5a2, 0.3, null, { metalness: 0.1 }),
  boardFace: look(0xd8d6ce, 0.6, null),
  noticeBack: look(0x4b6a52, 0.95, null),
  pondWater: look(0x2a3320, 0.82, null, { metalness: 0 }),
  timber: look(0x4a3b30, 0.7, null, { texture: "dark_wooden_planks", meters: 1.5, gain: 0.9 }),
  redTimber: look(0x8a4632, 0.7, null, { texture: "dark_wooden_planks", meters: 1.2, gain: 1.15 }),
  xuesiSeat: look(0x7a4a38, 0.75, null, { texture: "dark_wooden_planks", meters: 1.2, gain: 1.2 }),
  xuesiStep: look(0xa9adb0, 0.85, null, { texture: "granite_tile_04", meters: 1.2, gain: 1.25 }),
  roofTile: look(0x5b5c5a, 0.8, null, { texture: "grey_roof_tiles", meters: 1.6, gain: 0.95 }),
  slab: look(0x7a5045, 0.82, null, { texture: "granite_tile_04", meters: 1.4, gain: 1.15, flat: true }),
  pebble: look(0xcbc9c1, 0.9, null, { texture: "pebble_embedded_concrete", meters: 1.1, gain: 1.25, flat: true }),
  lotus: look(0x2c4a26, 0.9, null),
  reed: look(0x4f6a2e, 0.85, null),
  shoreRock: look(0x9a958a, 0.85, "masonry", { texture: "japanese_stone_wall", meters: 1.3, gain: 1.1 }),
  shoreRockDark: look(0x6e695f, 0.9, "masonry", { texture: "japanese_stone_wall", meters: 1.1, gain: 1.0 }),
  sandRock: look(0xc2b493, 0.85, "masonry", { texture: "japanese_stone_wall", meters: 1.3, gain: 1.15 }),
  trodden: look(0xa29274, 0.95, null, { texture: "sand_01", meters: 2.2, gain: 0.85 }),
  worn: look(0xc9c48e, 0.95, null, { texture: "grass_006", meters: 2.5, gain: 1.0 }),
  wornSoft: look(0x9ea06a, 0.95, null, { texture: "grass_006", meters: 2.5, gain: 0.95 }),
  troddenSoft: look(0x8c7c60, 0.95, null, { texture: "sand_01", meters: 2.2, gain: 0.8 }),
  parkSlab: look(0xf4f2ec, 0.85, null, { texture: "granite_tile_04", meters: 1.7, gain: 1.9 }),
  dryLawn: look(0xada778, 0.95, null, { texture: "grass_006", meters: 2.4, gain: 1.0 }),
  mosaicLight: look(0xc4c3be, 0.8, null, { texture: "granite_tile_04", meters: 0.9, gain: 1.3 }),
  mosaicDark: look(0x6b6a67, 0.8, null, { texture: "granite_tile_04", meters: 0.9, gain: 1.0, flat: true }),
  darkPost: look(0x262729, 0.45, "metal", { metalness: 0.4 }),
  renyanRail: look(0x8d7258, 0.5, "metal", { metalness: 0.35, near: Object.freeze([0.45, 1.1]) }),
  yardRed: look(0xd0385a, 0.8, null),
  renyanStep: look(0x8a94a2, 0.8, "masonry", { texture: "granite_tile_04", meters: 1.2, gain: 1.3 }),
  mosGlass: look(0x86a6c8, 0.06, null, { metalness: 0.75 }),
  mosRed: look(0xb3332c, 0.8, null),
  mosGreen: look(0x3f9a7c, 0.8, null),
  mosLine: look(0xefefea, 0.8, null),
  mosOrange: look(0xe0662a, 0.8, null),
  mosSign: look(0x2f7a4e, 0.8, null),
  mosAsphalt: look(0x8a8a88, 0.9, null, { texture: "asphalt_02", meters: 6, gain: 1.0, flat: true }),
  ...MOS_SIDE_LOOK,
});

export const LAKE_DRESS = Object.freeze({
  corridor: Object.freeze({ post: 0.2, height: 3.3, every: 2.9, beam: 0.24, roof: Object.freeze({ out: 0.45, thick: 0.22 }) }),
  deck: Object.freeze({ height: 0.14, material: "granite" }),
  pergola: Object.freeze({ post: 0.16, height: 2.6, every: 3, beam: 0.16, slat: Object.freeze([0.06, 0.14]), slatEvery: 0.4, deck: Object.freeze({ height: 0.15, out: 0.5 }), look: "redTimber", deckLook: "timber" }),
  stones: Object.freeze({ every: 3.2, keep: 0.36, inset: Object.freeze([0.8, 3.2]), size: Object.freeze([0.45, 0.95]), squash: 0.5, rough: 0.18, above: 0.3, segments: Object.freeze([9, 6]), detail: 2, stretch: Object.freeze([0.8, 1.35]), materials: Object.freeze(["shoreRock", "shoreRockDark"]), tilt: 0, run: 1, gaps: 0 }),
  slabStones: Object.freeze({ every: 3.2, keep: 0.36, inset: Object.freeze([0.5, 2.2]), size: Object.freeze([0.55, 1.05]), squash: 0.4, rough: 0.3, smooth: true, above: 0.12, detail: 2, stretch: Object.freeze([0.8, 1.6]), materials: Object.freeze(["shoreRock", "shoreRock", "sandRock"]), tilt: 0.15, run: 1, gaps: 0, salt: 0 }),
  edgeStones: Object.freeze({ every: 0.55, keep: 0.85, inset: Object.freeze([0.1, 0.55]), size: Object.freeze([0.28, 0.6]), squash: 0.5, rough: 0.3, smooth: true, stretch: Object.freeze([0.75, 1.5]), detail: 1, above: 0.3, tilt: 0.5, materials: Object.freeze(["shoreRock", "shoreRockDark"]), run: 4, gaps: 0.78, salt: 70000 }),
  softStones: Object.freeze({ every: 1.4, keep: 0.55, inset: Object.freeze([0.05, 0.45]), size: Object.freeze([0.35, 0.8]), squash: 0.42, rough: 0.16, stretch: Object.freeze([0.8, 1.5]), detail: 1, above: 0.55, tilt: 0.2, materials: Object.freeze(["sandRock", "shoreRock"]), run: 3, gaps: 0.5, salt: 95000 }),
  shoreTufts: Object.freeze({ every: 1.3, keep: 0.55, out: Object.freeze([0.25, 0.7]), height: Object.freeze([0.8, 1.4]), radius: Object.freeze([0.025, 0.045]), blades: 8, lean: 0.35, spread: 0.22, run: 3, gaps: 0.45, sides: 3, material: "reed", salt: 91000 }),
  lawnRocks: Object.freeze({ squash: 0.5, rough: 0.28, above: 0.55, segments: Object.freeze([11, 7]), material: "granite", salt: 81000 }),
  lotus: Object.freeze({ clusters: Object.freeze([Object.freeze([-170, -60]), Object.freeze([-155, -56]), Object.freeze([-178, -72]), Object.freeze([-143, -55.5]), Object.freeze([-192, -76]), Object.freeze([36.5, 241.5]), Object.freeze([44, 244.5]), Object.freeze([38, 249])]), count: 9, radius: Object.freeze([0.2, 0.38]), spread: 1.6, lift: 0.012 }),
});

const LAKE_TUFT_SKIPS = Object.freeze([Object.freeze([-192, -71, -130, -52]), Object.freeze([-212, -68, -204, -51])]);

export const SLAB_GRID =Object.freeze({ cell: 3.6, band: 0.8, raise: 0.004, look: "slab", joint: "pebble" });

export const BOX_JUNCTION = Object.freeze({ material: "yellow", line: 0.15, thick: 0.01, y: 0.09, step: 2.2 });

export const PAVILION = Object.freeze({
  size: Object.freeze([8, 6]),
  deck: Object.freeze({ height: 0.45, out: 0.3 }),
  column: Object.freeze({ radius: 0.15, height: 2.9, across: 3, inset: 0.45, sides: 10 }),
  beam: 0.3,
  seat: Object.freeze({ height: 0.45, depth: 0.4 }),
  roof: Object.freeze({ eave: 1.1, fascia: 0.25, rise: 2.6, ridgeShare: 0.42, ridgeDepth: 0.2, ridgeCap: 0.3, gable: Object.freeze({ share: 0.42, material: "roofTile" }), tiles: Object.freeze({ gap: 0.3, width: 0.12, height: 0.08, lift: 0.05 }) }),
});

export const POND = Object.freeze({ water: 0.05, rim: Object.freeze([0.45, 0.4]) });

export const GLOWING = Object.freeze({
  lamp: Object.freeze({ tint: 0xfff1d6, roughness: 0.4, glow: 0.25, aimedGlow: 6 }),
  litGlass: Object.freeze({ tint: 0x3a4852, glowTint: 0xffd9a0, roughness: 0.12, metalness: 0.45, glow: 0.015, aimedGlow: 4.5 }),
});

export const ROOF_GLASS = Object.freeze({ color: 0xc7d8de, opacity: 0.32, roughness: 0.05, metalness: 0.1 });
export const BLOCK_GRID = Object.freeze({ color: 0xc9cbc6, pitch: 0.2, wire: 0.035, far: Object.freeze([0.25, 0.6]), opacity: 0.95, roughness: 0.6, metalness: 0, diagonal: false });

export const ENTRANCE = Object.freeze({
  podium: Object.freeze({ width: 12.5, depth: 3.4, height: 0.6 }),
  steps: Object.freeze({ count: 3, tread: 0.3, lip: 0.4 }),
  canopy: Object.freeze({ width: 13.5, depth: 4.6, lift: 3.9, thick: 0.45, lip: Object.freeze([0.95, 0.18]), lights: 3, light: Object.freeze([0.5, 0.06, 0.5]) }),
  door: Object.freeze({ width: 9, height: 3.4, out: 0.06, mullions: 7, mullion: Object.freeze([0.1, 0.08]), transom: 2.5 }),
  ramp: Object.freeze({ length: 7.5, width: 1.5, inset: 0.2, low: 0.04, thick: 0.18 }),
  rail: Object.freeze({ bars: RAMP_RAIL_BARS, radius: 0.025, every: 1.25, tube: 0.045, sides: 8 }),
  wing: Object.freeze({ thick: 0.5, height: 0.95 }),
  hedge: Object.freeze({ length: 6, out: 1.1, scale: 0.55, lift: 0.0, gap: 0.4 }),
  rampSide: 1,
});

export const PORCH = Object.freeze({
  width: 7.6,
  depth: 4.4,
  eave: 3.1,
  ridge: 4.4,
  post: 0.16,
  frame: Object.freeze([0.12, 0.16]),
  bays: 3,
  lights: 2,
});

export const NAME_WALL = Object.freeze({
  stone: Object.freeze([6.4, 1.25, 0.45]),
  plinth: Object.freeze([7.4, 0.3, 1.6]),
  rear: Object.freeze({ look: "granite", thick: 0.04 }),
  bed: Object.freeze({ scale: 0.5, lift: 0.3 }),
});

const LETTER_FONT = '"Kaiti TC", "STKaiti", "BiauKai", "DFKai-SB", "Songti TC", "Noto Serif CJK TC", serif';
const SIGN_FONT = '"PingFang TC", "Heiti TC", "Noto Sans CJK TC", sans-serif';
const letters = (spec) => Object.freeze({ font: LETTER_FONT, roughness: 0.4, metalness: 0.45, ...spec });

export const SIGN_LETTERS = Object.freeze({
  pylonName: letters({ text: "逢甲大學", upright: true, rtl: false, size: Object.freeze([1.5, 9.4]), lift: 12.7, across: 0, gap: 0.015, ink: 0x8a6f60, roughness: 0.9, metalness: 0, letterFill: 0.6 }),
  wallName: letters({ text: "人言大樓", upright: false, rtl: true, size: Object.freeze([4.43, 0.66]), lift: 0.925, across: 0, gap: 0.01, ink: 0xb89048 }),
  qiuName: letters({ text: "丘逢甲先生紀念館", upright: false, rtl: true, size: Object.freeze([9.4, 0.72]), lift: QIU_SIGN.lift, across: 0, gap: 0.025, ink: 0x8a744a, ground: 0xb9b7b2, roughness: 0.6, metalness: 0 }),
  adminName: letters({ text: "行政大樓", upright: false, rtl: false, size: Object.freeze([3.8, 0.85]), lift: 12.1, across: 0, gap: 0.03, ink: 0xc79a3c }),
  sciName: letters({ text: "科學與航太館", upright: false, rtl: false, size: Object.freeze([4.4, 0.72]), lift: SCI_SIGN.lift, across: 0, gap: 0.02, ink: NAME_INK, metalness: NAME_METAL, stroke: NAME_STROKE }),
  hallName: letters({ text: "理學大樓", upright: false, rtl: true, size: Object.freeze([3.0, 0.56]), lift: liftHeight(2.97), across: 4.65, gap: 0.2, ink: 0xb8913f }),
  hualienName: letters({ text: "國立花蓮高級中學", upright: true, rtl: false, size: Object.freeze([1.3, 6.4]), lift: 4.75, across: 0, gap: 0.015, ink: 0xd6b46a, metalness: 0.45, letterFill: 1.1 }),
  parkGate: letters({ text: "出口 Exit　入口 Entrance", panels: true, upright: false, rtl: false, size: Object.freeze([5.4, 0.42]), lift: 2.85, across: 0, gap: 0.01, ink: 0x1b1b1b, ground: 0xe2b72e, font: SIGN_FONT, roughness: 0.6, metalness: 0 }),
  parkName: letters({ text: "體育館停車場", upright: true, rtl: false, size: Object.freeze([0.6, 2.4]), lift: 1.75, across: 5.2, gap: 0.01, ink: 0x1f4f8f, ground: 0xf2f1ec, font: SIGN_FONT, roughness: 0.6, metalness: 0 }),
  xuesiName: letters({ text: "學思樓", upright: true, rtl: false, size: Object.freeze([1.15, 4.0]), lift: XUESI_NAME_LIFT, across: 0, gap: 0.02, ink: NAME_INK, metalness: NAME_METAL, stroke: NAME_STROKE }),
  wenhwaName: letters({ text: "FCU Wenhwa Innovation Center", upright: false, rtl: false, size: Object.freeze([6.4, 0.5]), lift: 8.55, across: 0, gap: 0.03, ink: NAME_INK, metalness: NAME_METAL, stroke: NAME_STROKE }),
  bizName: letters({ text: "商學大樓", upright: false, rtl: false, size: Object.freeze([4.0, 0.75]), lift: BIZ_NAME_LIFT, across: 0, gap: 0.03, ink: NAME_INK, metalness: NAME_METAL, stroke: NAME_STROKE }),
  eeName: letters({ text: "資訊電機館", upright: true, rtl: false, size: Object.freeze([0.42, 1.85]), lift: 3.0, across: 0, gap: 0.01, ink: NAME_INK, metalness: NAME_METAL }),
  humName: letters({ text: "人文社會館", upright: false, rtl: false, size: Object.freeze([3.0, 0.52]), lift: 2.7, across: 0, gap: 0.03, ink: NAME_INK, metalness: NAME_METAL, stroke: NAME_STROKE }),
  civilName: letters({ text: "土木水利館", upright: true, rtl: false, size: Object.freeze([0.72, 3.7]), lift: CIVIL_HALL.name.lift, across: 0, gap: 0.03, ink: NAME_INK, metalness: NAME_METAL, stroke: NAME_STROKE }),
  langName: letters({ text: "語文大樓", upright: false, rtl: false, size: Object.freeze([2.2, 0.46]), lift: 3.62, across: 0, gap: 0.03, ink: NAME_INK, metalness: NAME_METAL, stroke: NAME_STROKE }),
  engName: letters({ text: "工學館", upright: false, rtl: false, size: Object.freeze([3.0, 0.62]), lift: 4.87, across: 0, gap: 0.03, ink: NAME_INK, metalness: NAME_METAL, stroke: NAME_STROKE }),
  libraryName: letters({ text: "圖資大樓", upright: true, rtl: false, size: Object.freeze([1.3, 5.2]), lift: 8.3, across: 0, gap: 0.015, ink: 0xc09a4e }),
  northName: letters(NORTH_LETTERS.northName),
  northRoad: letters(NORTH_LETTERS.northRoad),
  northInno: letters(NORTH_LETTERS.northInno),
});

export const PARKING_GATE = Object.freeze({
  width: 6.2,
  length: 6,
  wall: Object.freeze({ thick: 0.3, height: 1.0 }),
  opening: Object.freeze({ height: 2.4, deep: 2.2, proud: 0.9 }),
  lintel: Object.freeze({ over: 0.5, height: 0.9, deep: 0.5, out: 0.15 }),
  floor: Object.freeze({ material: "concrete", thick: 0.03 }),
  pylon: Object.freeze({ size: Object.freeze([0.9, 3.0, 0.3]), at: Object.freeze([5.2, 6]) }),
});

export const LAWN_DRESS = Object.freeze({
  salt: Object.freeze([12.9898, 43758.5453]),
  circle: Object.freeze({ thick: 0.05, sides: 40, material: "granite" }),
  stones: Object.freeze({ size: Object.freeze([0.95, 0.45]), thick: 0.04, material: "granite", jitter: 0.25 }),
  path: Object.freeze({
    step: 0.8,
    grow: 0.5,
    wiggle: Object.freeze({ pace: 0.37, reach: 0.35 }),
    worn: Object.freeze({ material: "worn", scale: 1.9, sides: 11, rough: 0.55, lift: 0.06 }),
    core: Object.freeze({ material: "trodden", gaps: 0.2, sides: 9, rough: 0.6, lift: 0.07 }),
    crumbs: Object.freeze({ share: 0.4, reach: Object.freeze([0.9, 1.6]), size: 0.32, sides: 7, rough: 0.6, lift: 0.07 }),
  }),
});

const SOFT_PATH = Object.freeze({
  worn: Object.freeze({ material: "wornSoft", scale: 1.55, sides: 18, rough: 0.3, lift: 0.06 }),
  core: Object.freeze({ material: "troddenSoft", gaps: 0.3, sides: 16, rough: 0.35, lift: 0.07 }),
  crumbs: Object.freeze({ share: 0.25, reach: Object.freeze([0.9, 1.4]), size: 0.28, sides: 12, rough: 0.4, lift: 0.07 }),
});

export const BOARD = Object.freeze({
  width: 3.4,
  height: 1.45,
  bottom: 0.95,
  frame: 0.09,
  depth: 0.12,
  header: 0.24,
  post: Object.freeze({ radius: 0.075, sides: 12, inset: 0.35 }),
  bed: Object.freeze([4.2, 0.3, 1.3]),
  hedge: Object.freeze({ scale: 0.5, lift: 0.15 }),
});

export const SCREEN = Object.freeze({ height: 2.3, thick: 0.26, base: 0.22, cap: 0.08, pier: 0.3, every: 1.6 });

export const STONE_POST = Object.freeze({ size: 0.42, height: 0.85, cap: 0.06 });

export const PLANTER = Object.freeze({ wall: 0.25, height: 0.55, hedge: Object.freeze({ scale: 0.58, lift: 0.348 }), cap: Object.freeze({ height: 0.06, over: 0.03, look: "granite" }) });

export const ROUTE = Object.freeze({ lift: 0.05, curb: Object.freeze([0.15, 0.13]), grate: Object.freeze({ size: Object.freeze([0.5, 0.5]), thick: 0.03, from: 0.45 }) });

export const FLOOD_LAMP = Object.freeze({ size: Object.freeze([0.42, 0.24, 0.2]), arm: 0.25 });

export const GROUND_VIEW = Object.freeze({ low: 60 });

export const GROUND_SHADELESS = Object.freeze(["ironBars", "shoreRock", "shoreRockDark", "sandRock","mosaicLight", "mosaicDark", "paving", "slab", "pebble", "lotus", "trodden", "worn", "troddenSoft", "wornSoft", "parkSlab", "dryLawn", "grate", "steel", "railSteel", "renyanRail", "yardRed", "mosGlass", "mosRed", "mosGreen", "mosLine", "mosOrange", "mosSign", "mosAsphalt", ...MOS_SIDE_SHADELESS, "lamp", "litGlass", "roofGlass", "blockGrid", "boardFace", ...Object.keys(SIGN_LETTERS)]);

export const GROUND_LOW_SKIP = Object.freeze(["grate", "blockGrid", "lamp", "mosaicDark"]);

const brickPlanter = (x0, z0, x1, z1) => Object.freeze({ look: "redTile", capped: true, ring: Object.freeze([at(x0, z0), at(x0, z1), at(x1, z1), at(x1, z0)]) });
const RENYAN_PLAZA_PLANTERS = list(brickPlanter(-52, 163.4, -26, 166.1), brickPlanter(-36, 174, -30, 176.4), brickPlanter(-47, 174, -41, 176.4), brickPlanter(-36, 186, -30, 188.4), brickPlanter(-47, 186, -41, 188.4));
const RED_LEAF = 0x5e2933;
const LIME_LEAF = 0x66752f;
const GREEN_LEAF = 0x3f6126;
const B54_ROWS = Object.freeze([
  Object.freeze({ inset: 0.3, box: Object.freeze({ width: 0.45, height: 0.32 }), tint: RED_LEAF }),
  Object.freeze({ inset: 0.88, box: Object.freeze({ width: 0.6, height: 0.5 }), tint: LIME_LEAF }),
  Object.freeze({ inset: 1.6, box: Object.freeze({ width: 0.6, height: 0.5 }), tint: LIME_LEAF }),
  Object.freeze({ inset: 2.18, box: Object.freeze({ width: 0.45, height: 0.32 }), tint: RED_LEAF }),
]);
export const BOX_HEDGE = Object.freeze({ tint: GREEN_LEAF, shell: 0.04, core: Object.freeze({ shade: 0.7, roughness: 0.95 }) });
const B54_PATH = Object.freeze({ west: -157, east: -154.6, z: Object.freeze([25, 37]) });
const b54Row = (x, { box, tint }) => ({ line: Object.freeze(B54_PATH.z.map((z) => at(x, z))), box, tint, scale: 1, lift: 0 });
const B54_BEDS = list(...B54_ROWS.flatMap((row) => [b54Row(B54_PATH.west - row.inset, row), b54Row(B54_PATH.east + row.inset, row)]));
const B54_REACH = Object.freeze([Math.min(...B54_ROWS.map(({ inset, box }) => inset - box.width / 2)), Math.max(...B54_ROWS.map(({ inset, box }) => inset + box.width / 2))]);
const GYM_NORTH_HEDGE = Object.freeze({ box: Object.freeze({ width: 1.0, height: 1.4 }), runs: Object.freeze([Object.freeze([at(-88.5, -107.1), at(-24, -106.4)]), Object.freeze([at(-10.5, -106.4), at(8, -106.2)])]) });
const boxHedgeRun = (box, tint = GREEN_LEAF, cards = null) => (line) => ({ line, box, tint, scale: 1, lift: 0, ...(cards ? { cards } : {}) });
function boxHedgeSolid(box) {
  const half = box.width / 2 + BOX_HEDGE.shell;
  return ([[x0, z0], [x1, z1]]) => {
    const length = Math.hypot(x1 - x0, z1 - z0);
    const [nx, nz] = [(-(z1 - z0) / length) * half, ((x1 - x0) / length) * half];
    return Object.freeze([at(x0 - nx, z0 - nz), at(x1 - nx, z1 - nz), at(x1 + nx, z1 + nz), at(x0 + nx, z0 + nz)]);
  };
}
const boxHedgeSite = ({ box, runs, tint, cards }) => ({ view: 110, hedges: list(...runs.map(boxHedgeRun(box, tint, cards))), solids: list(...runs.map(boxHedgeSolid(box))) });
const poolBand = (x0, z0, x1, z1) => ({ ring: Object.freeze([at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1)]), look: "mosaicLight" });
const POOL_BANDS = list(poolBand(13.5, -86.35, 69.9, -84.55), poolBand(13.5, -58.85, 69.9, -57.05), poolBand(13.5, -84.55, 15.3, -58.85), poolBand(68.1, -84.55, 69.9, -58.85));
function b54Solid(side) {
  const [near, far] = B54_REACH.map((reach) => (side < 0 ? B54_PATH.west - reach : B54_PATH.east + reach));
  const [z0, z1] = [B54_PATH.z[0] - BOX_HEDGE.shell * 2, B54_PATH.z[1] + BOX_HEDGE.shell * 2];
  return Object.freeze([at(near, z0), at(far, z0), at(far, z1), at(near, z1)]);
}

export const GROUND_SITES = Object.freeze({
  fengchia: list(
    {
      view: 110,
      entrances: list({ at: at(-114.5, -32.03), yaw: NORTH, walk: true }),
      routes: list({ line: Object.freeze([at(-160, -44.6), at(-109.8, -45.6), at(-104.9, -46.3)]), width: 6, curbs: Object.freeze([1, -1]), grates: 16 }),
      pavings: list({ ring: Object.freeze([at(-125.5, -32.2), at(-103.5, -31.9), at(-103.6, -42.6), at(-125.6, -42.6)]) }),
      planters: list({ ring: Object.freeze([at(-127.6, -33.4), at(-127.6, -35.6), at(-121.4, -35.6), at(-121.4, -33.4)]) }, { ring: Object.freeze([at(-125.2, -39.4), at(-125.2, -41.6), at(-121.6, -41.6), at(-121.6, -39.4)]) }),
      hedges: list({ line: Object.freeze([at(-165.5, -33.9), at(-136.2, -33.6)]), scale: 1.3, lift: 0 }, { line: Object.freeze([at(-135, -33.2), at(-128.4, -33.2)]), scale: 0.85, lift: 0 }, { line: Object.freeze([at(-100.6, -33.4), at(-94, -33.4)]), scale: 0.85, lift: 0 }, ...scienceHedges()),
      lights: list({ at: at(-114.5, -34.4), y: 3.7 }),
      ...XUESI_EDGING,
    },
    {
      view: 100,
      routes: list({ line: Object.freeze([at(-98.5, 25.7), at(-94.8, 103.8), at(-92.2, 106.9)]), width: 2.6, curbs: Object.freeze([1]), grates: 18 }),
    },
    {
      view: 130,
      rise: RENYAN_DAIS.height,
      porches: list({ at: at(-52.15, 141.2), yaw: SOUTH }),
      nameWalls: list({ at: at(-63.5, 167.5), yaw: SOUTH }),
      hedges: list({ line: Object.freeze([at(-78.5, 143.2), at(-57.5, 142.9)]), scale: 0.75, lift: 0 }, { line: Object.freeze([at(-46.8, 142.8), at(-26, 142.5)]), scale: 0.75, lift: 0 }),
      planters: RENYAN_PLAZA_PLANTERS,
      ...RENYAN_PLAZA_DRESS,
      lights: list({ at: at(-52.15, 143.4), y: 2.9 }),
    },
    { view: RENYAN_FRONT.northBed.view, planters: RENYAN_FRONT.northBed.planters, hedges: RENYAN_FRONT.northBed.hedges, solids: RENYAN_FRONT.northBed.solids, renyanLanes: list({}) },
    { view: 140, pavilions: list({ at: at(-196, -54), yaw: SOUTH }), lakeDress: list({ venue: "fengchia", rings: Object.freeze([0, 1]), scatter: "slabStones", tuftSkips: LAKE_TUFT_SKIPS, corridor: Object.freeze({ from: at(-199.2, -57.4), to: at(-199.2, -80.5), width: 2.6 }), deck: Object.freeze({ ring: Object.freeze([at(-197.6, -70.1), at(-189.2, -70.1), at(-189.2, -62.5), at(-197.6, -62.5)]) }) }) },
    {
      view: 75,
      lakeDress: list({ venue: "fengchia", rings: Object.freeze([2]), spot: at(40.5, 245.5), pergola: Object.freeze({ from: at(19.5, 229.5), to: at(28.5, 229.5), width: 3 }) }),
      stops: Object.freeze([19.5, 22.5, 25.5, 28.5].flatMap((x) => [at(x, 228), at(x, 231)])),
      stepPads: list({ at: at(24, 229.5), yaw: 0, x: Object.freeze([-5.1, 5.1]), z: Object.freeze([-2, 2]), low: 0.15, high: 0.15, steps: 0, lowSide: 1 }),
    },
    { view: 120, plates: list({ key: "qiuName", at: QIU_SIGN.at, yaw: QIU_SIGN.yaw }), lawnDress: list({ circles: NONE_LIST, stones: NONE_LIST, paths: NONE_LIST }), hedges: list({ line: Object.freeze([at(-123.5, 275.1), at(-102.5, 275.1)]), scale: 0.75, lift: 0 }, { line: Object.freeze([at(-84.5, 275.1), at(-63.5, 275.1)]), scale: 0.75, lift: 0 }) },
    { view: 120, lawnDress: list({ circles: NONE_LIST, stones: NONE_LIST, paths: list({ line: Object.freeze([at(-100, 27), at(-136, 61), at(-181, 101)]), width: 1.1, seed: 3, look: SOFT_PATH }, { line: Object.freeze([at(-96.5, 80), at(-128, 95), at(-140, 105.5)]), width: 0.9, seed: 41, look: SOFT_PATH }) }) },
    { view: 110, lawnDress: list({ circles: NONE_LIST, stones: list({ from: at(-144.2, -40.4), to: at(-145.6, -37.4), count: 4 }, { from: at(-151.2, -38.5), to: at(-152.8, -42.2), count: 4 }), paths: NONE_LIST, rocks: list({ at: at(-147.7, -38.4), size: 0.7 }, { at: at(-149.7, -38.3), size: 0.85 }) }) },
    { view: 110, lawnDress: list({ circles: NONE_LIST, stones: NONE_LIST, paths: NONE_LIST, rocks: list({ at: at(33.6, 243.4), size: 0.95 }, { at: at(33.4, 245.2), size: 0.8 }, { at: at(34.0, 241.8), size: 0.7 }, { at: at(32.7, 244.3), size: 1.1 }, { at: at(34.6, 246.5), size: 0.55 }) }) },
    adminGroundSite(),
    zhongqinGroundSite(),
    zhongqinCrownSite(),
    { view: 120, plates: list({ key: "sciName", at: SCI_SIGN.at, yaw: NORTH }) },
    sciAlleySite(),
    { view: 120, plates: list({ key: "bizName", at: at(88.5, 290.8), yaw: EAST }) },
    eecsGroundSite(),
    twinGroundSite(),
    civilGroundSite(),
    civilBedSite(),
    libraryGroundSite(),
    archLangSite(),
    ...engGroundSites(),
    GUEST_HOUSE.site,
    { view: 60, hedges: INNO.hedges },
    { view: 160, plates: list({ key: "xuesiName", at: at(-235.52, -46.6), yaw: EAST }) },
    xuesiStairsSite(),
    ...gardenSites(),
    ...lawnParkSites(),
    { view: 110, hedges: B54_BEDS, solids: list(b54Solid(-1), b54Solid(1)) },
    { view: 120, pavings: POOL_BANDS },
    boxHedgeSite(GYM_NORTH_HEDGE),
    { view: 110, hedges: list({ line: Object.freeze([at(-45.5, 209.25), at(-38, 209.25)]), scale: 0.6, lift: 0.75 }, { line: Object.freeze([at(-14, 209.25), at(-6.5, 209.25)]), scale: 0.6, lift: 0.75 }) },
    { view: 90, hedges: list({ line: Object.freeze([at(34, 255.6), at(40, 254.9), at(48, 254.4)]), scale: 1, lift: 0 }) },
  ),
});

export const GATE_EXTRAS = Object.freeze({
  fengchia: Object.freeze({
    west: Object.freeze({
      screens: list({ from: at(-255.8, 227), to: at(-255.8, 236.5) }),
      boards: list({ at: at(-243.5, 245.3), yaw: NORTH }),
      lights: list({ at: at(-271.0, 240.6), y: 2.9 }),
    }),
    north: Object.freeze({
      lights: list({ at: at(-93.5, -108.6), y: 3.2 }),
      parkings: list({ at: at(-92.2, -85.3), yaw: WEST }),
    }),
  }),
  meilun: Object.freeze({
    gate: Object.freeze({
      view: 170,
      plates: list({ key: "hualienName", at: at(111.903, -262.188), yaw: -0.6634 }, { key: "hualienName", at: at(112.204, -262.575), yaw: 2.4782 }, { key: "libraryName", at: at(122.31, -267.35), yaw: -0.6668 }),
    }),
  }),
});
