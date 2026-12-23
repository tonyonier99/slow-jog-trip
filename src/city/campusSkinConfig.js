import { LIB_NORTH, SCI_TONE } from "./campusModelConfig.js";
import { XUESI_COLORS } from "./xuesiHallConfig.js";
import { SCIENCE_LIFT } from "./scienceHallConfig.js";
import { BUSINESS_HALL } from "./businessHallConfig.js";
import { ARCH_LANG_COLORS } from "./archLangConfig.js";
import { CIVIL_LIFTS } from "./civilHallFaceConfig.js";
import { ZQ_COLORS } from "./zhongqinConfig.js";
import { ADMIN_SKINS } from "./adminHallConfig.js";
import { QIU_SKINS } from "./qiuHallConfig.js";
import { SCI_SKINS } from "./sciAeroConfig.js";
import { ENG_LIFTS } from "./engHallConfig.js";
import { TWIN_SKINS } from "./twinHallsConfig.js";

const tile = (size, spec = {}) => Object.freeze({ size: Object.freeze(size), joint: 0.004, grout: 0.8, tone: 0.06, offset: 0.5, ...spec });
const band = (color, height, shade = 0.75) => Object.freeze({ color, height, shade });
const parapet = (color, coping = 0x8a8984) => Object.freeze({ color, coping, copingHeight: 0.12, stain: 0.18, reach: 1.6 });
const pipes = (every, color = 0x8d8f8e) => Object.freeze({ every, width: 0.11, color, shadow: 0.55 });
export const HALL_WEAR = Object.freeze({ streakShare: 0.3 });
const HALL_PLINTH = Object.freeze({ height: 0.45, color: 0x8f8c86, lip: 0.03, lipShade: 0.7, grain: 0.12 });
export const REC_PANEL_TONE = 0xcfd2d2;
const REC_PANEL_LIFT = 2.6;
const ZQ_PART_LIFTS = Object.freeze([Object.freeze({ tones: Object.freeze([ZQ_COLORS.wall]), lift: 2.7 }), Object.freeze({ tones: Object.freeze([ZQ_COLORS.warm, ZQ_COLORS.column, ZQ_COLORS.slab]), lift: 1.4 }), Object.freeze({ tones: Object.freeze([...ZQ_COLORS.pale, ZQ_COLORS.frame]), lift: 1.35 })]);
const XUESI_NORTH_LIFT = 1.9;
const ARCH_NORTH_LIFT = 2.3;
const ARCH_PASSAGE_LIFT = 1.5;
export const MODEL_LIFTS = Object.freeze({
  fengchia: Object.freeze([Object.freeze({ tones: Object.freeze([LIB_NORTH.pier, LIB_NORTH.attic]), lift: 1.8 }), Object.freeze({ tones: Object.freeze([LIB_NORTH.flank]), lift: 1.45 }), Object.freeze({ tones: Object.freeze([REC_PANEL_TONE]), lift: REC_PANEL_LIFT }), Object.freeze({ tones: Object.freeze([XUESI_COLORS.northWall, XUESI_COLORS.northBand, XUESI_COLORS.northShade]), lift: XUESI_NORTH_LIFT }), SCIENCE_LIFT, ...BUSINESS_HALL.partSkins, ...CIVIL_LIFTS, ...ZQ_PART_LIFTS, Object.freeze({ tones: Object.freeze([ARCH_LANG_COLORS.northWhite, ARCH_LANG_COLORS.northBeam]), lift: ARCH_NORTH_LIFT }), ...ADMIN_SKINS, ...SCI_SKINS, ...QIU_SKINS, ...ENG_LIFTS, ...TWIN_SKINS]),
});
const skin = (tones, spec) => Object.freeze({ tones: Object.freeze(tones), keep: 0.35, grain: 0, tile: null, band: null, parapet: null, pipes: null, plinth: HALL_PLINTH, lift: 1.72, ...spec });

const SMALL_TILE = tile([0.23, 0.065], { joint: 0.004, grout: 0.84, tone: 0.05 });
const MOSAIC = tile([0.1, 0.1], { joint: 0.003, grout: 0.88, tone: 0.04, offset: 0 });
const WASH = tile([1.2, 0.8], { joint: 0.008, grout: 0.8, tone: 0.03, offset: 0 });
const FORMWORK = tile([1.8, 0.9], { face: "form", joint: 0.006, grout: 0.82, tone: 0.04, offset: 0 });

const PAINTED = Object.freeze({ ...WASH, face: "paint" });

const EE_COOL_BASE = 0xc4c7cb;

