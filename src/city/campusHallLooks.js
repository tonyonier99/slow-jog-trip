// 規則見 docs/技術規範.md 第 9 節第 80 條（原本沒有照片的 11 棟，照 2010～2026 年街景逐棟改層數、牆色、窗下牆與入口；看不到的面維持通用外觀）。
import { CAMPUS_LEVELS, lifted, liftSpec, recNorth } from "./campusMassConfig.js";
import { LIB_NORTH, REC_MODELS, STEP_COLORS } from "./campusModelConfig.js";
import { ARCH_NORTH_SKIP, ARCH_SECOND, CIVIL_SECOND, COMMS_SECOND, ENGINEERING_SECOND } from "./campusFacadeSecond.js";
import { civilHallModels } from "../venue/civilHall.js";
import { ARCH_EXTRA, COMMS_EXTRA, COMMS_STAIR_EXTRA, ENGINEERING_EXTRA, HUMANITIES_EXTRA, INNO_EXTRA, LANGUAGE_EXTRA, PIPE_EXTRA } from "./campusHallModels.js";
import { BUSINESS_HALL } from "./businessHallConfig.js";
import { businessHallModels } from "./businessHall.js";
import { businessAnnexModels } from "./businessHallNorth.js";
import { BRICK_FACE, HUMANITIES_SOUTH } from "./campusBrickFaces.js";
import { LIB_EAST_COLORS } from "./libraryEastConfig.js";
import { EECS_COLORS } from "./eecsHallConfig.js";
import { EECS_FINE, EECS_MODELS, EECS_RINGS } from "./eecsHallModels.js";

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
  commsWhite: 0xe4e2dc,
  tile: 0xd9d8d2, rustBand: 0x8a4e3c,
  // 見 docs/技術規範.md 第 9 節第 133 條「立面逐棟」：電通窗下帶照 comms 照片偏米黃；建築館紅磚照片露出較多。
  frame: 0xb4b5b0, pier: 0xe7e5df,
  metalBand: 0x9da1a2, hallWhite: 0xe3e2dc,
  // 見 docs/技術規範.md 第 9 節第 139 條「立面第三輪」：語文東面 B16 窗下牆是偏褐的灰混凝土，不是灰綠。
  greyGreen: 0x88837a, gridWhite: 0xe6e5e0,
  civil: 0xdcdbd5,
  // 見 docs/技術規範.md 第 9 節第 130 條「人文窗下牆」：B23 是偏紫的淺粉（照片平均 (173,141,156)），原本 0xd3a29b 在遊戲裡看起來是暗磚紅。
  white: 0xebe9e3, pink: 0xe2bcc8, glassCanopy: 0x9fb2b8,
  redBand: 0xcdb084,
  // 見 docs/技術規範.md 第 9 節第 142 條「電通館」：B26 窗下牆大多是跟牆同色的淺灰白，只有東半二到四樓是暗紅帶（campusFacadeSecond.js 的 COMMS_SECOND）。
  commsBand: 0xd9d7d0,
  // 見 docs/技術規範.md 第 9 節第 142 條「第一招待所」：B30 白牆灰色四坡瓦頂；自己一組牆色（campusSkinConfig.js「第一招待所」）。
  guest: 0xf2f0ea,
  arch: 0xebeae4, archRed: 0xa4473c,
  eng: 0xe6e1d3, sill: 0xf1eee6,
  rose: 0xf0cdbd, roseTrim: 0xe7e4dd, redTile: 0x9a4a3a,
});

// 見 docs/技術規範.md 第 9 節第 90 條「資電北側圓筒」：OSM 外框北側的圓弧拆成獨立 3 層圓筒（B07），北側西段讓給 2 層的西北翼（第 93 條，campusPartConfig.js）；量體照第 186 條改。
const eeRing = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));
const EE_DRUM = Object.freeze({ name: "資訊電機館北側圓筒" });

