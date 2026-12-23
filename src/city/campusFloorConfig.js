// 規則見 docs/技術規範.md 第 9 節第 82 條（校內地面分區鋪面）；第 113 條：redGrid 照 B35「淺紅方格＋深紅分隔線」調亮；slabMix 深色格調淺、bands／libGrey／purpleHerring／greyRun 加污漬、鋪面區粗糙度統一（roughness）、lawnWalk 西緣外推（巡查 P01、P02、P10、P14、P18、P21、P30、P32、P38）。
import { FIELD_GROUNDS } from "./fieldGroundsConfig.js";
import { GYM_LAWNS } from "./gymYardConfig.js";
import { EECS_GROUNDS } from "./eecsGroundsConfig.js";
import { ARCH_LANG_GROUNDS } from "./archLangGroundsConfig.js";
import { ENG_GROUNDS } from "./engGroundsConfig.js";
import { GUEST_HOUSE } from "./guestHouseConfig.js";
import { ENG } from "./engHallConfig.js";
import { ZQ_GROUNDS } from "../venue/zhongqinGroundsConfig.js";
import { ADMIN_GROUNDS } from "./adminGroundsConfig.js";
import { SCI_ALLEY } from "./sciAlleyConfig.js";
import { GONG_GROUNDS } from "../venue/gongGroundsConfig.js";
import { TWIN_GROUNDS } from "./twinGroundsConfig.js";
import { LAWN_PARK } from "./lawnParkConfig.js";
import { EAST_FLOOR_KINDS, EAST_FLOORS, EAST_LAWNS } from "../venue/eastRingConfig.js";
const rect = (west, north, east, south) => Object.freeze([west, north, east, south]);
const tones = (...items) => Object.freeze(items.map(([color, share]) => Object.freeze({ color, share })));
const ENG_TURN = Object.freeze({ pivot: ENG.pivot, tilt: ENG.tilt });
const CRACKS = Object.freeze({ meters: 3.2, keep: 0.45, depth: 0.7, color: 0x3a3733 });
// 見 docs/技術規範.md 第 9 節第 156 條「鋪面裂縫像電線」：逢甲東側車道與停車場的裂縫又長又平滑，像地上拖著電線；改細碎、淡一點。
const FINE_CRACKS = Object.freeze({ ...CRACKS, meters: 1.1, keep: 0.3, depth: 0.32 });
const pattern = (spec) => Object.freeze({ grain: 0.9, stain: 0.3, joint: Object.freeze({ color: 0x5f5d59, width: 0.008 }), ...spec });

