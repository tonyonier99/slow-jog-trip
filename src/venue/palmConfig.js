import { CIVIL_HALL } from "./civilHallConfig.js";

const CIVIL_PALMS = CIVIL_HALL.palms;

// 見 docs/技術規範.md 第 9 節第 192 條「北面」：體育館北側人行道的蒲葵列（位置、棵數由 A38、A39 反推）。
export const GYM_PALMS = Object.freeze({ from: Object.freeze([-87.8, -108.3]), to: Object.freeze([0.4, -108.9]), count: 22, scale: 0.55 });

// 出處：docs/技術規範.md 第 9 節第 12 條（美崙椰子樹）。
const f = Object.freeze;

// 見 docs/技術規範.md 第 9 節第 173 條「193 縣道椰子樹幹」：框到的扇葉棕櫚樹幹、樹冠另外設；沒框到照舊。顏色是乘在掃描圖上的倍率（第 213 條）。
export const FAN_ZONES = f({
  // 見 docs/技術規範.md 第 9 節第 178 條「第二輪」：A26 步道邊的矮蒲葵，幹短、葉深綠。
  fengchia: f([
    f({
      clip: f([-262, -32, -222, -28]),
      lean: f([0, 0.25]),
      bow: f([0, 0]),
      nearOnly: true,
      radii: f({ base: 0.3, foot: 0.2, mid: 0.15, top: 0.14 }),
      crown: f({ leaves: 20, petiole: f([0.75, 1.1]), fan: f([0.8, 1.05]) }),
      skirt: f({ leaves: 3 }),
    }),
    f({
      clip: f([-90, -110, 46, -90]),
      lean: f([0, 0.3]),
      bow: f([0, 0.08]),
      radii: f({ base: 0.21, foot: 0.05, mid: 0.15, top: 0.17 }),
      crown: f({ leaves: 24, petiole: f([0.9, 1.35]), fan: f([1.05, 1.4]) }),
      // 見 docs/技術規範.md 第 9 節第 228 條「蒲葵枯葉裙」。
      skirt: f({ leaves: 6 }),
      skirtLook: f({ leaves: 6, lowLeaves: 2, drop: 0.15, elevationDeg: f([-40, -82]), petiole: f([0.5, 0.85]), fan: f([0.9, 1.25]), young: f([0.66, 0.64, 0.7]), old: f([0.42, 0.41, 0.46]), close: 0.7 }),
      low: f({ leaves: 13, skirt: 2 }),
    }),
  ]),
  meilun: f([
    // 見 docs/技術規範.md 第 9 節第 171 條「第三輪：蒲葵」（H03～H05、H12、H13：幹細長、樹冠小而疏、深綠）。
    f({
      clip: f([135, -270, 325, -56]),
      lean: f([0.05, 0.7]),
      bow: f([0, 0.12]),
      radii: f({ base: 0.24, foot: 0.05, mid: 0.14, top: 0.12 }),
      bark: f({ tint: f([1.0, 1.0, 1.0]), mottle: 0.2, footShade: f([0.08, 0.3]) }),
      crown: f({ leaves: 22, petiole: f([0.75, 1.2]), fan: f([0.95, 1.25]) }),
      skirt: f({ leaves: 5 }),
      low: f({ leaves: 13, skirt: 1 }),
    }),
    f({
      clip: f([-25, -55, 135, 130]),
      lean: f([0.2, 1.1]),
      bow: f([0.1, 0.32]),
      radii: f({ base: 0.27, foot: 0.06, mid: 0.15, top: 0.13 }),
      bark: f({ tint: f([0.95, 0.95, 0.95]), mottle: 0.22, footShade: f([0.1, 0.35]) }),
      crown: f({ petiole: f([1.0, 1.65]), fan: f([1.2, 1.6]) }),
    }),
  ]),
});

// 規則見 docs/技術規範.md 第 9 節第 105 條：枯葉裙的片數與大小；沒列的場地用 FAN_PALM.skirt。
export const FAN_SKIRT = f({ meilun: f({ leaves: 10, lowLeaves: 4 }) });

