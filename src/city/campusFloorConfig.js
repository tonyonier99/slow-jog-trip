// 規則見 docs/技術規範.md 第 9 節第 82 條（校內地面分區鋪面）；第 113 條：redGrid 照 B35「淺紅方格＋深紅分隔線」調亮；slabMix 深色格調淺、bands／libGrey／purpleHerring／greyRun 加污漬、鋪面區粗糙度統一（roughness）、lawnWalk 西緣外推（巡查 P01、P02、P10、P14、P18、P21、P30、P32、P38）。
import { EECS_GROUNDS } from "./eecsGroundsConfig.js";
const rect = (west, north, east, south) => Object.freeze([west, north, east, south]);
const tones = (...items) => Object.freeze(items.map(([color, share]) => Object.freeze({ color, share })));
const CRACKS = Object.freeze({ meters: 3.2, keep: 0.45, depth: 0.7, color: 0x3a3733 });
// 見 docs/技術規範.md 第 9 節第 156 條「鋪面裂縫像電線」：逢甲東側車道與停車場的裂縫又長又平滑，像地上拖著電線；改細碎、淡一點。
const FINE_CRACKS = Object.freeze({ ...CRACKS, meters: 1.1, keep: 0.3, depth: 0.32 });
const pattern = (spec) => Object.freeze({ grain: 0.9, stain: 0.3, joint: Object.freeze({ color: 0x5f5d59, width: 0.008 }), ...spec });

