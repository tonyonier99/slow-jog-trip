// 規則見 docs/技術規範.md 第 9 節第 210 條（近看的牆面與鋪面）。
import { QUALITY } from "../quality.js";

export const NEAR = Object.freeze({
  on: QUALITY.id === "high",
  url: "assets/near/grain.jpg",
  meters: 0.8,
  fade: Object.freeze([0.004, 0.022]),
  // tone 是明暗、depth 是凹凸；wall 給牆與零件，paver 給地磚，glaze 給磁磚面。
  wall: Object.freeze({ tone: 0.2, depth: 0.3 }),
  paver: Object.freeze({ tone: 0.42, depth: 0.55, bevel: 0.007, groove: 0.85, tilt: 0.022, soot: 0.26, reach: 0.018, seam: 0.72, rough: Object.freeze([0.82, 0.97]) }),
  glaze: Object.freeze({ tone: 0.08, depth: 0.06, bevel: 0.0035, groove: 0.7, tilt: 0.03, rough: Object.freeze([0.3, 0.55]), jointRough: 0.95 }),
  // 大於這個邊長（公尺）的分割當成洗石子或清水模，不當磁磚。
  glazedBelow: 0.4,
  // 牆面深淺與雨痕：broad 是大塊明暗、streak 是雨痕深度、run 是雨痕從哪裡開始出現。
  age: Object.freeze({ broad: 0.16, streak: 0.55, run: Object.freeze([0.55, 0.85]), dirt: 0x8d877b }),
  // 油漆面把粗粉刷貼圖收掉多少；stucco 是那張貼圖的平均亮度（線性）。
  rest: Object.freeze({ plain: 0.7, stucco: 0.42 }),
  // 場地材質（venueKitConfig.js 的 VENUE_LOOK）裡要疊細顆粒的水泥、粉刷、磚，與看得到房間的玻璃。
  venue: Object.freeze({
    grained: Object.freeze(["concrete", "terrace", "terraceShade", "roof", "lattice", "beige", "white", "wallWhite", "wallGrey", "slab", "column", "whitewash", "whiteBrick", "brick", "brickRed", "drumRed", "columnGrey", "roofWhite", "pinkColumn", "facadeTile", "facadeCream", "renyanGranite", "towerCream", "rock", "stone", "blueStep", "skinBrick", "skinPodium", "skinCream", "skinStained"]),
    glazed: Object.freeze(["window", "glassDoor", "windowBand", "glassDark", "glassBlue", "glassGrey"]),
  }),
  // 零件圖集的粉刷、水泥格原本的粗凹凸留多少。
  coarse: 0.35,
});