export const FAN_PALM = f({
  trunk: f({ height: f([10, 14]), base: 0.32, foot: 0.08, mid: 0.2, top: 0.18, lean: f([0, 0.5]) }),
  bark: f({ tint: f([1.05, 1.02, 1]), mottle: 0.15, footShade: f([0.08, 0.3]) }),
  boot: f({ length: 0.9, radius: 0.24, tint: f([0.62, 0.5, 0.38]) }),
  // hang：裂片走到每一圈時往正下方偏多少；ragged：每條射線垂多少的差異；rollDeg：整片繞葉柄轉多少；close：葉面收攏（1 是全張開）；shade：靠樹心與葉尖的明暗。
  crown: f({
    leaves: 30,
    petiole: f([0.8, 1.35]),
    fan: f([0.95, 1.3]),
    elevationDeg: f([74, -54]),
    young: f([0.7, 0.7, 0.84]),
    old: f([0.84, 0.74, 0.7]),
    jitter: 0.3,
    petioleWidth: 0.05,
    petioleBow: 0.07,
    stack: 0.5,
    cup: 0.22,
    ragged: 1.1,
    rollDeg: f([-32, 32]),
    close: 1,
    shade: f([0.6, 1.1]),
  }),
  skirt: f({ leaves: 4, lowLeaves: 1, drop: 0.35, elevationDeg: f([-58, -84]), petiole: f([0.3, 0.6]), fan: f([0.75, 1.05]), young: f([0.8, 0.84, 0.95]), old: f([0.42, 0.42, 0.46]), jitter: 0.4, close: 0.6 }),
  // 近、遠、流暢三級：葉片位置與大小都一樣，只差每片切幾格。
  levels: f({
    near: f({ sectors: 12, radii: f([0.4, 0.66, 0.86, 1.06]), hang: f([0.14, 0.5, 0.85, 0.97]), stalkSides: 3, stalkRings: 2, sides: 10, rings: 7 }),
    far: f({ sectors: 5, radii: f([0.5, 1.08]), hang: f([0.2, 0.84]), stalkSides: 2, stalkRings: 1, sides: 5, rings: 3 }),
    low: f({ sectors: 5, radii: f([0.5, 1.08]), hang: f([0.2, 0.84]), stalkSides: 2, stalkRings: 1, sides: 6, rings: 4, most: 16 }),
  }),
});

// 出處：docs/技術規範.md 第 9 節第 57 條（海岸路邊的椰子樹）。
// 大王椰子的小葉朝好幾個方向長（planes），側看才不是一張平紙，見第 156 條「大王椰子紙片」與第 213 條。
const ROYAL_LEVELS = f({ near: f({ planes: f([35, -25]), cells: 2 }), far: f({ planes: f([35, -25]), cells: 1 }), low: f({ planes: f([10]) }) });
const ROYAL_BARK = f({ tint: f([1.35, 1.36, 1.38]), mottle: 0.1, footShade: f([0.05, 0.25]) });
export const COCONUT_PALM = f({
  trunk: f({ height: f([8, 12.5]), base: 0.26, foot: 0.06, mid: 0.17, top: 0.14, lean: f([1.2, 4.2]), bark: f({ tint: f([1, 0.98, 0.95]), mottle: 0.14, footShade: f([0.08, 0.3]) }) }),
  crown: f({
    fronds: 20,
    length: f([4.2, 5.6]),
    elevationDeg: f([64, -26]),
    droop: 0.55,
    hang: 0.7,
    planes: f([12]),
    young: f([0.68, 0.78, 0.66]),
    old: f([0.95, 0.88, 0.6]),
    shade: f([0.55, 1.1]),
    deadTint: f([0.72, 0.74, 0.78]),
    jitter: 0.25,
    rachis: 0.055,
    rachisTint: f([1.9, 1.6, 1.1]),
  }),
  // 樹心：葉柄基部之間的棕色纖維。
  heart: f({ length: 0.55, radius: 0.18, tint: f([0.5, 0.42, 0.34]) }),
  nuts: f({ count: 8, radius: 0.12, drop: 0.3, spread: 0.3, sides: 7, tints: f([f([1.6, 1.4, 0.6]), f([1.2, 1.25, 0.7]), f([2.2, 1.4, 0.5])]) }),
  styles: f({
    royal: f({ nuts: false, trunk: f({ height: f([10, 12.5]), base: 0.36, foot: 0.09, mid: 0.24, top: 0.21, lean: f([0, 0.25]), bark: ROYAL_BARK }), shaft: f({ length: 1.6, radius: 0.19, tint: f([1.5, 1.45, 1.1]) }), crown: f({ droop: 0.6, hang: 0.7, elevationDeg: f([72, -20]) }), levels: ROYAL_LEVELS }),
    // 見 docs/技術規範.md 第 9 節第 178 條「第二輪」：B50 土木東北角那棵，樹冠高過屋頂、幹白灰。
    civilRoyal: f({ nuts: false, trunk: f({ height: f([14.6, 15]), base: 0.35, foot: 0.08, mid: 0.24, top: 0.19, lean: f([0, 0.2]), bark: ROYAL_BARK }), shaft: f({ length: 1.7, radius: 0.18, tint: f([1.6, 1.5, 1.15]) }), crown: f({ fronds: 12, length: f([3.4, 4.4]), droop: 0.5, hang: 0.7, elevationDeg: f([72, -12]) }), levels: ROYAL_LEVELS }),
  }),
  levels: f({
    near: f({ segments: 8, cells: 3, rachisRings: 5, sides: 10, rings: 8 }),
    far: f({ segments: 4, cells: 2, rachisRings: 1, sides: 5, rings: 4 }),
    low: f({ fronds: 9, segments: 4, cells: 1, rachisRings: 1, sides: 5, rings: 4 }),
  }),
});

