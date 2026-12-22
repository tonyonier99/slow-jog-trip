import { CIVIL_HALL } from "./civilHallConfig.js";

const CIVIL_PALMS = CIVIL_HALL.palms;

// 見 docs/技術規範.md 第 9 節第 192 條「北面」：體育館北側人行道的蒲葵列（位置、棵數由 A38、A39 反推）。
export const GYM_PALMS = Object.freeze({ from: Object.freeze([-86, -110.8]), to: Object.freeze([6, -111.8]), count: 12, scale: 0.6 });

// 出處：docs/技術規範.md 第 9 節第 12 條（美崙椰子樹）。
// 見 docs/技術規範.md 第 9 節第 94 條：哪些場地的扇葉棕櫚樹幹改用樹皮貼圖；沒列的場地照舊。
export const FAN_BARK = Object.freeze({ meilun: Object.freeze({ texture: "bark_014", meters: 1.1, gain: 1.6, roughness: 0.95, lowSides: 6, rings: 8, lod: true }) });

// 見 docs/技術規範.md 第 9 節第 173 條「193 縣道椰子樹幹」：框到的扇葉棕櫚（193 縣道座椅牆外那排）樹幹壓暗、細環紋、基部粗、微彎；沒框到照舊。
export const FAN_ZONES = Object.freeze({
  // 見 docs/技術規範.md 第 9 節第 178 條「第二輪」：A26 步道邊的矮蒲葵，幹短、葉深綠。
  fengchia: Object.freeze([
    Object.freeze({
      clip: Object.freeze([-262, -32, -222, -28]),
      lean: Object.freeze([0, 0.25]),
      bow: Object.freeze([0, 0]),
      rings: 8,
      nearOnly: true,
      radii: Object.freeze({ base: 0.3, foot: 0.2, mid: 0.15, top: 0.14 }),
      crown: Object.freeze({ leaves: 20, petiole: Object.freeze([0.75, 1.1]), fan: Object.freeze([0.75, 1.0]), young: 0x3f6f35, old: 0x55702f, tipDroop: 0.3 }),
    }),
    Object.freeze({
      clip: Object.freeze([-88, -115, 8, -109]),
      lean: Object.freeze([0, 0.3]),
      bow: Object.freeze([0, 0.08]),
      rings: 9,
      radii: Object.freeze({ base: 0.27, foot: 0.08, mid: 0.17, top: 0.17 }),
      crown: Object.freeze({ leaves: 24, petiole: Object.freeze([0.75, 1.25]), fan: Object.freeze([1.0, 1.4]), young: 0x47703a, old: 0x7d7440, tipDroop: 0.5, droop: 0.42 }),
    }),
  ]),
  meilun: Object.freeze([
    Object.freeze({
      clip: Object.freeze([-25, -55, 135, 130]),
      lean: Object.freeze([0.2, 1.1]),
      bow: Object.freeze([0.1, 0.32]),
      radii: Object.freeze({ base: 0.27, foot: 0.06, mid: 0.15, top: 0.13 }),
      bark: Object.freeze({ tint: Object.freeze([1.05, 1.12, 1.3]), mottle: 0.28, footShade: Object.freeze([0.1, 0.35]), rings: 16 }),
    }),
  ]),
});

// 規則見 docs/技術規範.md 第 9 節第 105 條：有列的場地，扇葉棕櫚多畫一圈下垂的枯葉裙、葉尖更垂（照蒲葵）；沒列的照舊。
export const FAN_SKIRT = Object.freeze({
  // 見 docs/技術規範.md 第 9 節第 113 條：逢甲遠處的扇葉棕櫚只少畫葉片（湖北岸視角三角形預算），不加枯葉裙。
  fengchia: Object.freeze({ far: Object.freeze({ leaves: 14 }) }),
  meilun: Object.freeze({
    // 規則見 docs/技術規範.md 第 9 節第 127 條（蒲葵葉色照 r07、r08 調深）。
    crown: Object.freeze({ tipDroop: 0.42, droop: 0.4, fan: Object.freeze([1.0, 1.35]), young: 0x3d6328, old: 0x77763a }),
    far: Object.freeze({ leaves: 18, skirtLeaves: 6 }),
    skirt: Object.freeze({ leaves: 12, lowLeaves: 6, drop: 0.35, elevationDeg: Object.freeze([-60, -84]), petiole: Object.freeze([0.25, 0.45]), fan: Object.freeze([0.75, 1.0]), droop: 0.5, tipDroop: 0.3, young: 0x8c6f45, old: 0x6a5132, jitter: 0.25 }),
  }),
});