export const FLOOR_KINDS = Object.freeze({
  greyRun: pattern({ stain: 0.45, layout: "run", size: Object.freeze([0.3, 0.15]), axis: "x", tones: tones([0x9e9d98, 0.55], [0x8b8a86, 0.3], [0xb3b1ab, 0.15]) }),
  // 見 docs/技術規範.md 第 9 節第 151 條「學思樓前石板污漬」：理學西側到學思樓一帶大石板滿是深色水漬斑，污漬 0.3 → 0.12。
  slabMix: pattern({ stain: 0.12, layout: "grid", size: Object.freeze([0.6, 0.6]), tones: tones([0xbdbcb6, 0.5], [0xaeada7, 0.4], [0x9d9c96, 0.1]), joint: Object.freeze({ color: 0x77756f, width: 0.006 }) }),
  // 見 docs/技術規範.md 第 9 節第 151 條「木棧板」：原本灰褐、縫細到看不出是木板；改成暖褐木色、板長 1.8、縫寬 8 公釐深色（推測）。
  planks: pattern({ grain: 1.1, layout: "run", size: Object.freeze([1.8, 0.14]), axis: "x", tones: tones([0x9a7656, 0.45], [0x86654a, 0.35], [0xab8766, 0.2]), joint: Object.freeze({ color: 0x3a2f27, width: 0.008 }) }),
  bands: pattern({ stain: 0.6, layout: "grid", size: Object.freeze([0.6, 0.6]), tones: tones([0xaaa9a3, 0.6], [0x9d9c96, 0.4]), band: Object.freeze({ every: 9.6, width: 1.2, color: 0xdcc78c, axes: Object.freeze([1, 0]) }) }),
  redGrid: pattern({ layout: "grid", size: Object.freeze([0.3, 0.3]), tones: tones([0xdba091, 0.5], [0xcf9384, 0.35], [0xe4ae9f, 0.15]), joint: Object.freeze({ color: 0x9a6a5e, width: 0.006 }), band: Object.freeze({ every: 3.0, width: 0.3, color: 0xa65a4b, axes: Object.freeze([1, 1]) }) }),
  checker: pattern({ layout: "herring", size: Object.freeze([0.2, 0.1]), tones: tones([0x8f8480, 0.6], [0x7f7470, 0.4]), checker: Object.freeze({ cell: 1.5, border: 0.3, colors: Object.freeze([0xa44a44, 0xd59a92]) }) }),
  purpleHerring: pattern({ stain: 0.5, layout: "herring", size: Object.freeze([0.2, 0.1]), tones: tones([0x958784, 0.5], [0x857774, 0.35], [0xa39794, 0.15]) }),
  libGrey: pattern({ stain: 0.55, layout: "herring", size: Object.freeze([0.2, 0.1]), tones: tones([0x9a9995, 0.55], [0x878683, 0.45]), field: Object.freeze({ cell: 6, dark: 0.78 }) }),
  redPaver: pattern({ layout: "herring", size: Object.freeze([0.2, 0.1]), cracks: CRACKS, tones: tones([0x9c5848, 0.5], [0x8a4b3e, 0.3], [0xae6a57, 0.2]) }),
  redPaverFine: pattern({ layout: "herring", size: Object.freeze([0.2, 0.1]), cracks: FINE_CRACKS, tones: tones([0x9c5848, 0.5], [0x8a4b3e, 0.3], [0xae6a57, 0.2]) }),
  // 見 docs/技術規範.md 第 9 節第 145 條「鋪面重複感」：共善樓西側大片長條磚四色明暗差太大，遠看一格一格跳；收窄到兩成內。
  strips: pattern({ layout: "run", size: Object.freeze([0.6, 0.15]), axis: "z", tones: tones([0xa7a6a1, 0.35], [0x9a9994, 0.3], [0x8e8d89, 0.15], [0xb3b2ad, 0.2]) }),
  // 見 docs/技術規範.md 第 9 節第 156 條「紅磚車道灰條」：橫向分隔帶原本是灰色、像一條柏油，改深紅磚收邊。
  laneBrick: pattern({ layout: "run", size: Object.freeze([0.2, 0.1]), axis: "x", cracks: FINE_CRACKS, stain: 0.45, tones: tones([0x9a5546, 0.5], [0x87493c, 0.3], [0xa9624f, 0.2]), band: Object.freeze({ every: 6, width: 0.2, color: 0x6b3b31, axes: Object.freeze([1, 0]) }) }),
  lotPaver: pattern({ layout: "herring", size: Object.freeze([0.2, 0.1]), stain: 0.5, cracks: FINE_CRACKS, tones: tones([0x8d8b85, 0.5], [0x7a7873, 0.3], [0x9e9c96, 0.2]) }),
  libLight: pattern({ layout: "herring", size: Object.freeze([0.2, 0.1]), tones: tones([0xb6b4ae, 0.5], [0xa4a29d, 0.35], [0xc6c4be, 0.15]) }),
  lawnWalk: pattern({ layout: "run", size: Object.freeze([0.2, 0.1]), axis: "z", tones: tones([0xa04f3f, 0.5], [0x8e4537, 0.3], [0xb2604c, 0.2]), band: Object.freeze({ every: 4.8, width: 0.3, color: 0xc98a74, axes: Object.freeze([0, 1]) }) }),
  eastTile: pattern({ layout: "grid", size: Object.freeze([0.3, 0.3]), tones: tones([0xc6c5bf, 0.6], [0xb8b7b1, 0.4]), joint: Object.freeze({ color: 0x8d8b85, width: 0.005 }) }),
  // 見 docs/技術規範.md 第 9 節第 183 條「第二輪：步道」。
  pathStone: pattern({ stain: 0.55, layout: "grid", size: Object.freeze([0.75, 0.5]), tones: tones([0x8b8d8a, 0.5], [0x7c7e7b, 0.35], [0x9d9f9b, 0.15]), joint: Object.freeze({ color: 0x5b5c58, width: 0.012 }) }),
  // 見 docs/技術規範.md 第 9 節第 157 條「北中庭地面」。
  courtAsphalt: pattern({ stain: 0.5, layout: "grid", size: Object.freeze([4, 4]), cracks: CRACKS, tones: tones([0x63625d, 0.5], [0x5a5954, 0.3], [0x6c6b65, 0.2]), joint: Object.freeze({ color: 0x5f5e59, width: 0.002 }) }),
});

