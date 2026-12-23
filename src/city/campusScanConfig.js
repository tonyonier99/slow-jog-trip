// 規則見 docs/技術規範.md 第 9 節第 216 條（校內牆面、地磚的掃描面材與雨痕；CITY.campusScan 沒設的地點照舊）。
import { CITY } from "./cityConfig.js";
import { NEAR } from "./nearSurfaceConfig.js";
import { SCI_COLORS } from "./sciAeroConfig.js";

const f = Object.freeze;

// 磚縫照橫、直兩個方向各自的像素寬度算（各畫質都用）。
export const CAMPUS_LINES = Boolean(CITY.campusScan);
// 掃描面材疊（只有精緻、極致）。
export const CAMPUS_SCANNED = CAMPUS_LINES && NEAR.on;

// 貼圖疊由 tools/build_campus_surfaces.py 產生，由上往下的順序就是 layer；meters 是一格鋪幾公尺，tone 是明暗、depth 是凹凸。
export const CAMPUS_SCAN = f({
  art: f({ color: "assets/surfaces/campus_512.jpg", mask: null, size: 512, layers: 8 }),
  faces: f({
    grain: f({ layer: 0, meters: 0.8, tone: NEAR.wall.tone, depth: NEAR.wall.depth }),
    wash: f({ layer: 1, meters: 0.95, tone: 0.62, depth: 0.75 }),
    paint: f({ layer: 2, meters: 1.7, tone: 0.8, depth: 0.5 }),
    form: f({ layer: 3, meters: 0.9, tone: 0.9, depth: 0.6 }),
    paver: f({ layer: 4, meters: 0.7, tone: 0.75, depth: 0.9 }),
    granite: f({ layer: 5, meters: 0.55, tone: 0.45, depth: 0.45 }),
  }),
  leak: 6,
  soil: 7,
  // 近黑的反光玻璃：看不到室內（see），一片片深淺差一點，每 every 公尺一道細橫框。
  darkPane: f({ tones: SCI_COLORS.dark, see: 0.06, tone: f([1.9, 2.7]), mirror: 1, panel: f([2.4, 0.9]), bar: 0.012, barColor: 0x59615f }),
  // 一個像素涵蓋幾公尺時面材淡掉。
  fade: f([0.012, 0.06]),
  // 牆：streak 是雨痕深度、reach 是從樓層線往下多長、foot 是牆腳濺泥的高度。
  wall: f({ broad: 0.7, fine: 0.35, streak: 0.5, reach: 1.5, run: 0.4, dirt: 0x77705f, foot: 0.55, footShare: 0.5, footColor: 0x8a8272 }),
  paver: f({ bevel: 0.008, groove: 1.1, tilt: 0.034, soot: 0.16, reach: 0.02, seam: 0.92, wobble: f([-0.0025, 0.003]), spread: f([0.84, 1.13]), soil: 0.85, moss: 0x4b4f39, mossFrom: f([0.51, 0.6]), mossShare: 0.6, stone: 0.28 }),
});