export const EE_SPLIT = Object.freeze([
  // 見 docs/技術規範.md 第 9 節第 186 條：外框退到樓下牆面線，頂層外挑另外畫；圓筒連同南面圖資那塊一層小量體（改做成入口雨庇）一起取代。
  Object.freeze({ name: "資訊電機館", use: "university", levels: CAMPUS_LEVELS.資訊電機館, inPlace: true, takes: eeRing([-14, 161], [-12.5, 161], [-12.5, 162], [-14, 162]), ring: EECS_RINGS.main }),
  Object.freeze({ name: EE_DRUM.name, use: "university", levels: CAMPUS_LEVELS[EE_DRUM.name], takes: eeRing([29, 198], [30.5, 198], [30.5, 199.2], [29, 199.2]), ring: EECS_RINGS.drum }),
]);

// 見 docs/技術規範.md 第 9 節第 100 條「工學館中庭」。
export const ENG_COURT = Object.freeze({ name: "工學館", use: "university", levels: CAMPUS_LEVELS.工學館, inPlace: true, ring: eeRing([-173.2, 154.6], [-172.4, 179.4], [-171.3, 205.9], [-156.3, 205.1], [-156.3, 165.3], [-104.4, 165.3], [-104.4, 202.7], [-88.8, 201.6], [-92.2, 150.9]) });

// 見 docs/技術規範.md 第 9 節第 133 條「育樂館北移」：OSM 外框（plan.json 原值）整個往北移，取代原本那棟。
const REC_OSM = Object.freeze([[-261.6, 29.7], [-205.7, 27.5], [-204.9, 48.4], [-203.7, 79.9], [-202.7, 103.5], [-233.6, 104.7], [-258.6, 105.7]]);
export const REC_OUTLINE = Object.freeze({ name: "育樂館", use: "university", levels: CAMPUS_LEVELS.育樂館, inPlace: true, takes: eeRing([-262.5, 29], [-260.5, 29], [-260.5, 30.5], [-262.5, 30.5]), ring: Object.freeze(REC_OSM.map(recNorth)) });

// 見 docs/技術規範.md 第 9 節第 101 條「創新港西翼」：西翼南牆照政府圖資（z −103.3，OSM −100.2）。
export const INNO_SHRINK = Object.freeze({ name: "逢甲智慧創新港", use: "university", levels: CAMPUS_LEVELS.逢甲智慧創新港, inPlace: true, ring: eeRing([45.6, -111.1], [45.6, -103.0], [73.3, -103.4], [73.4, -90.1], [87.8, -89.4], [87.5, -110.6]) });