export const FAN_PALM = Object.freeze({
  trunk: Object.freeze({ height: Object.freeze([10, 14]), base: 0.32, foot: 0.08, mid: 0.2, top: 0.18, lean: Object.freeze([0, 0.5]), sides: 9, rings: 36, color: 0x7b6d5d, scar: 0.74 }),
  boot: Object.freeze({ length: 1.1, radius: 0.27, color: 0x6e5c46 }),
  crown: Object.freeze({
    leaves: 34,
    petiole: Object.freeze([0.8, 1.35]),
    fan: Object.freeze([0.85, 1.15]),
    spreadDeg: 210,
    rays: 14,
    fold: 0.07,
    inner: 0.5,
    outer: 0.82,
    droop: 0.32,
    tipDroop: 0.18,
    elevationDeg: Object.freeze([72, -48]),
    young: 0x58803a,
    old: 0x8a8a44,
    valley: 0.8,
    jitter: 0.12,
    petioleWidth: 0.07,
  }),
  low: Object.freeze({ leaves: 16, rays: 9, sides: 7 }),
  far: Object.freeze({ rays: 7, sides: 5 }),
  roughness: 0.82,
});

// 出處：docs/技術規範.md 第 9 節第 57 條（海岸路邊的椰子樹）。
// 見 docs/技術規範.md 第 9 節第 151 條「大王椰子葉色」：逢甲大王椰子葉遠看灰綠像枯掉，葉片卡乘上偏綠色（推測）。
const ROYAL_LEAF_TINT = 0x9fe070;
// 見 docs/技術規範.md 第 9 節第 156 條「大王椰子紙片」：每片葉從兩張卡改三張（±60 度），小葉往下垂多一點，側看不再是一張平紙。
const ROYAL_CARD = Object.freeze({ hang: 0.9, cross: Object.freeze([60, -60]) });
export const COCONUT_PALM = Object.freeze({
  trunk: Object.freeze({ height: Object.freeze([8, 12.5]), base: 0.26, foot: 0.06, mid: 0.17, top: 0.14, lean: Object.freeze([1.2, 4.2]), sides: 8, rings: 18, color: 0x8d8576, scar: 0.84 }),
  crown: Object.freeze({
    fronds: 20,
    length: Object.freeze([4.2, 5.6]),
    elevationDeg: Object.freeze([58, -22]),
    droop: 0.55,
    hang: 0.55,
    segments: 8,
    leaflets: 3,
    leaflet: Object.freeze({ length: 1.05, width: 0.07, hang: 0.62 }),
    young: 0x4d7533,
    old: 0x8d8a45,
    under: 0.78,
    jitter: 0.14,
    rachis: 0x9a9a55,
  }),
  nuts: Object.freeze({ count: 7, radius: 0.13, drop: 0.35, spread: 0.32, color: 0x6f6a2c }),
  styles: Object.freeze({
    royal: Object.freeze({ nuts: false, trunk: Object.freeze({ height: Object.freeze([10, 12.5]), base: 0.34, mid: 0.24, top: 0.22, lean: Object.freeze([0, 0.25]), color: 0xa8a69e, scar: 0.8, rings: 26 }), shaft: Object.freeze({ length: 1.6, radius: 0.2, color: 0x5f7d3a }), crown: Object.freeze({ cardTint: ROYAL_LEAF_TINT, droop: 0.68, hang: ROYAL_CARD.hang, elevationDeg: Object.freeze([66, -20]), cross: ROYAL_CARD.cross }) }),
    // 見 docs/技術規範.md 第 9 節第 178 條「第二輪」：B50 土木東北角那棵，樹冠高過屋頂、幹白灰。
    civilRoyal: Object.freeze({ nuts: false, trunk: Object.freeze({ height: Object.freeze([14.6, 15]), base: 0.33, mid: 0.24, top: 0.19, lean: Object.freeze([0, 0.2]), color: 0xb5aea4, scar: 0.93, rings: 9 }), shaft: Object.freeze({ length: 1.7, radius: 0.18, color: 0x6c8246 }), crown: Object.freeze({ cardTint: ROYAL_LEAF_TINT, fronds: 9, length: Object.freeze([3.4, 4.4]), droop: 0.5, hang: ROYAL_CARD.hang, elevationDeg: Object.freeze([68, -12]), cross: ROYAL_CARD.cross }) }),
    // 見 docs/技術規範.md 第 9 節第 171 條「海岸路校園側椰子樹幹」（H03、H05、H12、H13：細、灰褐、有環紋，不像白水管）。
    coastRoyal: Object.freeze({ nuts: false, trunk: Object.freeze({ height: Object.freeze([9.5, 12]), base: 0.22, mid: 0.17, top: 0.15, lean: Object.freeze([0.1, 0.6]), color: 0x7f7668, scar: 0.72, rings: 26 }), shaft: Object.freeze({ length: 0.7, radius: 0.15, color: 0x6d6a4c }), crown: Object.freeze({ cardTint: ROYAL_LEAF_TINT, droop: 0.68, hang: ROYAL_CARD.hang, elevationDeg: Object.freeze([66, -20]), cross: ROYAL_CARD.cross }) }),
  }),
  low: Object.freeze({ fronds: 9, segments: 4, leaflets: 1, sides: 5 }),
  far: Object.freeze({ segments: 4, sides: 5 }),
  roughness: 0.8,
  radius: 0.3,
});