export const FLOOR_KINDS = Object.freeze({
  greyRun: pattern({ stain: 0.45, layout: "run", size: Object.freeze([0.3, 0.15]), axis: "x", tones: tones([0x9e9d98, 0.55], [0x8b8a86, 0.3], [0xb3b1ab, 0.15]) }),
  // 見 docs/技術規範.md 第 9 節第 151 條「學思樓前石板污漬」：理學西側到學思樓一帶大石板滿是深色水漬斑，污漬 0.3 → 0.12。
  slabMix: pattern({ stain: 0.12, layout: "grid", size: Object.freeze([0.6, 0.6]), tones: tones([0xbdbcb6, 0.5], [0xaeada7, 0.4], [0x9d9c96, 0.1]), joint: Object.freeze({ color: 0x77756f, width: 0.006 }) }),
  // 見 docs/技術規範.md 第 9 節第 151 條「木棧板」：原本灰褐、縫細到看不出是木板；改成木色、深色板縫。第 178 條「第二輪」：A26 木板橫著鋪（跟走的方向垂直）、灰褐色。
  planks: pattern({ grain: 1.1, layout: "run", size: Object.freeze([2.5, 0.14]), axis: "z", tones: tones([0xbba99e, 0.45], [0xa4938a, 0.35], [0xcebdb2, 0.2]), joint: Object.freeze({ color: 0x54483f, width: 0.006 }) }),
  engPath: pattern({ stain: 0.4, layout: "run", size: Object.freeze([0.2, 0.1]), axis: "x", tones: tones([0xc08e7e, 0.5], [0xab7a6b, 0.3], [0xd0a090, 0.2]) }),
  engEdge: pattern({ layout: "run", size: Object.freeze([0.9, 0.3]), axis: "x", tones: tones([0xb9b5ac, 1]) }),
  engTan: pattern({ stain: 0.3, layout: "grid", size: Object.freeze([1, 0.6]), tones: tones([0xb59a68, 0.6], [0xa68c5d, 0.4]), joint: Object.freeze({ color: 0x6d5c3c, width: 0.02 }) }),
  engPink: pattern({ stain: 0.3, layout: "grid", size: Object.freeze([1.2, 1.2]), tones: tones([0xc9b2a9, 0.6], [0xbca69d, 0.4]), joint: Object.freeze({ color: 0x6a6663, width: 0.03 }) }),
  // 見 docs/技術規範.md 第 9 節第 190 條「北側廣場」：B38 是一公尺多的淺灰方石板，夾米黃與淡粉紅分隔帶；沿樓是暗紅磚道。
  bands: pattern({ stain: 0.35, layout: "grid", size: Object.freeze([1.2, 1.2]), tones: tones([0xb9b5b0, 0.5], [0xaca8a4, 0.35], [0xc6c1bb, 0.15]), joint: Object.freeze({ color: 0x6a6663, width: 0.011 }) }),
  redGrid: pattern({ layout: "grid", size: Object.freeze([0.3, 0.3]), tones: tones([0xdba091, 0.5], [0xcf9384, 0.35], [0xe4ae9f, 0.15]), joint: Object.freeze({ color: 0x9a6a5e, width: 0.006 }), band: Object.freeze({ every: 3.0, width: 0.3, color: 0xa65a4b, axes: Object.freeze([1, 1]) }) }),
  // 見 docs/技術規範.md 第 9 節第 187 條「廣場」：B41、B42、B69 廣場四周是淺灰帶粉的人字磚，比 purpleHerring 亮。
  greyHerring: pattern({ stain: 0.25, layout: "herring", size: Object.freeze([0.2, 0.1]), tones: tones([0xc0b3b0, 0.5], [0xafa29f, 0.35], [0xcec3bf, 0.15]), joint: Object.freeze({ color: 0x7b7370, width: 0.007 }) }),
  // 見 docs/技術規範.md 第 9 節第 187 條「廣場」：B42、B69 是紅色方塊、粉白寬線縱橫分格，交叉點一小塊灰。
  redPlaid: pattern({ stain: 0.2, layout: "grid", size: Object.freeze([0.3, 0.3]), tones: tones([0xcc6360, 0.5], [0xbd5553, 0.3], [0xd8726c, 0.2]), joint: Object.freeze({ color: 0x9a4a46, width: 0.004 }), band: Object.freeze({ every: 2.5, everyZ: 1.75, width: 0.46, color: 0xe6d3cd, axes: Object.freeze([1, 1]), cross: 0x9a9c9c }) }),
  purpleHerring: pattern({ stain: 0.5, layout: "herring", size: Object.freeze([0.2, 0.1]), tones: tones([0x958784, 0.5], [0x857774, 0.35], [0xa39794, 0.15]) }),
  libGrey: pattern({ stain: 0.55, layout: "herring", size: Object.freeze([0.2, 0.1]), tones: tones([0x9a9995, 0.55], [0x878683, 0.45]), field: Object.freeze({ cell: 6, dark: 0.78 }) }),
  redPaver: pattern({ layout: "herring", size: Object.freeze([0.2, 0.1]), cracks: CRACKS, tones: tones([0x9c5848, 0.5], [0x8a4b3e, 0.3], [0xae6a57, 0.2]) }),
  redPaverFine: pattern({ layout: "herring", size: Object.freeze([0.2, 0.1]), cracks: FINE_CRACKS, tones: tones([0x9c5848, 0.5], [0x8a4b3e, 0.3], [0xae6a57, 0.2]) }),
  // 見 docs/技術規範.md 第 9 節第 145 條「鋪面重複感」：共善樓西側大片長條磚四色明暗差太大，遠看一格一格跳；收窄到兩成內。
  strips: pattern({ layout: "run", size: Object.freeze([0.6, 0.15]), axis: "z", tones: tones([0xa7a6a1, 0.35], [0x9a9994, 0.3], [0x8e8d89, 0.15], [0xb3b2ad, 0.2]) }),
  // 見 docs/技術規範.md 第 9 節第 156 條「紅磚車道灰條」：橫向分隔帶原本是灰色、像一條柏油，改深紅磚收邊。
  laneBrick: pattern({ layout: "run", size: Object.freeze([0.2, 0.1]), axis: "x", cracks: FINE_CRACKS, stain: 0.45, tones: tones([0xa8624f, 0.5], [0x965444, 0.3], [0xb8705a, 0.2]), band: Object.freeze({ every: 6, width: 0.2, color: 0x6b3b31, axes: Object.freeze([1, 0]) }) }),
  lotPaver: pattern({ layout: "herring", size: Object.freeze([0.2, 0.1]), stain: 0.5, cracks: FINE_CRACKS, tones: tones([0x8d8b85, 0.5], [0x7a7873, 0.3], [0x9e9c96, 0.2]) }),
  libLight: pattern({ layout: "herring", size: Object.freeze([0.2, 0.1]), tones: tones([0xb6b4ae, 0.5], [0xa4a29d, 0.35], [0xc6c4be, 0.15]) }),
  lawnWalk: pattern({ layout: "run", size: Object.freeze([0.2, 0.1]), axis: "z", tones: tones([0xa04f3f, 0.5], [0x8e4537, 0.3], [0xb2604c, 0.2]), band: Object.freeze({ every: 4.8, width: 0.3, color: 0xc98a74, axes: Object.freeze([0, 1]) }) }),
  eastTile: pattern({ layout: "grid", size: Object.freeze([0.3, 0.3]), tones: tones([0xc6c5bf, 0.6], [0xb8b7b1, 0.4]), joint: Object.freeze({ color: 0x8d8b85, width: 0.005 }) }),
  // 見 docs/技術規範.md 第 9 節第 183 條「第二輪：步道」。
  pathStone: pattern({ stain: 0.55, layout: "grid", size: Object.freeze([0.75, 0.5]), tones: tones([0x8b8d8a, 0.5], [0x7c7e7b, 0.35], [0x9d9f9b, 0.15]), joint: Object.freeze({ color: 0x5b5c58, width: 0.012 }) }),
  // 見 docs/技術規範.md 第 9 節第 175 條「第三輪：前廣場」。
  yardGrey: pattern({ stain: 0.4, layout: "run", size: Object.freeze([0.4, 0.2]), axis: "x", tones: tones([0xc6b6bd, 0.5], [0xb7a7af, 0.35], [0xd3c4ca, 0.15]), joint: Object.freeze({ color: 0x6f646b, width: 0.012 }) }),
  yardPink: pattern({ stain: 0.25, layout: "grid", size: Object.freeze([0.3, 0.3]), tones: tones([0xf0c8cc, 0.5], [0xe4bbc0, 0.35], [0xf8d6d8, 0.15]), joint: Object.freeze({ color: 0xa88a90, width: 0.006 }) }),
  // 見 docs/技術規範.md 第 9 節第 216 條「地磚」：B64、B67、B69 是灰紫人字磚、深色細縫、約 0.45 公尺寬的淺色磚帶。
  adminBrick: pattern({ stain: 0.35, layout: "herring", size: Object.freeze([0.2, 0.1]), tones: tones([0xb0a19e, 0.5], [0xa09290, 0.3], [0xbfb1ad, 0.2]), joint: Object.freeze({ color: 0x6f6765, width: 0.006 }), band: Object.freeze({ every: 6, width: 0.45, color: 0xcfc9bb, axes: Object.freeze([1, 1]) }) }),
  // 見 docs/技術規範.md 第 9 節第 216 條「地磚」：B20、B49、B76、B77 湖邊是約 0.3 公尺方磚、散著 1.2 公尺見方的深灰補丁。
  lakeTile: pattern({ stain: 0.2, layout: "grid", size: Object.freeze([0.3, 0.3]), tones: tones([0xb7b5af, 0.5], [0xacaaa4, 0.35], [0xa29f98, 0.15]), joint: Object.freeze({ color: 0x7c7a74, width: 0.006 }), cluster: Object.freeze({ meters: 1.2, share: 0.09, color: 0x77777a }) }),
  // 見 docs/技術規範.md 第 9 節第 193 條「巷道」。
  alleyBrick: pattern({ stain: 0.4, layout: "run", size: Object.freeze([0.2, 0.1]), axis: "x", tones: tones([0xdad0cb, 0.5], [0xc6bdb8, 0.3], [0xe8dfda, 0.2]), joint: Object.freeze({ color: 0x8d8581, width: 0.007 }) }),
  drainGrate: pattern({ stain: 0.2, layout: "grid", size: Object.freeze([0.12, 0.06]), tones: tones([0x9a9a97, 0.6], [0x868683, 0.4]), joint: Object.freeze({ color: 0x4a4a48, width: 0.012 }) }),
  // 見 docs/技術規範.md 第 9 節第 191 條「地面」：B23 樓前深淺灰磚、B24 停車格草縫磚。
  courtWalk: pattern({ stain: 0.25, layout: "run", size: Object.freeze([0.6, 0.3]), axis: "x", tones: tones([0xc4bfc4, 0.5], [0xb6b1b7, 0.3], [0x8c878e, 0.12], [0xd0ccd0, 0.08]), joint: Object.freeze({ color: 0x77757a, width: 0.006 }) }),
  grassPaver: pattern({ stain: 0.45, layout: "grid", size: Object.freeze([0.2, 0.2]), tones: tones([0x9b9878, 0.5], [0x8a8868, 0.3], [0xaba88a, 0.2]), joint: Object.freeze({ color: 0x66703f, width: 0.028 }) }),
  // 見 docs/技術規範.md 第 9 節第 157 條「北中庭地面」。
  // 見 docs/技術規範.md 第 9 節第 188 條「樓前與步道」：B17、B34 紅褐偏紫的人字磚與淺灰收邊。
  courtBrick: pattern({ stain: 0.45, layout: "herring", size: Object.freeze([0.24, 0.12]), tones: tones([0xc09f95, 0.5], [0xad8c83, 0.3], [0xd0b0a6, 0.2]), joint: Object.freeze({ color: 0x5d4f4b, width: 0.008 }) }),
  courtGrey: pattern({ stain: 0.4, layout: "grid", size: Object.freeze([0.3, 0.3]), tones: tones([0xb9b8b2, 0.55], [0xa9a8a2, 0.3], [0xc6c5bf, 0.15]) }),
  // 見 docs/技術規範.md 第 9 節第 198 條「操場邊地面」：B72 操場西南是淺米色水泥地；B26 籃球場東邊是深淺灰長磚。
  fieldPale: pattern({ stain: 0.15, layout: "grid", size: Object.freeze([5, 5]), tones: tones([0xcdb9a6, 0.5], [0xc4b09d, 0.3], [0xd6c3b1, 0.2]), joint: Object.freeze({ color: 0xa99886, width: 0.006 }) }),
  fieldWalk: pattern({ stain: 0.2, layout: "run", size: Object.freeze([0.6, 0.3]), axis: "x", tones: tones([0xbdb7b2, 0.45], [0xa9a39f, 0.35], [0xcdc7c1, 0.2]), joint: Object.freeze({ color: 0x77726e, width: 0.008 }) }),
  // 見 docs/技術規範.md 第 9 節第 194 條「廣場」。
  gongSlab: pattern({ stain: 0.2, layout: "run", size: Object.freeze([1.2, 0.3]), axis: "z", tones: tones([0xe0e0dd, 0.4], [0xd0d0ce, 0.35], [0xefefec, 0.25]), joint: Object.freeze({ color: 0x7f7e7c, width: 0.008 }) }),
  gongDash: pattern({ stain: 0.2, layout: "run", size: Object.freeze([1.2, 0.4]), axis: "x", tones: tones([0xe4e4e1, 0.5], [0xd6d6d4, 0.38], [0x8c8d91, 0.12]), joint: Object.freeze({ color: 0x7f7e7c, width: 0.008 }) }),
  // 見 docs/技術規範.md 第 9 節第 199 條「鋪面」。
  lawnPave: pattern({ stain: 0.35, layout: "run", size: Object.freeze([0.24, 0.12]), axis: "x", tones: tones([0xa8948a, 0.5], [0x957f76, 0.3], [0xb8a59b, 0.2]), joint: Object.freeze({ color: 0x5a4d47, width: 0.013 }), band: Object.freeze({ every: 5.6, width: 0.5, color: 0xd6cbbb, axes: Object.freeze([1, 0]) }) }),
  pathPlain: pattern({ stain: 0.3, layout: "run", size: Object.freeze([0.4, 0.2]), axis: "x", tones: tones([0xd0cbc0, 0.55], [0xc2bcb0, 0.45]) }),
  roseHerring: pattern({ stain: 0.3, layout: "herring", size: Object.freeze([0.26, 0.13]), tones: tones([0xe0d3c6, 0.5], [0xcfc2b5, 0.3], [0xece1d5, 0.2]), joint: Object.freeze({ color: 0x8a8077, width: 0.011, sharp: 0.4 }) }),
  westHerring: pattern({ stain: 0.35, layout: "herring", size: Object.freeze([0.24, 0.12]), tones: tones([0xbbabaa, 0.5], [0xa89998, 0.3], [0xcabcba, 0.2]), joint: Object.freeze({ color: 0x7b7172, width: 0.011, sharp: 0.4 }) }),
  westDark: pattern({ stain: 0.3, layout: "run", size: Object.freeze([0.24, 0.12]), axis: "x", tones: tones([0x7d7375, 0.5], [0x6e6466, 0.3], [0x8c8283, 0.2]), joint: Object.freeze({ color: 0x554d50, width: 0.01, sharp: 0.4 }) }),
  hostelWalk: pattern({ stain: 0.35, layout: "herring", size: Object.freeze([0.24, 0.12]), tones: tones([0xb58f84, 0.5], [0xa27d73, 0.3], [0xc5a095, 0.2]), joint: Object.freeze({ color: 0x755f58, width: 0.01, sharp: 0.5 }) }),
  plazaRed: pattern({ stain: 0.45, layout: "grid", size: Object.freeze([0.4, 0.2]), tones: tones([0xcf5f47, 0.5], [0xbb4e39, 0.3], [0xdb7056, 0.2]), joint: Object.freeze({ color: 0xdcb9aa, width: 0.012, sharp: 0.4 }), band: Object.freeze({ every: 3.3, width: 0.5, color: 0xa59d92, axes: Object.freeze([1, 1]) }) }),
  courtAsphalt: pattern({ stain: 0.5, layout: "grid", size: Object.freeze([4, 4]), cracks: CRACKS, tones: tones([0x63625d, 0.5], [0x5a5954, 0.3], [0x6c6b65, 0.2]), joint: Object.freeze({ color: 0x5f5e59, width: 0.002 }) }),
  ...EAST_FLOOR_KINDS,
});

