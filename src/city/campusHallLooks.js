// 規則見 docs/技術規範.md 第 9 節第 80 條（原本沒有照片的 11 棟，照 2010～2026 年街景逐棟改層數、牆色、窗下牆與入口；看不到的面維持通用外觀）。
import { SCI } from "./sciAeroConfig.js";
import { SCI_PORCH_RING, SCI_RING } from "./sciAeroModels.js";
import { CAMPUS_LEVELS, lifted, liftSpec, recNorth } from "./campusMassConfig.js";
import { LIB_NORTH, REC_MODELS, STEP_COLORS } from "./campusModelConfig.js";
import { CIVIL_HALL_MODELS } from "./civilHallModels.js";
import { BUSINESS_HALL } from "./businessHallConfig.js";
import { businessHallModels } from "./businessHall.js";
import { businessAnnexModels } from "./businessHallNorth.js";
import { TWIN_COLORS, TWIN_GLASS } from "./twinHallsConfig.js";
import { COMMS_EDGES, COMMS_HALL, COMMS_RING, HUMANITIES_EDGES, HUMANITIES_HALL, HUMANITIES_RING } from "./twinHallModels.js";
import { LIB_EAST_COLORS } from "./libraryEastConfig.js";
import { EECS_COLORS } from "./eecsHallConfig.js";
import { ZQ_COLORS } from "./zhongqinConfig.js";
import { EECS_FINE, EECS_MODELS, EECS_RINGS } from "./eecsHallModels.js";
import { ARCH_FINE, ARCH_MODELS } from "./archHall.js";
import { ARCH_EDGES, ARCH_LANG_OUTLINES, ARCH_SOUTH, LANG_EDGES } from "./archLangOutlines.js";
import { LANG_FINE, LANG_MODELS } from "./langHall.js";
import { ENG, ENG_COLORS } from "./engHallConfig.js";
import { ENG_MODELS, ENG_RINGS } from "./engHallModels.js";
import { GUEST_COLORS, GUEST_HOUSE } from "./guestHouseConfig.js";
import { GUEST_MODELS } from "./guestHouse.js";
import { INNO, INNO_COLORS } from "./innoHallConfig.js";
import { INNO_MODELS } from "./innoHall.js";

const HALL_DETAIL = Object.freeze({ cooler: 0.35, cage: 0, cageBays: 0, balcony: 0, hood: 0, shed: 0, laundry: 0, awning: 0 });
const detail = (cooler) => Object.freeze({ ...HALL_DETAIL, cooler });
const look = (spec) => Object.freeze({ shop: false, grille: false, corridor: false, detail: HALL_DETAIL, ...spec });
const storeys = (count) => Object.freeze(Array.from({ length: count }, (_, index) => index));
const window = (wide, tall) => Object.freeze({ wide, tall });

const porch = (near, { color, width, depth, low, high, post, postColor = color }) =>
  Object.freeze({
    color, post: postColor, along: 0.5, width, depth, low, high, postSize: post, postInset: 0.3, near: Object.freeze(near),
    soffit: Object.freeze({ height: 0.15, inset: 0.2, color }),
    sign: Object.freeze({ share: 0.02, low: 0.2, high: 0.8, proud: 0.02, color }),
    plinth: Object.freeze({ height: 0.1, out: 0.05, color }),
  });

const liftedPorch = (near, spec) => liftSpec(porch(near, spec));

const C = Object.freeze({
  tile: 0xd9d8d2, rustBand: 0x8a4e3c,
  // 見 docs/技術規範.md 第 9 節第 133 條「立面逐棟」：建築館紅磚照片露出較多。
  frame: 0xb4b5b0, pier: 0xe7e5df,
  metalBand: 0x9da1a2, hallWhite: 0xe3e2dc,
  // 見 docs/技術規範.md 第 9 節第 139 條「立面第三輪」：語文東面 B16 窗下牆是偏褐的灰混凝土，不是灰綠。
  greyGreen: 0x88837a, gridWhite: 0xe6e5e0,
  civil: 0xdcdbd5,
  redBand: 0xcdb084,
  // 見 docs/技術規範.md 第 9 節第 142 條「第一招待所」；外觀由第 196 條的 guestHouse.js 畫。
  guest: 0xf2f0ea,
  arch: 0xebeae4, archRed: 0xa4473c,
  rose: 0xf0cdbd,
});