// 見 docs/技術規範.md 第 9 節第 107 條「科航、商學、土木外框照政府圖資」：科航西端縮到 x −35、北牆推到 z 285.5～287.7（政府 284.7～286.9，往南 0.8 公尺讓圖書館｜科航棟距進一成五，圖書館南牆本身比政府偏南約 1.5 公尺）、東端接到商學；商學西南那塊讓給科航；兩棟南牆截在地圖邊 z 300（政府 303～306，地圖範圍 600 公尺）；土木東牆縮到 x −206。
const SCI_TAKES = eeRing([-48, 286], [23, 286], [23, 308], [-48, 308]);
export const GOV_OUTLINES = Object.freeze([
  Object.freeze({ name: "科學與航太館", use: "university", levels: CAMPUS_LEVELS.科學與航太館, inPlace: true, takes: SCI_TAKES, ring: eeRing([-35.1, 287.7], [-34.57, 300], [28.49, 300], [28.4, 298.3], [24.7, 298.2], [24.0, 285.5]) }),
  // 見 docs/技術規範.md 第 9 節第 184 條「外框」。
  Object.freeze({ name: "商學大樓", use: "university", levels: CAMPUS_LEVELS.商學大樓, inPlace: true, ring: BUSINESS_HALL.ring }),
  Object.freeze({ name: BUSINESS_HALL.annex.name, use: "university", levels: CAMPUS_LEVELS.商學大樓東翼, ring: BUSINESS_HALL.annex.ring }),
  // 見 docs/技術規範.md 第 9 節第 136 條「圖書館南牆」：政府圖資北牆到南牆深 55.8～55.9（OSM 57.2～57.4），北牆與頂點順序不動，只把南牆兩角沿東西牆往北收到同樣深度。
  Object.freeze({ name: "逢甲大學圖書館", use: "university", levels: CAMPUS_LEVELS.逢甲大學圖書館, inPlace: true, takes: eeRing([-53, 221], [-51.6, 221], [-51.6, 222.4], [-53, 222.4]), ring: eeRing([-52.3, 221.7], [0.3, 221.2], [0.78, 277.05], [-51.71, 277.55], [-51.8, 264], [-51.9, 254.3]) }),
  Object.freeze({ name: "土木水利館", use: "university", levels: CAMPUS_LEVELS.土木水利館, inPlace: true, takes: eeRing([-260, -27], [-258.8, -27], [-258.8, -25.5], [-260, -25.5]), ring: eeRing([-259.4, -26.2], [-258.7, -0.3], [-252.6, -0.3], [-252.9, 6.2], [-243.6, 5.8], [-244.3, -1.7], [-212.7, -1.7], [-205.9, -1.5], [-206.3, -31.2], [-216.3, -31.6], [-215.9, -25.8]) }),
]);

// 見 docs/技術規範.md 第 9 節第 121 條「比例」：照 B05 商學南面量窗（每層窗高約 0.4、窗寬約占柱距 0.88）。
const BUSINESS_WINDOW = Object.freeze({ wide: 0.88, tall: 0.4 });
// 見 docs/技術規範.md 第 9 節第 156 條「商學大樓冷氣」：B05 南面幾乎每扇窗下都掛冷氣（原本六成）。
const BUSINESS_COOLER = 0.95;
// 見 docs/技術規範.md 第 9 節第 123 條「土木水利館」：照 B49、B19 改成橫向帶窗（窗占柱距約 0.86）＋每開間凸出壁柱。
// 第 149 條「土木水利館比例」：B19 每層窗高約占層高六成（原本 0.48）。
const CIVIL_WINDOW = Object.freeze({ wide: 0.86, tall: 0.6 });
// 見 docs/技術規範.md 第 9 節第 128 條「土木水利館」：B49 一跨約 1.3～1.9 個層高（含透視壓縮），壁柱間距 4.2→5.4。
const CIVIL_PIER = Object.freeze({ every: 5.4, width: 0.5, out: 0.3, above: 0 });
// 見 docs/技術規範.md 第 9 節第 178 條「預算」：北面冷氣照照片另擺（campusFacadeSecond.js 的 CIVIL_SECOND），通用隨機冷氣拿掉。
const CIVIL_COOLER = 0;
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
    look({ name: "語文大樓", wall: "brushed_concrete", tone: C.gridWhite, window: window(0.8, 0.5), spandrels: Object.freeze({ storeys: storeys(5), color: C.greyGreen, share: 0.28, out: 0.02 }), pilasters: Object.freeze({ every: 3.8, width: 0.38, out: 0.32, above: 0, color: C.gridWhite }), models: lifted(LANGUAGE_EXTRA) }),
    look({ name: "土木水利館", wall: "brushed_concrete", tone: C.civil, window: window(CIVIL_WINDOW.wide, CIVIL_WINDOW.tall), pilasters: Object.freeze({ ...CIVIL_PIER, color: C.civil }), detail: detail(CIVIL_COOLER), models: lifted([...civilHallModels(), ...CIVIL_SECOND]) }),
    look({ name: "人文社會館", wall: "white_stucco_02", tone: C.white, window: window(0.84, 0.5), spandrels: Object.freeze({ storeys: storeys(5), color: C.pink, share: 0.4, out: 0.04 }), porch: liftedPorch([10, 112.4], { color: C.glassCanopy, width: 8, depth: 3, low: 3.1, high: 3.3, post: 0.18 }), models: lifted([...HUMANITIES_EXTRA, ...HUMANITIES_SOUTH]) }),
    look({ name: "電子通訊館", wall: "tw_small_tile", tone: C.commsWhite, window: window(0.92, 0.46), detail: detail(0.6), spandrels: Object.freeze({ storeys: storeys(5), color: C.commsBand, share: 0.3, out: 0.03 }), models: lifted([...COMMS_EXTRA, ...COMMS_STAIR_EXTRA, ...COMMS_SECOND]) }),
    look({ name: "第一招待所", wall: "white_stucco_02", tone: C.guest, roof: "greyHip", window: window(0.6, 0.55), detail: detail(0) }),
    look({ name: "建築館", wall: "white_stucco_02", tone: C.arch, window: window(0.74, 0.5), spandrels: Object.freeze({ storeys: storeys(5), color: C.archRed, share: 0.42, out: 0.03, skip: ARCH_NORTH_SKIP }), models: lifted([...ARCH_EXTRA, ...ARCH_SECOND]) }),
    look({ name: "工學館", wall: "tw_small_tile", tone: C.eng, window: window(0.7, 0.5), spandrels: Object.freeze({ storeys: storeys(5), color: C.sill, share: 0.05, out: 0.14 }), models: lifted([...ENGINEERING_EXTRA, ...PIPE_EXTRA.engineering, ...ENGINEERING_SECOND]) }),
    look({ name: "逢甲智慧創新港", wall: "rectangular_facade_tiles", tone: C.rose, window: window(0.62, 0.52), detail: detail(0.5), pilasters: Object.freeze({ every: 4.6, width: 0.55, out: 0.18, above: 0, color: C.roseTrim }), porch: liftedPorch([60, -110.8], { color: C.redTile, width: 4.5, depth: 1.4, low: 3.0, high: 3.5, post: 0.1, postColor: 0x3a3330 }), models: lifted(INNO_EXTRA) }),
  ]),
});