// 依序套用，後面的蓋掉前面的；only 限定只套在底層地面（ground）、人字磚步道（paving）或停車場面（lot，停車場只吃寫明 lot 的區）；範圍是照街景與平面圖估的（推測）。
export const CAMPUS_FLOORS = Object.freeze({
  fengchia: Object.freeze({
    // 見 docs/技術規範.md 第 9 節第 130 條「步道被草蓋掉」：草地有深度偏移（−1），斜看時蓋過高 1 公分的步道；步道偏移比草多一級。
    pavingOffset: -2,
    zones: Object.freeze([
      Object.freeze({ kind: "greyRun", rect: rect(-270, -108, 92, 300), only: "ground" }),
      Object.freeze({ kind: "strips", rect: rect(92, -110, 260, 240) }),
      Object.freeze({ kind: "lakeTile", rect: rect(-265, -100, -185, 15) }),
      Object.freeze({ kind: "lakeTile", rect: rect(-200, -62, -100, -28) }),
      Object.freeze({ kind: "lakeTile", rect: rect(-218, -105, -110, -80) }),
      // 見 docs/技術規範.md 第 9 節第 196 條「廣場」。
      Object.freeze({ kind: "courtGrey", rect: rect(-276, -50, -259.4, 12.5) }),
      Object.freeze({ kind: "planks", rect: rect(-262, -35.7, -245, -30.7) }),
      Object.freeze({ kind: "bands", rect: rect(-193, 105, -88, 150) }),
      Object.freeze({ kind: "greyHerring", rect: rect(-259, 205, -108, 258) }),
      Object.freeze({ kind: "greyHerring", rect: rect(-240, 142, -173, 205) }),
      Object.freeze({ kind: "redPlaid", rect: rect(-231.25, 226.6, -181.25, 234.6) }),
      Object.freeze({ kind: "libGrey", rect: rect(-92, 202.8, 8, 292) }),
      Object.freeze({ kind: "libGrey", rect: rect(-50, 292, -34, 308) }),
      // 見 docs/技術規範.md 第 9 節第 175 條「人言台階前地面」：B73 鏡頭前（台階西側到花台南面）整片是灰紫色磚，原本只鋪到 x −62。
      Object.freeze({ kind: "yardGrey", rect: rect(-88, 202.8, -44.4, 222) }),
      // 見 docs/技術規範.md 第 9 節第 175 條「人言前廣場」：台階前一塊淺紅方磚（B73）。
      Object.freeze({ kind: "yardPink", rect: rect(-60, 202.8, -44.6, 208.4) }),
      Object.freeze({ kind: "purpleHerring", rect: rect(-108.5, 245.5, -62.5, 267.8) }),
      Object.freeze({ kind: "redPaverFine", rect: rect(-15, 133, 92, 156) }),
      Object.freeze({ kind: "strips", rect: rect(60, 30, 108, 205) }),
      Object.freeze({ kind: "eastTile", rect: rect(88, 235, 124, 305) }),
      Object.freeze({ kind: "libLight", rect: rect(1, 214, 19.5, 284) }),
      Object.freeze({ kind: "lawnWalk", rect: rect(-196, 20, -92, 108), only: "paving" }),
      Object.freeze({ kind: "lotPaver", rect: rect(-10, 137, 89, 160), only: "lot" }),
      Object.freeze({ kind: "redPaverFine", rect: rect(-266, 273, -180, 303), only: "lot" }),
      // 見 docs/技術規範.md 第 9 節第 159 條「地下停車場入口」：文華南端車道口是灰色水泥坡道，原本像柏油上貼一塊紅磚。
      Object.freeze({ kind: "lotPaver", rect: rect(-271, 12.5, -255, 21), only: "paving" }),
      // 見 docs/技術規範.md 第 9 節第 177 條「第三輪」：育樂館西側步道照片是灰磚，原本是紅磚。
      Object.freeze({ kind: "lotPaver", rect: rect(-274, 24, -257, 106), only: "paving" }),
      Object.freeze({ kind: "laneBrick", rect: rect(-22, 146, 93, 153.5), only: "road" }),
      // 見 docs/技術規範.md 第 9 節第 175 條「人言北面車道」：B22 網球場圍網到人言北面花台之間整條是柏油，原本車道兩側是灰磚。
      Object.freeze({ kind: "courtAsphalt", rect: rect(-90, 103.9, -24, 116.5) }),
      Object.freeze({ kind: "courtAsphalt", rect: rect(-90, 103.9, -24, 116.5), only: "road" }),
      // 見 docs/技術規範.md 第 9 節第 183 條「第二輪：步道」：B54 步道是灰石板、兩側紅磚收邊。
      Object.freeze({ kind: "redPaver", rect: rect(-157.1, 22.5, -154.5, 38) }),
      Object.freeze({ kind: "pathStone", rect: rect(-156.95, 22.5, -154.65, 38) }),
      // 見 docs/技術規範.md 第 9 節第 188 條「樓前與步道」。
      ...ARCH_LANG_GROUNDS.floors,
      // 見 docs/技術規範.md 第 9 節第 189 條「地面」。
      ...ENG_GROUNDS.strips.map(({ kind, rect: area }) => Object.freeze({ kind, rect: area, turn: ENG_TURN })),
      ...ADMIN_GROUNDS.paveZones.map((area) => Object.freeze({ kind: "adminBrick", rect: area })),
      // 見 docs/技術規範.md 第 9 節第 193 條「巷道」。
      ...SCI_ALLEY.zones,
      // 見 docs/技術規範.md 第 9 節第 194 條「廣場」。
      ...GONG_GROUNDS.floors,
      // 見 docs/技術規範.md 第 9 節第 191 條「地面」。
      ...TWIN_GROUNDS.paveZones.flatMap((area) => [Object.freeze({ kind: "courtWalk", rect: area }), Object.freeze({ kind: "courtWalk", rect: area, only: "road" })]),
      Object.freeze({ kind: "grassPaver", rect: rect(-10, 137, 89, 149), only: "lot" }),
      ...FIELD_GROUNDS.floors,
      // 見 docs/技術規範.md 第 9 節第 199 條「鋪面」。
      ...LAWN_PARK.zones,
      // 見 docs/技術規範.md 第 9 節第 204 條「地面」。
      ...EAST_FLOORS,
    ]),
    fade: Object.freeze({ tone: Object.freeze([25, 90]), joint: 0.6 }),
    stainMeters: Object.freeze([9, 2.3]),
    // 見 docs/技術規範.md 第 9 節第 121 條「鋪面中遠距離」：大尺度明暗兩層（公尺、深度）。
    mottle: Object.freeze([Object.freeze({ meters: 38, depth: 0.9 }), Object.freeze({ meters: 13, depth: 0.3 })]),
    grainMeters: 1.7,
    grainMean: 0.42,
    albedo: 0.21,
    roughness: 0.9,
    grainTexture: "white_stucco_02",
    lotPaints: Object.freeze([rect(-188.1, 279.8, -183.1, 284.9), rect(-188.0, 290.8, -183.0, 295.9), rect(-8.2, 141.7, -3.1, 146.7)].map((area) => Object.freeze({ rect: area, fill: 0x1d5fc4, border: 0x2a6fd6, width: 0.12, share: 0.6 }))),
    lotPatches: Object.freeze({ cell: Object.freeze([5.2, 2.6]), share: 0.18, fill: Object.freeze([0.45, 0.9]), tone: 0.8, seam: Object.freeze({ width: 0.03, tone: 0.62 }) }),
  }),
  // 見 docs/技術規範.md 第 9 節第 155 條「花中校內鋪面」：五塊中庭各自一種鋪面（推測，無街景）。
  meilun: Object.freeze({
    zones: Object.freeze([
      Object.freeze({ kind: "greyRun", rect: rect(150, -168, 188, -132) }),
      Object.freeze({ kind: "slabMix", rect: rect(118, -200, 150, -168) }),
      Object.freeze({ kind: "redPaver", rect: rect(150, -282, 178, -255) }),
      Object.freeze({ kind: "eastTile", rect: rect(170, -312, 200, -286) }),
      Object.freeze({ kind: "libGrey", rect: rect(84, -245, 104, -222) }),
      // 見 docs/技術規範.md 第 9 節第 157 條「北中庭地面」。
      Object.freeze({ kind: "courtAsphalt", rect: rect(168, -240, 200, -206) }),
    ]),
    fade: Object.freeze({ tone: Object.freeze([25, 90]), joint: 0.6 }),
    stainMeters: Object.freeze([9, 2.3]),
    mottle: Object.freeze([Object.freeze({ meters: 38, depth: 0.9 }), Object.freeze({ meters: 13, depth: 0.3 })]),
    grainMeters: 1.7,
    grainMean: 0.42,
    albedo: 0.21,
    roughness: 0.9,
    grainTexture: "white_stucco_02",
  }),
});