// 見 docs/技術規範.md 第 9 節第 90 條「資電北側圓筒」：OSM 外框北側的圓弧拆成獨立 3 層圓筒（B07），北側西段讓給 2 層的西北翼（第 93 條，campusPartConfig.js）；量體照第 186 條改。
const eeRing = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));
const EE_DRUM = Object.freeze({ name: "資訊電機館北側圓筒" });

export const EE_SPLIT = Object.freeze([
  // 見 docs/技術規範.md 第 9 節第 186 條：外框退到樓下牆面線，頂層外挑另外畫；圓筒連同南面圖資那塊一層小量體（改做成入口雨庇）一起取代。
  Object.freeze({ name: "資訊電機館", use: "university", levels: CAMPUS_LEVELS.資訊電機館, inPlace: true, takes: eeRing([-14, 161], [-12.5, 161], [-12.5, 162], [-14, 162]), ring: EECS_RINGS.main }),
  Object.freeze({ name: EE_DRUM.name, use: "university", levels: CAMPUS_LEVELS[EE_DRUM.name], takes: eeRing([29, 198], [30.5, 198], [30.5, 199.2], [29, 199.2]), ring: EECS_RINGS.drum }),
]);

// 見 docs/技術規範.md 第 9 節第 100 條「工學館中庭」、第 190 條「量體」。
export const ENG_COURT = Object.freeze({ name: "工學館", use: "university", levels: CAMPUS_LEVELS.工學館, inPlace: true, takes: ENG.takes, ring: ENG_RINGS.main });

// 見 docs/技術規範.md 第 9 節第 133 條「育樂館北移」：OSM 外框（plan.json 原值）整個往北移，取代原本那棟。
const REC_OSM = Object.freeze([[-261.6, 29.7], [-205.7, 27.5], [-204.9, 48.4], [-203.7, 79.9], [-202.7, 103.5], [-233.6, 104.7], [-258.6, 105.7]]);
export const REC_OUTLINE = Object.freeze({ name: "育樂館", use: "university", levels: CAMPUS_LEVELS.育樂館, inPlace: true, takes: eeRing([-262.5, 29], [-260.5, 29], [-260.5, 30.5], [-262.5, 30.5]), ring: Object.freeze(REC_OSM.map(recNorth)) });

// 見 docs/技術規範.md 第 9 節第 196 條「外框」：兩棟外框縮在專屬模型裡面（西翼南牆照政府圖資 z −103.3，第 101 條）。
export const INNO_SHRINK = Object.freeze({ name: "逢甲智慧創新港", use: "university", levels: CAMPUS_LEVELS.逢甲智慧創新港, inPlace: true, takes: eeRing([45, -112], [47, -112], [47, -110], [45, -110]), ring: INNO.ring });
export const GUEST_OUTLINE = Object.freeze({ name: "第一招待所", use: "university", levels: CAMPUS_LEVELS.第一招待所, inPlace: true, takes: eeRing([-154, 124], [-152, 124], [-152, 126], [-154, 126]), ring: GUEST_HOUSE.ring });