// 第 118 條：圖書館台基石材分割放大、縫加粗（原本 4 毫米縫遠看完全看不到）。
// 窗下牆與壁柱的面材（顏色要跟上面 spandrels／pilasters 的 color 完全一樣才會套到），見 docs/技術規範.md 第 9 節第 82 條。
const GLASS_TINTS = Object.freeze([0x5f7682, 0x55666f, 0x353d43, 0x5c6870, 0x6f8290, 0x2e383d, 0x3f494e, 0x34393d, 0x2f383d]);
const finish = (colors, spec) => Object.freeze({ colors: Object.freeze(colors), joint: 0.006, grout: 0.62, tone: 0.14, streak: 0.16, ...spec });
const stone = (colors, rise) => finish(colors, { kind: "stone", size: Object.freeze([0.6, 0.3]), joint: 0.004, grout: 0.7, tone: 0.08, rise, dirt: 0.25, nosing: Object.freeze({ height: 0.035, color: 0x55524d }) });
export const HALL_FINISHES = Object.freeze({
  fengchia: Object.freeze([
    finish([C.rustBand, EECS_COLORS.orange, C.pink, C.redBand, C.archRed, C.greyGreen, C.commsBand, BRICK_FACE.brick, LIB_EAST_COLORS.brick, LIB_EAST_COLORS.wallBrick, LIB_EAST_COLORS.stepBrick], { size: Object.freeze([0.23, 0.065]), flat: true }),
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
    stone(STEP_COLORS.library, 0.155),
    stone(STEP_COLORS.others, 0.15),
    finish(STEP_COLORS.podium, { kind: "stone", size: Object.freeze([0.9, 0.45]), joint: 0.012, grout: 0.62, tone: 0.12, rise: 0.15, dirt: 0, nosing: Object.freeze({ height: 0, color: 0x55524d }) }),
  ]),
});
