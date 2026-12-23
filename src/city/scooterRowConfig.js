// 規則見 docs/技術規範.md 第 9 節第 68、79 條（成排停放的機車）。
import { FOOD_SCOOTERS } from "../venue/cornerFoodConfig.js";
import { CORNER_SCOOTERS } from "../venue/cornerShopConfig.js";
import { GONG_GROUNDS } from "../venue/gongGroundsConfig.js";

import { WENHWA } from "./wenhwaStreetConfig.js";
import { NORTH_KEEP_CLEAR, NORTH_SCOOTERS } from "../venue/northSideConfig.js";
import { LANE_SCOOTERS } from "../venue/southLaneConfig.js";
const area = (x, z) => Object.freeze({ x: Object.freeze(x), z: Object.freeze(z) });
const zone = (name, where, shares) => Object.freeze({ name, area: where, fronts: 0, homes: 0, ...shares });
const clear = (x, z, r) => Object.freeze({ x, z, r });
const EVERYWHERE = area([-1e5, 1e5], [-1e5, 1e5]);

// 見 docs/技術規範.md 第 9 節第 89 條「入口可走」。
const MOS_PASSAGE_CLEAR = clear(-273, -39.2, 7.5);
// 見 docs/技術規範.md 第 9 節第 164 條「第三輪」：南段架空層裡不停機車。
const MOS_ARCADE_CLEAR = Object.freeze([-28, -18, -8, 2, 12].map((z) => clear(-275, z, 7)));
// 見 docs/技術規範.md 第 9 節第 212 條：木棧步道北側花台裡不停車。
const MOS_BED_CLEAR = Object.freeze([-259.5, -255.5, -251.5].map((x) => clear(x, -37.4, 2.6)));
const ENTRY_CLEAR = [clear(10, 110, 11), clear(36, 109.5, 8), clear(-16, 174, 11), clear(-192, -10, 10), clear(-89, 176, 6), clear(92.5, 173, 8), clear(28, 199, 9), clear(1, 198, 6), clear(-236, -66, 12), clear(-53, 250, 6)];
export const SCOOTER_ROWS = Object.freeze({
  pitch: 0.82,
  pitchJitter: 0.12,
  gap: 0.09,
  skew: 0.07,
  skewTurn: 0.42,
  wobble: 0.06,
  out: 1.05,
  margin: 0.6,
  minEdge: 2.4,
  ends: 0.5,
  radius: 0.38,
  spacing: 0.12,
  door: Object.freeze({ unitWidth: 5, from: 0.08, to: 0.74, margin: 0.3 }),
  angled: Object.freeze({ out: 0.85, turn: Math.PI / 4 }),
  parallel: Object.freeze({ out: 0.5, turn: Math.PI / 2 }),
  low: 0.4,
  cell: 4,
  twoWheelers: Object.freeze(["scooter", "moto"]),
  salt: 9301,
  sites: Object.freeze({
    fengchia: Object.freeze({
      zones: Object.freeze([
        zone("文華創意中心", area([-276, -262], [-98, 14]), { fronts: 1, homes: 1, shift: 2.1 }),
        zone("逢甲夜市（文華路一帶）", area([-312, -240], [60, 300]), { fronts: 1, homes: 0.95 }),
        zone("文華路兩側店面", area([-312, -284], [-300, 60]), { fronts: 1, homes: 0.95 }),
        zone("文華路南段與巷弄店面", area([-312, -160], [-300, 60]), { fronts: 0.45, homes: 0.25 }),
        zone("西安街住宅區", area([-160, 100], [-300, -100]), { fronts: 0.4, homes: 0.2 }),
        zone("其他", EVERYWHERE, { fronts: 0.3, homes: 0.15 }),
      ]),
      // 見 docs/技術規範.md 第 9 節第 164 條「通道裡的黑塊」。
      keepClear: Object.freeze([clear(-262, 236, 12), ...ENTRY_CLEAR, MOS_PASSAGE_CLEAR, ...MOS_ARCADE_CLEAR, ...MOS_BED_CLEAR, ...NORTH_KEEP_CLEAR]),
      // 見 docs/技術規範.md 第 9 節第 168 條「西安街」：A29～A32 圍牆外、A38～A39 大樓前一整排機車（車身垂直牆面）。
      lines: Object.freeze([
        // 見 docs/技術規範.md 第 9 節第 206 條「機車」。
        ...NORTH_SCOOTERS,
        // 見 docs/技術規範.md 第 9 節第 194 條「東側路口」。
        GONG_GROUNDS.scooters,
        // 見 docs/技術規範.md 第 9 節第 202 條「文華路照街景」。
        ...WENHWA.scooters.map((line) => Object.freeze({ line, turn: Math.PI / 2, tight: true })),
        // 見 docs/技術規範.md 第 9 節第 203 條。
        ...LANE_SCOOTERS,
        // 見 docs/技術規範.md 第 9 節第 225 條「街角小物」。
        CORNER_SCOOTERS,
        FOOD_SCOOTERS,
      ]),
    }),
    meilun: Object.freeze({
      zones: Object.freeze([
        zone("花中校門與民權路", area([-120, 175], [-352, -20]), { fronts: 0.7, homes: 0.45 }),
        zone("海岸路店面", area([-352, -150], [40, 260]), { fronts: 0.6, homes: 0.3 }),
        zone("民權五街與民德一帶住宅", area([-352, -30], [-352, 130]), { fronts: 0.5, homes: 0.3 }),
        zone("其他", EVERYWHERE, { fronts: 0.25, homes: 0.12 }),
      ]),
      keepClear: Object.freeze([clear(106, -266, 11), clear(-62, -55, 9)]),
    }),
    qijiaochuan: Object.freeze({
      zones: Object.freeze([
        zone("七腳川溪沿岸住家", area([-3892, -2600], [-2452, -1000]), { fronts: 0.35, homes: 0.22, most: 3 }),
        zone("其他", EVERYWHERE, { fronts: 0.15, homes: 0.06, most: 2 }),
      ]),
      keepClear: Object.freeze([]),
    }),
  }),
});