// 見 docs/技術規範.md 第 9 節第 107 條「科航、商學、土木外框照政府圖資」（土木東北翼的北牆見第 178 條「第二輪」）：科航西端縮到 x −35、北牆推到 z 285.5～287.7（政府 284.7～286.9，往南 0.8 公尺讓圖書館｜科航棟距進一成五，圖書館南牆本身比政府偏南約 1.5 公尺）、東端接到商學；商學西南那塊讓給科航；兩棟南牆截在地圖邊 z 300（政府 303～306，地圖範圍 600 公尺）；土木東牆縮到 x −206。科航外框改照第 193 條「平面」。
const SCI_TAKES = eeRing([-48, 286], [23, 286], [23, 308], [-48, 308]);
export const GOV_OUTLINES = Object.freeze([
  // 見 docs/技術規範.md 第 9 節第 191 條「外框」。
  Object.freeze({ name: "人文社會館", use: "university", levels: CAMPUS_LEVELS.人文社會館, inPlace: true, takes: eeRing([-16, 112], [-13, 112], [-13, 114], [-16, 114]), ring: HUMANITIES_RING }),
  Object.freeze({ name: "電子通訊館", use: "university", levels: CAMPUS_LEVELS.電子通訊館, inPlace: true, takes: eeRing([39, 112], [41, 112], [41, 114], [39, 114]), ring: COMMS_RING }),
  Object.freeze({ name: SCI.name, use: "university", levels: CAMPUS_LEVELS.科學與航太館, inPlace: true, takes: SCI_TAKES, ring: SCI_RING }),
  // 見 docs/技術規範.md 第 9 節第 193 條「門前小屋」。
  Object.freeze({ name: SCI.porchBox.name, use: "university", levels: CAMPUS_LEVELS[SCI.porchBox.name], inPlace: true, takes: eeRing([14, 283], [16, 283], [16, 285], [14, 285]), ring: SCI_PORCH_RING }),
  // 見 docs/技術規範.md 第 9 節第 184 條「外框」。
  Object.freeze({ name: "商學大樓", use: "university", levels: CAMPUS_LEVELS.商學大樓, inPlace: true, ring: BUSINESS_HALL.ring }),
  Object.freeze({ name: BUSINESS_HALL.annex.name, use: "university", levels: CAMPUS_LEVELS.商學大樓東翼, ring: BUSINESS_HALL.annex.ring }),
  // 見 docs/技術規範.md 第 9 節第 136 條「圖書館南牆」：政府圖資北牆到南牆深 55.8～55.9（OSM 57.2～57.4），北牆與頂點順序不動，只把南牆兩角沿東西牆往北收到同樣深度。
  Object.freeze({ name: "逢甲大學圖書館", use: "university", levels: CAMPUS_LEVELS.逢甲大學圖書館, inPlace: true, takes: eeRing([-53, 221], [-51.6, 221], [-51.6, 222.4], [-53, 222.4]), ring: eeRing([-52.3, 221.7], [0.3, 221.2], [0.78, 277.05], [-51.71, 277.55], [-51.8, 264], [-51.9, 254.3]) }),
  Object.freeze({ name: "土木水利館", use: "university", levels: CAMPUS_LEVELS.土木水利館, inPlace: true, takes: eeRing([-260, -27], [-258.8, -27], [-258.8, -25.5], [-260, -25.5]), ring: eeRing([-259.4, -26.2], [-258.7, -0.3], [-252.6, -0.3], [-252.9, 6.2], [-243.6, 5.8], [-244.3, -1.7], [-212.7, -1.7], [-206.5, -1.6], [-206.5, -28.3], [-217.7, -28.3], [-217.7, -25.9]) }),
  // 見 docs/技術規範.md 第 9 節第 188 條「外框」。
  ...ARCH_LANG_OUTLINES,
]);