// 依序套用，後面的蓋掉前面的；only 限定只套在底層地面（ground）、人字磚步道（paving）或停車場面（lot，停車場只吃寫明 lot 的區）；範圍是照街景與平面圖估的（推測）。
export const CAMPUS_FLOORS = Object.freeze({
  fengchia: Object.freeze({
    // 見 docs/技術規範.md 第 9 節第 130 條「步道被草蓋掉」：草地有深度偏移（−1），斜看時蓋過高 1 公分的步道；步道偏移比草多一級。
    pavingOffset: -2,
    zones: Object.freeze([
      Object.freeze({ kind: "greyRun", rect: rect(-270, -108, 92, 300), only: "ground" }),
      Object.freeze({ kind: "strips", rect: rect(92, -110, 260, 240) }),
      Object.freeze({ kind: "slabMix", rect: rect(-265, -100, -185, 15) }),
      Object.freeze({ kind: "slabMix", rect: rect(-200, -62, -100, -28) }),
      Object.freeze({ kind: "slabMix", rect: rect(-218, -105, -110, -80) }),
      Object.freeze({ kind: "planks", rect: rect(-263, -43.5, -232, -36.5) }),
      Object.freeze({ kind: "bands", rect: rect(-193, 105, -88, 150) }),
      Object.freeze({ kind: "purpleHerring", rect: rect(-250, 205, -150, 258) }),
      Object.freeze({ kind: "checker", rect: rect(-250, 213, -108, 250) }),
      Object.freeze({ kind: "redGrid", rect: rect(-84, 142, -22, 206) }),
      Object.freeze({ kind: "libGrey", rect: rect(-92, 206, 8, 292) }),
      Object.freeze({ kind: "libGrey", rect: rect(-50, 292, -34, 308) }),
      // 見 docs/技術規範.md 第 9 節第 175 條「人言台階前地面」：B73 鏡頭前（台階西側到花台南面）整片是灰紫色磚，原本只鋪到 x −62。
      Object.freeze({ kind: "purpleHerring", rect: rect(-86, 205, -45, 222) }),
      // 見 docs/技術規範.md 第 9 節第 175 條「人言前廣場」：台階前一塊淺紅方磚（B73）。
      Object.freeze({ kind: "redGrid", rect: rect(-61, 206, -48.6, 211.5) }),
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
      // 見 docs/技術規範.md 第 9 節第 183 條「第二輪：步道」：B54 步道是灰石板、兩側紅磚收邊。
      Object.freeze({ kind: "redPaver", rect: rect(-157.1, 22.5, -154.5, 38) }),
      Object.freeze({ kind: "pathStone", rect: rect(-156.95, 22.5, -154.65, 38) }),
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
      keep: Object.freeze([rect(107, -109, 253, 40), rect(107, 40, 130, 85), rect(107, 85, 253, 135), rect(150, 135, 253, 200), rect(107, 200, 253, 238)]),
    }),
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
]);
export const FENGCHIA_EXTRA_AREAS = Object.freeze([
  Object.freeze({ kind: "lawn", name: "資電北圓筒前草地", ring: Object.freeze([spot(44.6, 153.2), spot(44.6, 158.2), spot(83.2, 157.5), spot(83.2, 152.4)]), bare: true }),
  ...EECS_GROUNDS.lawns.map(({ name, ring }) => Object.freeze({ kind: "lawn", name, ring, bare: true })),
]);

// 見 docs/技術規範.md 第 9 節第 85 條：逢甲球場比預設更舊（褪色、鞋印磨損加深），數值是照街景 B26、G16 目測（推測）；第 113 條：褪色深度照 B26 量測調淺（球場綠的飽和度原本只有照片三成）；第 121 條再調淺。
export const COURT_WEAR = Object.freeze({
  fengchia: Object.freeze({
    fade: Object.freeze({ meters: 7, from: 0.38, to: 0.75, depth: 0.12, lift: 1.3 }),
    // 見 docs/技術規範.md 第 9 節第 123 條「球場綠」。
    sheen: Object.freeze({ roughness: 1, envMapIntensity: 0.35 }),
    scuff: Object.freeze({ meters: 0.3, broadMeters: 1.1, zoneMeters: 5, from: 0.55, to: 0.78, depth: 0.5 }),
  }),
});