export const HALL_SKINS = Object.freeze({
  fengchia: Object.freeze([
    skin([0xebe4d0], { name: "理學大樓", base: 0xe5e2d8, grain: 0.07, tile: WASH, band: band(0xc0bdb3, 0.32), frame: 0xa7abad, parapet: parapet(0xeeebe3), pipes: pipes(4), lift: 4.38 }),
    skin([0xdcdbd5], { name: "土木水利館", base: 0xd7d4cb, grain: 0.06, tile: WASH, band: band(0x9e9b93, 0.55), frame: 0x5f6467, parapet: parapet(0xe0ddd5, 0x77766f), pipes: pipes(5, 0x9b9d9c), lift: 2.2 }),
    skin([0xa7b09f], { name: "行政二館", base: 0x6f6a61, keep: 0.5, tile: SMALL_TILE, band: band(0x55524c, 0.25), frame: 0x3b3f42, parapet: parapet(0x7d796f, 0x4d4a45), pipes: pipes(4, 0x5a5c5a), lift: 2.2 }),
    skin([0xe6e1d3], { name: "工學館", base: 0xe8dacd, tile: SMALL_TILE, band: band(0xcfc3b4, 0.28), frame: 0x9da2a4, parapet: parapet(0xf0e8de), pipes: pipes(4), lift: 4.18 }),
    skin([0xd9d8d2], { name: "商學大樓", base: BUSINESS_HALL.wallSkin.base, tile: BUSINESS_HALL.wallSkin.tile, frame: 0x8f9497, parapet: parapet(BUSINESS_HALL.wallSkin.base), lift: BUSINESS_HALL.wallSkin.lift }),
    skin([0xb4b5b0], { name: "資訊電機館", base: EE_COOL_BASE, grain: 0.06, tile: WASH, band: band(0xa3a39d, 0.35), frame: 0x9a9fa2, parapet: parapet(0xd4d4ce), pipes: pipes(4), lift: 3.59 }),
    skin([0xebeae4], { name: "建築館", base: 0xebe9e2, grain: 0.05, band: band(0xc8c6be, 0.3), frame: 0x8b9093, parapet: parapet(0xf1f0ea), pipes: null, lift: ARCH_PASSAGE_LIFT }),
    skin([0xe6e5e0], { name: "語文大樓", base: 0x948e83, grain: 0.08, tile: WASH, band: band(0x7d786f, 0.35), frame: 0x5d6164, parapet: parapet(0xa7a399), pipes: pipes(4), lift: 2.1 }),
    skin([0xe3e2dc], { name: "育樂館", base: 0xe6e5df, grain: 0.05, frame: 0x9a9fa2, parapet: parapet(0xeeede7), lift: 7 }),
    skin([0xeeede8], { name: "行政大樓", base: 0xf4f3ef, grain: 0.03, tile: PAINTED, band: band(0xdddbd4, 0.22), frame: 0xb4b8ba, parapet: parapet(0xf6f5f1), pipes: pipes(4), lift: 5.6 }),
    skin([0xf2f0ea], { name: "第一招待所", base: 0xf2f1ec, grain: 0.04, frame: 0x9fa4a7, lift: 5.2 }),
    skin([0xe8e6df], { name: "一般校舍（白）", base: 0xebe9e2, grain: 0.05, tile: WASH, band: band(0xcdcbc3, 0.22), frame: 0x9fa4a7, parapet: parapet(0xf1efe9), pipes: pipes(4), lift: 4.18 }),
    skin([0xe2e1dc, 0xd6d4cd, 0xcfcac0], { name: "一般校舍", base: 0xdedcd4, grain: 0.06, tile: SMALL_TILE, band: band(0xbdbab2, 0.25), frame: 0x969b9e, parapet: parapet(0xe8e6df), pipes: pipes(4), lift: 3.78 }),
    skin([0xa9a8a3], { name: "學思樓", base: 0xbab4a7, grain: 0.08, tile: WASH, band: band(0xa29d91, 0.3), frame: 0x4f5458, parapet: parapet(0xc4bfb3, 0x8a8984), pipes: pipes(5), lift: 1.3 }),
    skin([0xf0cdbd], { name: "逢甲智慧創新港", base: 0xd8b2a8, keep: 0.5, grain: 0.06, frame: 0xd9d6cf, parapet: parapet(0xe7e4dd), lift: 3.6 }),
    skin([0xd4d4cf], { name: "逢甲大學圖書館", base: 0xededea, grain: 0.05, tile: WASH, frame: 0x9fa4a7, parapet: parapet(0xf4f4f1), lift: 5.4 }),
    skin([SCI_TONE], { name: "科學與航太館", base: 0xa9aaa5, grain: 0.07, tile: FORMWORK, band: band(0x8c8d88, 0.3), frame: 0x4f5458, parapet: parapet(0xb0b1ac, 0x8a8984), pipes: pipes(6, 0x8f918f), lift: 2.0 }),
    skin([0xb9bab5, 0xcfd0cb], { name: "文華創意中心", base: 0xc8c7c1, grain: 0.08, tile: FORMWORK, frame: 0x5f6467, parapet: parapet(0xd2d1cb, 0x8a8984), lift: 3.0 }),
    skin([0xc5c7c4], { name: "校內一層小屋", base: 0xe4e3de, grain: 0.05, frame: 0x8e9396, parapet: parapet(0xecebe6), lift: 3.4 }),
  ]),
});