// 見 docs/技術規範.md 第 9 節第 121 條「比例」：照 B05 商學南面量窗（每層窗高約 0.4、窗寬約占柱距 0.88）。
const BUSINESS_WINDOW = Object.freeze({ wide: 0.88, tall: 0.4 });
// 見 docs/技術規範.md 第 9 節第 156 條「商學大樓冷氣」：B05 南面幾乎每扇窗下都掛冷氣（原本六成）。
const BUSINESS_COOLER = 0.95;
// 見 docs/技術規範.md 第 9 節第 178 條「第二輪」：外框只畫一樓且整棟被專屬模型包住（city/civilHallModels.js）。
const CIVIL_LOOK = Object.freeze({ wall: "brushed_concrete", tone: C.civil, window: window(0.86, 0.6), detail: detail(0), drawnLevels: 1, cladOver: true, models: CIVIL_HALL_MODELS });
// 見 docs/技術規範.md 第 9 節第 123 條「育樂館」：B13、B15 二樓整面是分段金屬板、看不到窗。
const REC_PANEL = Object.freeze({ storeys: Object.freeze([1, 2]), color: 0xcfd2d2, share: 1, out: 0.12 });
export const HALL_LOOKS = Object.freeze({
  fengchia: Object.freeze([
    look({ name: EE_DRUM.name, wall: "brushed_concrete", tone: C.frame, window: window(0.9, 0.42), detail: detail(0), ownFaces: true }),
    // 見 docs/技術規範.md 第 9 節第 184 條：商學大樓的窗下紅帶、壁柱、樓梯間、東面實牆與北面帶窗改由 businessHall.js 畫。
    look({ name: "商學大樓", wall: "tw_small_tile", tone: C.tile, window: window(BUSINESS_WINDOW.wide, BUSINESS_WINDOW.tall), detail: detail(BUSINESS_COOLER), edgeWindows: BUSINESS_HALL.edgeWindows, models: businessHallModels() }),
    look({ name: BUSINESS_HALL.annex.name, wall: "tw_small_tile", tone: C.tile, edgeWindows: BUSINESS_HALL.edgeWindows, models: businessAnnexModels() }),
    look({ name: "資訊電機館", wall: "brushed_concrete", tone: C.frame, window: window(0.78, 0.48), detail: detail(0), clutter: false, ownFaces: true, models: EECS_MODELS, fine: EECS_FINE }),
    look({ name: "育樂館", wall: "white_stucco_02", tone: C.hallWhite, window: window(0.8, 0.55), spandrels: Object.freeze({ storeys: REC_PANEL.storeys, color: REC_PANEL.color, share: REC_PANEL.share, out: REC_PANEL.out }), models: REC_MODELS }),
    // 見 docs/技術規範.md 第 9 節第 188 條：建築館、語文大樓的外觀由 archHall.js、langHall.js 畫。
    look({ name: "語文大樓", wall: "brushed_concrete", tone: C.gridWhite, detail: detail(0), ownFaces: true, edgeWindows: LANG_EDGES, models: LANG_MODELS, fine: LANG_FINE }),
    look({ name: "土木水利館", ...CIVIL_LOOK }),
    // 見 docs/技術規範.md 第 9 節第 191 條：兩棟與連接棟的外觀全部由 twinHallModels.js 畫。
    look({ name: "人文社會館", wall: "white_stucco_02", tone: TWIN_COLORS.white, clutter: false, ownFaces: true, drawnLevels: 2, edgeWindows: HUMANITIES_EDGES, models: HUMANITIES_HALL.mass, fine: HUMANITIES_HALL.fine }),
    look({ name: "電子通訊館", wall: "white_stucco_02", tone: TWIN_COLORS.white, clutter: false, ownFaces: true, drawnLevels: 2, edgeWindows: COMMS_EDGES, models: COMMS_HALL.mass, fine: COMMS_HALL.fine }),
    look({ name: "第一招待所", wall: "white_stucco_02", tone: C.guest, detail: detail(0), drawnLevels: 1, cladOver: true, clutter: false, ownFaces: true, models: GUEST_MODELS }),
    look({ name: "建築館", wall: "white_stucco_02", tone: C.arch, detail: detail(0), ownFaces: true, edgeWindows: ARCH_EDGES, models: ARCH_MODELS, fine: ARCH_FINE }),
    look({ name: ARCH_SOUTH, wall: "white_stucco_02", tone: C.arch, detail: detail(0), ownFaces: true, clutter: false, edgeWindows: ARCH_EDGES }),
    look({ name: "工學館", wall: "tw_small_tile", tone: ENG_COLORS.dado, window: window(0.7, 0.5), detail: detail(0), drawnLevels: 1, cladOver: true, clutter: false, ownFaces: true, models: ENG_MODELS }),
    look({ name: "逢甲智慧創新港", wall: "rectangular_facade_tiles", tone: C.rose, detail: detail(0), drawnLevels: 1, cladOver: true, clutter: false, ownFaces: true, models: INNO_MODELS }),
  ]),
});