// 見 docs/技術規範.md 第 9 節第 85、89 條：水湳校區那一大塊草地只留這些長方形，挖掉的是資電館東側與共善樓北側的灰磚廣場（照 sv/ 街景 B08、B56、A46～A48 目測，範圍是推測）。
export const LAWN_CUTS = Object.freeze({
  fengchia: Object.freeze([
    Object.freeze({
      name: "逢甲大學水湳校區",
      keep: GONG_GROUNDS.lawnKeep,
    }),
    ...LAWN_PARK.lawnCuts,
    Object.freeze({ name: "學思園", keep: Object.freeze([rect(-201, -80.5, -111, -53.5)]) }),
  ]),
});

// 見 docs/技術規範.md 第 9 節第 156 條「資電北面圓筒前」：B07 圓筒前是草地與木桌椅，不是停車場；OSM 資電北側那條停車帶東半（x 44 以東）截掉、補一塊草地（範圍推測）。
const spot = (x, z) => Object.freeze([x, z]);
export const FENGCHIA_AREA_EDITS = Object.freeze([
  // 見 docs/技術規範.md 第 9 節第 186 條「樓前」：停車帶再往西退到 x 10，讓出側翼前的格柵綠牆、花缽與斑馬線。
  Object.freeze({ at: spot(87.1, 156.1), with: Object.freeze([]) }),
  Object.freeze({ at: spot(87.1, 152.4), with: Object.freeze([]) }),
  Object.freeze({ at: spot(32.8, 157.2), with: Object.freeze([spot(10, 157.7)]) }),
  Object.freeze({ at: spot(33.3, 153.4), with: Object.freeze([spot(10, 153.8)]) }),
  // 見 docs/技術規範.md 第 9 節第 196 條「南端」：地下停車場坡道口不是停車格，收成一條縫就不會停車。
  ...[[-269.7, 18.1], [-265.8, 17.9], [-263.9, 17.8]].map(([x, z]) => Object.freeze({ at: spot(x, z), with: Object.freeze([spot(x, 13)]) })),
]);
export const FENGCHIA_EXTRA_AREAS = Object.freeze([
  Object.freeze({ kind: "lawn", name: "資電北圓筒前草地", ring: Object.freeze([spot(44.6, 153.2), spot(44.6, 158.2), spot(83.2, 157.5), spot(83.2, 152.4)]), bare: true }),
  ...ZQ_GROUNDS.lawns.map(({ name, ring }) => Object.freeze({ kind: "lawn", name, ring, bare: true })),
  ...ADMIN_GROUNDS.lawns.map(({ name, ring }) => Object.freeze({ kind: "lawn", name, ring, bare: true })),
  ...ARCH_LANG_GROUNDS.lawns.map(({ name, ring }) => Object.freeze({ kind: "lawn", name, ring, bare: true })),
  ...GYM_LAWNS,
  ...TWIN_GROUNDS.lawns.map(({ name, ring }) => Object.freeze({ kind: "lawn", name, ring, bare: true })),
  ...EECS_GROUNDS.lawns.map(({ name, ring }) => Object.freeze({ kind: "lawn", name, ring, bare: true })),
  ...SCI_ALLEY.lawns.map(({ name, ring }) => Object.freeze({ kind: "lawn", name, ring, bare: true })),
  ...ENG_GROUNDS.lawns.map((area) => Object.freeze({ ...area, bare: true })),
  ...GONG_GROUNDS.lawns.map(({ name, ring }) => Object.freeze({ kind: "lawn", name, ring, bare: true })),
  ...GUEST_HOUSE.lawns.map((area) => Object.freeze({ ...area, bare: true })),
  ...FIELD_GROUNDS.lawns,
  ...LAWN_PARK.lawns.map(({ name, ring }) => Object.freeze({ kind: "lawn", name, ring, bare: true })),
  ...EAST_LAWNS,
]);

// 見 docs/技術規範.md 第 9 節第 85 條：逢甲球場比預設更舊（褪色、鞋印磨損加深），數值是照街景 B26、G16 目測（推測）；第 113 條：褪色深度照 B26 量測調淺（球場綠的飽和度原本只有照片三成）；第 121 條再調淺。
export const COURT_WEAR = Object.freeze({
  fengchia: Object.freeze({
    fade: Object.freeze({ meters: 7, from: 0.38, to: 0.75, depth: 0.12, lift: 1.3 }),
    // 見 docs/技術規範.md 第 9 節第 123 條「球場綠」。
    sheen: Object.freeze({ roughness: 1, envMapIntensity: 0.35 }),
    scuff: Object.freeze({ meters: 0.3, broadMeters: 1.1, zoneMeters: 5, from: 0.55, to: 0.78, depth: 0.16 }),
  }),
});