// 規則見 docs/技術規範.md 第 9 節第 70 條。
export const PALM_LOD = Object.freeze({ near: 40, band: 6, margin: 4, refreshStep: 4, shadowReach: 110 });

// 見 docs/技術規範.md 第 9 節第 173 條「193 縣道椰子樹幹」（D09～D14、wall_*、road_north：灰褐、細環紋、基部略粗、微彎）。
const MEILUN_ROAD_TRUNK = Object.freeze({ color: 0x75695a, scar: 0.8, rings: 24, mottle: 0.22, footShade: Object.freeze([0.12, 0.3]), base: 0.3, foot: 0.07, mid: 0.17, top: 0.13, bow: Object.freeze([0.08, 0.35]) });

const row = (from, to, count, scale = 1, fullOnly = false, style = null) => Object.freeze({ from: Object.freeze(from), to: Object.freeze(to), count, scale, fullOnly, style });

export const PALM_ROWS = Object.freeze({
  fengchia: Object.freeze({
    // 見 docs/技術規範.md 第 9 節第 118 條「樹」：B53 理學東端、B38 工學館北側廣場的大王椰子（位置照照片推測）；第 121 條把理學東端那排移出建築外框、工學館北側兩棵照 B38 重新校正的機位 (−185, 112) 往西南移近樓前。
    coconut: Object.freeze([row([-162.2, -36.2], [-153.1, -36], 2, 1.4, false, "royal"), row([-149.5, -36.2], [-141.5, -36], 2, 1.4, false, "royal"), row([-96.5, -18.5], [-99.5, -32.5], 3, 1.3, false, "royal"), row([-185.1, 151.4], [-179.9, 149.6], 2, 1.2, false, "civilRoyal"), row([-160, 147.8], [-159, 147.8], 1, 1, false, "civilRoyal"), row(CIVIL_PALMS.royal.from, CIVIL_PALMS.royal.to, 1, 1, false, "civilRoyal")]),
    // 見 docs/技術規範.md 第 9 節第 178 條「第二輪」：A26 步道南側一排矮蒲葵。
    fan: Object.freeze([row(CIVIL_PALMS.fan.from, CIVIL_PALMS.fan.to, CIVIL_PALMS.fan.count, CIVIL_PALMS.fan.scale, true)]),
    jitter: 0.8,
  }),
  meilun: Object.freeze({
    // 海岸路校園側一排大王椰子、公園側椰子往東北延到民權八街口，見 docs/技術規範.md 第 9 節第 160 條「海岸路椰子」。
    coconut: Object.freeze([row([209.4, -122.6], [-15.3, 119.1], 30), row([306.7, -227.7], [216.4, -130.1], 16), row([295.6, -235.2], [162.5, -91.6], 25, 1, false, "coastRoyal")]),
    fan: Object.freeze([row([189.9, -129.6], [151.1, -87.9], 6, 0.3, true), row([146.0, -78.5], [120.0, -50.5], 4, 0.3, true), row([-115.2, 49.6], [-52.3, 99.0], 4, 1, true)]),
    // 見 docs/技術規範.md 第 9 節第 157 條「193 縣道椰子樹」。
    jitter: 1.0,
    // 規則見 docs/技術規範.md 第 9 節第 125 條（椰子樹高）；斜度見第 157 條「193 縣道椰子樹」。
    trunk: Object.freeze({ height: Object.freeze([8, 12]), lean: Object.freeze([0.2, 1.3]), base: 0.24, mid: 0.16, top: 0.13 }),
    // 見 docs/技術規範.md 第 9 節第 173 條「193 縣道椰子樹幹」（只框田徑場外 193 縣道那一段）。
    trunkZones: Object.freeze([Object.freeze({ clip: Object.freeze([-25, -55, 135, 130]), trunk: MEILUN_ROAD_TRUNK })]),
    crownVary: Object.freeze({ length: Object.freeze([0.6, 0.85]), droop: Object.freeze([0.38, 0.78]), fronds: Object.freeze([15, 24]), top: Object.freeze([48, 66]), leaf: Object.freeze({ width: Object.freeze([0.62, 1.2]), twistDeg: Object.freeze([-28, 28]), crop: Object.freeze([0, 0.32]), mirror: 0.5, torn: Object.freeze({ share: 0.18, keep: Object.freeze([0.45, 0.75]) }), dead: Object.freeze({ from: 0.82, share: 0.55, color: 0x8a6a3c, droop: 2.2 }) }) }),
  }),
});