// 第 118 條：圖書館台基石材分割放大、縫加粗（原本 4 毫米縫遠看完全看不到）。
// 窗下牆與壁柱的面材（顏色要跟上面 spandrels／pilasters 的 color 完全一樣才會套到），見 docs/技術規範.md 第 9 節第 82 條。
const GLASS_TINTS = Object.freeze([0x5f7682, 0x55666f, 0x353d43, 0x5c6870, 0x6f8290, 0x2e383d, 0x3f494e, 0x34393d, 0x2f383d]);
const finish = (colors, spec) => Object.freeze({ colors: Object.freeze(colors), joint: 0.006, grout: 0.62, tone: 0.14, streak: 0.16, ...spec });
const stone = (colors, rise) => finish(colors, { kind: "stone", size: Object.freeze([0.6, 0.3]), joint: 0.004, grout: 0.7, tone: 0.08, rise, dirt: 0.25, nosing: Object.freeze({ height: 0.035, color: 0x55524d }) });
const ENG_NO_NOSING = Object.freeze({ height: 0, color: ENG_COLORS.clipGreen });
export const HALL_FINISHES = Object.freeze({
  fengchia: Object.freeze([
    finish([C.rustBand, EECS_COLORS.orange, C.redBand, C.archRed, C.greyGreen, LIB_EAST_COLORS.brick, LIB_EAST_COLORS.wallBrick, LIB_EAST_COLORS.stepBrick], { size: Object.freeze([0.23, 0.065]), flat: true }),
    finish([C.pier, C.gridWhite], { size: Object.freeze([0.6, 0.3]), joint: 0.006, grout: 0.86, tone: 0.03, streak: 0.22 }),
    // 見 docs/技術規範.md 第 9 節第 149 條「圖書館北面實牆」：R03 清水模板對縫分割約 1.8×1.2。
    finish([LIB_NORTH.flank, LIB_NORTH.attic], { size: Object.freeze([1.8, 1.2]), joint: 0.015, grout: 0.72, tone: 0.05, streak: 0.1, offset: 0 }),
    // 第 149 條「玻璃近看像粉刷」：各棟模型玻璃色，亮度 0.8 是牆面貼圖平均亮度（推測）。
    Object.freeze({ kind: "plain", colors: Object.freeze(GLASS_TINTS), level: 0.8 }),
    // 見 docs/技術規範.md 第 9 節第 180 條「東面第三輪」：反射天空的亮面玻璃、金屬飾板。
    Object.freeze({ kind: "plain", colors: Object.freeze([...LIB_EAST_COLORS.sky, LIB_EAST_COLORS.sideGlass, ...LIB_EAST_COLORS.room, LIB_EAST_COLORS.transomGlass]), level: 0.95 }),
    finish([LIB_EAST_COLORS.beige], { size: Object.freeze([0.62, 1.7]), joint: 0.012, grout: 0.8, tone: 0.04, streak: 0.06, offset: 0, flat: true }),
    // 見 docs/技術規範.md 第 9 節第 186 條「顏色」：資電館清水模、頂層灰白牆、玻璃。
    finish([EECS_COLORS.concrete, EECS_COLORS.column, EECS_COLORS.base, ...EECS_COLORS.drum], { size: Object.freeze([1.8, 0.9]), joint: 0.008, grout: 0.86, tone: 0.04, streak: 0.09, offset: 0 }),
    finish([EECS_COLORS.box, EECS_COLORS.fin], { size: Object.freeze([1.44, 1.2]), joint: 0.008, grout: 0.88, tone: 0.03, streak: 0.08, offset: 0 }),
    Object.freeze({ kind: "plain", colors: Object.freeze([...new Set([...EECS_COLORS.low, ...EECS_COLORS.high, EECS_COLORS.slit, EECS_COLORS.doorway])]), level: 0.9 }),
    // 見 docs/技術規範.md 第 9 節第 190 條「顏色」：工學館米色小磁磚、灰色洗石子、磚與玻璃。
    finish([ENG_COLORS.rib, ENG_COLORS.band, ENG_COLORS.spandrel, ENG_COLORS.core, ENG_COLORS.pink], { size: Object.freeze([0.23, 0.065]), joint: 0.004, grout: 0.86, tone: 0.04, streak: 0.12, flat: true }),
    finish([ENG_COLORS.blank, ENG_COLORS.blankBase, ENG_COLORS.pier, ENG_COLORS.base, ENG_COLORS.planter], { size: Object.freeze([1.2, 0.8]), joint: 0.006, grout: 0.88, tone: 0.03, streak: 0.14, offset: 0 }),
    finish([ENG_COLORS.brick, ENG_COLORS.curb], { size: Object.freeze([0.2, 0.1]), joint: 0.008, grout: 0.66, tone: 0.12, streak: 0.08 }),
    finish([ENG_COLORS.clipGreen, ENG_COLORS.clipPurple], { kind: "stone", size: Object.freeze([0.11, 0.08]), joint: 0.012, grout: 0.72, tone: 0.26, rise: 1, dirt: 0, nosing: ENG_NO_NOSING }),
    Object.freeze({ kind: "plain", colors: Object.freeze([...new Set([...ENG_COLORS.high, ...ENG_COLORS.clear, ...ENG_COLORS.shop, ...ENG_COLORS.top, ENG_COLORS.doorway])]), level: 0.9 }),
    // 見 docs/技術規範.md 第 9 節第 187 條「顏色」：忠勤樓白磁磚、玻璃、小館。
    finish([ZQ_COLORS.wall, ZQ_COLORS.warm, ZQ_COLORS.column, ZQ_COLORS.slab], { size: Object.freeze([0.9, 0.6]), joint: 0.008, grout: 0.88, tone: 0.025, streak: 0.05, offset: 0 }),
    Object.freeze({ kind: "plain", colors: Object.freeze([...new Set([...ZQ_COLORS.pale, ...ZQ_COLORS.dark, ...ZQ_COLORS.shop, ...ZQ_COLORS.hallGlass, ZQ_COLORS.hallTeal, ZQ_COLORS.disc, ZQ_COLORS.flag])]), level: 0.9 }),
    // 見 docs/技術規範.md 第 9 節第 191 條「玻璃」。
    Object.freeze({ kind: "plain", colors: TWIN_GLASS, level: 0.95 }),
    stone(STEP_COLORS.library, 0.155),
    stone(STEP_COLORS.others, 0.15),
    // 見 docs/技術規範.md 第 9 節第 196 條「顏色」：創新港粉褐磚與白磁磚柱、招待所灰瓦。
    finish([INNO_COLORS.brick, INNO_COLORS.side], { size: Object.freeze([0.23, 0.065]), flat: true, tone: 0.08 }),
    finish([INNO_COLORS.column], { size: Object.freeze([0.2, 0.1]), joint: 0.006, grout: 0.84, tone: 0.03, streak: 0.12, offset: 0 }),
    finish([GUEST_COLORS.tile], { size: Object.freeze([0.28, 0.34]), joint: 0.02, grout: 0.6, tone: 0.12, streak: 0.12 }),
    Object.freeze({ kind: "plain", colors: Object.freeze([INNO_COLORS.glass, INNO_COLORS.pale, INNO_COLORS.dark, GUEST_COLORS.glass, GUEST_COLORS.porch]), level: 0.9 }),
    finish(STEP_COLORS.podium, { kind: "stone", size: Object.freeze([0.9, 0.45]), joint: 0.012, grout: 0.62, tone: 0.12, rise: 0.15, dirt: 0, nosing: Object.freeze({ height: 0, color: 0x55524d }) }),
  ]),
});
