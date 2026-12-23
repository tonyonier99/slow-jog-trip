// 規則見 docs/技術規範.md 第 9 節第 85 條（各棟大樓牆面：牆色、磁磚分割、樓層線、窗框、女兒牆、落水管；顏色與尺寸照 sv/ 街景目測，是推測）。
// tones 要跟該棟 look 的 tone 完全一樣才會套到（比對頂點色）。
// 見 docs/技術規範.md 第 9 節第 113 條（第 118 條：理學牆色改成不偏黃）：各棟 lift 照街景照片背光面明度逐棟校正（第 110 條 keepShade 後整體偏暗）；逢甲智慧創新港自己一組粉紅磚色。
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
// 見 docs/技術規範.md 第 9 節第 145 條「牆腳收邊」「白牆直條紋」：套了牆面的校舍牆腳一道洗石子踢腳（高 0.45、上緣 0.03 收邊線），直條水痕只留共用深度的三成。
export const HALL_WEAR = Object.freeze({ streakShare: 0.3 });
const HALL_PLINTH = Object.freeze({ height: 0.45, color: 0x8f8c86, lip: 0.03, lipShade: 0.7, grain: 0.12 });
// 見 docs/技術規範.md 第 9 節第 145 條「圖書館北面」：掛在牆上的零件（柱、上框）沒有牆面座標，套不到上面的 skin，也逃不出立面的亮度壓縮；認頂點色後只乘 lift。
// 見 docs/技術規範.md 第 9 節第 151 條「育樂館上半牆」：整層窗下牆板沒有牆面座標（aFacade 0），走零件提亮；色要跟 campusHallLooks.js 的 REC_PANEL.color 相同。
export const REC_PANEL_TONE = 0xcfd2d2;
const REC_PANEL_LIFT = 2.6;
// 見 docs/技術規範.md 第 9 節第 187 條「顏色」：忠勤樓白牆照 A01、B43 的受光面、背光面反推。
const ZQ_PART_LIFTS = Object.freeze([Object.freeze({ tones: Object.freeze([ZQ_COLORS.wall]), lift: 2.7 }), Object.freeze({ tones: Object.freeze([ZQ_COLORS.warm, ZQ_COLORS.column, ZQ_COLORS.slab]), lift: 1.4 }), Object.freeze({ tones: Object.freeze([...ZQ_COLORS.pale, ZQ_COLORS.frame]), lift: 1.35 })]);
// 見 docs/技術規範.md 第 9 節第 185 條「北面」：學思樓北面終年背光，牆、樓板、樓層線三色提亮（A29、A30 是淺灰白）。
const XUESI_NORTH_LIFT = 1.9;
// 見 docs/技術規範.md 第 9 節第 188 條「顏色」：北面終年背光，白柱、白箱、女兒牆提亮；建築館牆只剩穿堂內側看得到，照陰影裡的白牆壓暗。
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

// 見 docs/技術規範.md 第 9 節第 216 條「面材」：face 是近看疊哪一種掃描面材。
const PAINTED = Object.freeze({ ...WASH, face: "paint" });

// 見 docs/技術規範.md 第 9 節第 121 條「立面受光面」：資電牆底色去黃（受光面 b* +3.4，照片 +0.2）。
const EE_COOL_BASE = 0xc4c7cb;