// 規則見 docs/技術規範.md 第 9 節第 70 條。
export const PALM_LOD = Object.freeze({ near: 40, band: 6, margin: 4, refreshStep: 4, shadowReach: 110 });

// 見 docs/技術規範.md 第 9 節第 173 條「193 縣道椰子樹幹」（D09～D14、wall_*、road_north：灰褐、細環紋、基部略粗、微彎）。
const MEILUN_ROAD_TRUNK = f({ base: 0.3, foot: 0.07, mid: 0.17, top: 0.13, bow: f([0.08, 0.35]), bark: f({ tint: f([0.56, 0.54, 0.52]), mottle: 0.2, footShade: f([0.12, 0.3]) }) });

const row = (from, to, count, scale = 1, fullOnly = false, style = null) => Object.freeze({ from: Object.freeze(from), to: Object.freeze(to), count, scale, fullOnly, style });

export const PALM_ROWS = Object.freeze({
  fengchia: Object.freeze({
    // 見 docs/技術規範.md 第 9 節第 118 條「樹」：B53 理學東端、B38 工學館北側廣場的大王椰子（位置照照片推測）；第 121 條把理學東端那排移出建築外框、工學館北側兩棵照 B38 重新校正的機位 (−185, 112) 往西南移近樓前。
    coconut: Object.freeze([row([-162.2, -36.2], [-153.1, -36], 2, 1.4, false, "royal"), row([-149.5, -36.2], [-141.5, -36], 2, 1.4, false, "royal"), row([-96.5, -18.5], [-99.5, -32.5], 3, 1.3, false, "royal"), row([-185.1, 151.4], [-179.9, 149.6], 2, 1.2, false, "civilRoyal"), row([-160, 147.8], [-159, 147.8], 1, 1, false, "civilRoyal"), row(CIVIL_PALMS.royal.from, CIVIL_PALMS.royal.to, 1, 1, false, "civilRoyal")]),
    // 見 docs/技術規範.md 第 9 節第 178 條「第二輪」：A26 步道南側一排矮蒲葵。
    // 見 docs/技術規範.md 第 9 節第 206 條「球場北側」：A40 臨時屋後面一排與創新港牆角兩棵。
    fan: Object.freeze([row(CIVIL_PALMS.fan.from, CIVIL_PALMS.fan.to, CIVIL_PALMS.fan.count, CIVIL_PALMS.fan.scale, true), row([26.5, -91.5], [43, -92], 6, 0.62), row([44.4, -103.4], [43.2, -99.6], 2, 0.62)]),
    jitter: 0.8,
  }),
  meilun: Object.freeze({
    // 海岸路校園側一排大王椰子、公園側椰子往東北延到民權八街口，見 docs/技術規範.md 第 9 節第 160 條「海岸路椰子」。
    coconut: Object.freeze([row([209.4, -122.6], [-15.3, 119.1], 30), row([242.17, -178.56], [242.24, -178.64], 1, 1.05), row([205.38, -142.18], [205.45, -142.25], 1, 0.78)]),
    // 海岸路兩側改高瘦蒲葵、旅館前三棵矮蒲葵，見 docs/技術規範.md 第 9 節第 171 條「第三輪：蒲葵」。
    fan: Object.freeze([row([291.74, -232.15], [246.93, -183.7], 12, 0.66), row([226.99, -163.33], [215.31, -150.7], 3, 0.36), row([-115.2, 49.6], [-52.3, 99.0], 4, 1, true), row([194.49, -129.37], [194.55, -129.44], 1, 0.8), row([189.21, -121.31], [143.72, -72.13], 8, 0.68), row([305.7, -228.09], [207.92, -122.39], 17, 0.72)]),
    // 見 docs/技術規範.md 第 9 節第 157 條「193 縣道椰子樹」。
    jitter: 1.0,
    // 規則見 docs/技術規範.md 第 9 節第 125 條（椰子樹高）；斜度見第 157 條「193 縣道椰子樹」。
    trunk: Object.freeze({ height: Object.freeze([8, 12]), lean: Object.freeze([0.2, 1.3]), base: 0.24, mid: 0.16, top: 0.13 }),
    // 見 docs/技術規範.md 第 9 節第 173 條「193 縣道椰子樹幹」（只框田徑場外 193 縣道那一段）。
    trunkZones: Object.freeze([Object.freeze({ clip: Object.freeze([-25, -55, 135, 130]), trunk: MEILUN_ROAD_TRUNK })]),
    crownVary: Object.freeze({ length: Object.freeze([0.6, 0.85]), droop: Object.freeze([0.38, 0.78]), fronds: Object.freeze([19, 26]), top: Object.freeze([68, 82]), leaf: f({ width: f([0.8, 1.2]), twistDeg: f([-28, 28]), dead: f({ from: 0.86, share: 0.5, droop: 1.6 }) }) }),
  }),
});