export const HALL_SKINS = Object.freeze({
  fengchia: Object.freeze([
    skin([0xebe4d0], { name: "理學大樓", base: 0xe5e2d8, grain: 0.07, tile: WASH, band: band(0xc0bdb3, 0.32), frame: 0xa7abad, parapet: parapet(0xeeebe3), pipes: pipes(4), lift: 4.38 }),
    // 見 docs/技術規範.md 第 9 節第 128 條「土木水利館」：受光面偏白，底色往 B49 的米灰靠、lift 3.2→2.2。
    skin([0xdcdbd5], { name: "土木水利館", base: 0xd7d4cb, grain: 0.06, tile: WASH, band: band(0x9e9b93, 0.55), frame: 0x5f6467, parapet: parapet(0xe0ddd5, 0x77766f), pipes: pipes(5, 0x9b9d9c), lift: 2.2 }),
    skin([0xa7b09f], { name: "行政二館", base: 0x6f6a61, keep: 0.5, tile: SMALL_TILE, band: band(0x55524c, 0.25), frame: 0x3b3f42, parapet: parapet(0x7d796f, 0x4d4a45), pipes: pipes(4, 0x5a5c5a), lift: 2.2 }),
    skin([0xe6e1d3], { name: "工學館", base: 0xe8dacd, tile: SMALL_TILE, band: band(0xcfc3b4, 0.28), frame: 0x9da2a4, parapet: parapet(0xf0e8de), pipes: pipes(4), lift: 4.18 }),
    skin([0xd9d8d2], { name: "商學大樓", base: BUSINESS_HALL.wallSkin.base, tile: BUSINESS_HALL.wallSkin.tile, frame: 0x8f9497, parapet: parapet(BUSINESS_HALL.wallSkin.base), lift: BUSINESS_HALL.wallSkin.lift }),
    skin([0xb4b5b0], { name: "資訊電機館", base: EE_COOL_BASE, grain: 0.06, tile: WASH, band: band(0xa3a39d, 0.35), frame: 0x9a9fa2, parapet: parapet(0xd4d4ce), pipes: pipes(4), lift: 3.59 }),
    skin([0xebeae4], { name: "建築館", base: 0xebe9e2, grain: 0.05, band: band(0xc8c6be, 0.3), frame: 0x8b9093, parapet: parapet(0xf1f0ea), pipes: null, lift: ARCH_PASSAGE_LIFT }),
    // 見 docs/技術規範.md 第 9 節第 133 條「立面逐棟」：語文照片是偏褐的深灰混凝土；學思 R01、R02 是暖淺灰不是白；科航 R09 是淺灰石材不是白。
    skin([0xe6e5e0], { name: "語文大樓", base: 0x948e83, grain: 0.08, tile: WASH, band: band(0x7d786f, 0.35), frame: 0x5d6164, parapet: parapet(0xa7a399), pipes: pipes(4), lift: 2.1 }),
    skin([0xe3e2dc], { name: "育樂館", base: 0xe6e5df, grain: 0.05, frame: 0x9a9fa2, parapet: parapet(0xeeede7), lift: 7 }),
    // 見 docs/技術規範.md 第 9 節第 142 條「行政大樓」：tones 跟 campusLooks.js 的 ADMIN.white 相同。
    skin([0xeeede8], { name: "行政大樓", base: 0xf4f3ef, grain: 0.03, tile: PAINTED, band: band(0xdddbd4, 0.22), frame: 0xb4b8ba, parapet: parapet(0xf6f5f1), pipes: pipes(4), lift: 5.6 }),
    skin([0xf2f0ea], { name: "第一招待所", base: 0xf2f1ec, grain: 0.04, frame: 0x9fa4a7, lift: 5.2 }),
    skin([0xe8e6df], { name: "一般校舍（白）", base: 0xebe9e2, grain: 0.05, tile: WASH, band: band(0xcdcbc3, 0.22), frame: 0x9fa4a7, parapet: parapet(0xf1efe9), pipes: pipes(4), lift: 4.18 }),
    skin([0xe2e1dc, 0xd6d4cd, 0xcfcac0], { name: "一般校舍", base: 0xdedcd4, grain: 0.06, tile: SMALL_TILE, band: band(0xbdbab2, 0.25), frame: 0x969b9e, parapet: parapet(0xe8e6df), pipes: pipes(4), lift: 3.78 }),
    // 見 docs/技術規範.md 第 9 節第 142 條「學思樓」：R01、R02、B49 是暖灰褐清水混凝土（不是白），模板橫紋。
    skin([0xa9a8a3], { name: "學思樓", base: 0xbab4a7, grain: 0.08, tile: WASH, band: band(0xa29d91, 0.3), frame: 0x4f5458, parapet: parapet(0xc4bfb3, 0x8a8984), pipes: pipes(5), lift: 1.3 }),
    skin([0xf0cdbd], { name: "逢甲智慧創新港", base: 0xd8b2a8, keep: 0.5, grain: 0.06, frame: 0xd9d6cf, parapet: parapet(0xe7e4dd), lift: 3.6 }),
    // 見 docs/技術規範.md 第 9 節第 121 條「圖書館上框」：圖書館原本沒有自己一組（灰），照 B64 白框白柱補一組；tones 要跟 campusLooks.js 的 LIBRARY.concrete 相同。
    // 第 123 條「圖書館西面上框」：背光的西面仍比照片灰，lift 4.18→5.4、底色再白。
    skin([0xd4d4cf], { name: "逢甲大學圖書館", base: 0xededea, grain: 0.05, tile: WASH, frame: 0x9fa4a7, parapet: parapet(0xf4f4f1), lift: 5.4 }),
    // 見 docs/技術規範.md 第 9 節第 162 條「科航四面一致」。
    skin([SCI_TONE], { name: "科學與航太館", base: 0xa9aaa5, grain: 0.07, tile: FORMWORK, band: band(0x8c8d88, 0.3), frame: 0x4f5458, parapet: parapet(0xb0b1ac, 0x8a8984), pipes: pipes(6, 0x8f918f), lift: 2.0 }),
    // 見 docs/技術規範.md 第 9 節第 159 條「文華創意中心」：tones 跟 campusLooks.js 的 WENHWA 南北兩段相同；G1、B45 是淺灰清水模（模板分格）。
    skin([0xb9bab5, 0xcfd0cb], { name: "文華創意中心", base: 0xc8c7c1, grain: 0.08, tile: FORMWORK, frame: 0x5f6467, parapet: parapet(0xd2d1cb, 0x8a8984), lift: 3.0 }),
    // 見 docs/技術規範.md 第 9 節第 159 條「校內一層小屋」：tones 跟 generalLooks.js 的 CAMPUS_SHED_GREY 相同。
    skin([0xc5c7c4], { name: "校內一層小屋", base: 0xe4e3de, grain: 0.05, frame: 0x8e9396, parapet: parapet(0xecebe6), lift: 3.4 }),
  ]),
});
