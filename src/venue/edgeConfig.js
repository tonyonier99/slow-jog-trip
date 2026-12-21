const span = (from, to) => Object.freeze({ from, to });

// 規則見 docs/技術規範.md 第 9 節第 141 條（民權路北段石牆前的人行道）。
const MINQUAN_WALL_END = Object.freeze([-60, -17, -140, -118]);

export const RAILING = Object.freeze({
  post: Object.freeze([0.18, 1.1, 0.18]),
  cap: 0.02,
  postEvery: 2,
  rails: Object.freeze([0.3, 0.65, 1]),
  pipe: 0.06,
  gateGap: 0.4,
  minPosts: 2,
  radius: 0.3,
  stopEvery: 1,
});

// 規則見 docs/技術規範.md 第 9 節第 134 條（分隔島雜草與灌木帶）。
const MEDIAN_DRESS = Object.freeze({
  range: 46,
  lift: 0.02,
  edge: Object.freeze({ band: Object.freeze([0.1, 1.0]), density: 3.6, height: Object.freeze([0.2, 0.55]) }),
  under: Object.freeze({ radius: 2.0, density: 2.2, height: Object.freeze([0.25, 0.6]) }),
  shrubs: Object.freeze({ clip: Object.freeze([-60, -20, -110, -70]), side: "near", inset: 0.6, every: 1.0, scale: 0.6 }),
});

// 規則見 docs/技術規範.md 第 9 節第 141 條（193 縣道人行道是灰色方磚，鋪到緣石）。
const SQUARE_PAVING = Object.freeze({ texture: "granite_tile_04", tint: 0xd2d2ce, tile: 2.0 });

// 規則見 docs/技術規範.md 第 9 節第 155 條（海岸路公園側草地，貼圖與色調跟美崙海濱公園草坪同一組）。
const PARK_VERGE = Object.freeze({ texture: "grass_006", tint: 0x9fc070, tile: 2.4, lift: 0.06 });

// 規則見 docs/技術規範.md 第 9 節第 155 條（海岸路與民權八街轉角北側空地改碎石停車場，推測）。
const CORNER_LOT = Object.freeze({ kind: "lot", ring: Object.freeze([[316, -273.5], [329, -278.5], [344.5, -294.3], [340.5, -301], [326, -311], [314, -301], [303.5, -288.5], [316, -273.5]].map((point) => Object.freeze(point))), lowCars: false, gravel: 60 });

// 規則見 docs/技術規範.md 第 9 節第 155 條「民權路西側空街廓」（兩條單行道之間的空柏油街廓改草地，離兩邊路中線各 6 公尺，推測）。
const MINQUAN_BLOCK_LAWN = Object.freeze({ kind: "lawn", ring: Object.freeze([[-165.6, 5.3], [-126.8, -48.1], [-110.8, -36.4], [-149.6, 17.0], [-165.6, 5.3]].map((point) => Object.freeze(point))) });

export const STONE_WALL =Object.freeze({ material: "rock", cap: Object.freeze([0.55, 0.08]), radius: 0.35, stopEvery: 1, pier: Object.freeze({ size: Object.freeze([0.75, 1.45]), cap: Object.freeze([0.9, 0.12]) }), hedgeTrim: 1.4 });

// 規則見 docs/技術規範.md 第 9 節第 127 條：綠色鐵網圍籬（網面＋立柱與上橫桿各一個網格）。
// 規則見 docs/技術規範.md 第 9 節第 129 條（擋點）。
export const MESH_FENCE = Object.freeze({ height: 1.8, color: 0x3f7a4c, frame: 0x41684a, post: 0.06, postEvery: 2.5, rail: 0.045, roughness: 0.6, stopEvery: 0.5, radius: 0.15 });

export const PALISADE = Object.freeze({
  height: 1.5,
  curb: Object.freeze([0.28, 0.22]),
  postEvery: 2.5,
  post: 0.08,
  rail: 0.06,
  railLifts: Object.freeze([0.12, 1.38]),
  // 規則見 docs/技術規範.md 第 9 節第 138 條（D11～D14 鐵欄是米白色）。
  frame: "white",
  bars: Object.freeze({ color: 0xd6cfb2, pitch: 0.125, wire: 0.2, far: Object.freeze([0.25, 0.6]), opacity: 1, roughness: 0.5, metalness: 0.55, diagonal: false, bars: true }),
  radius: 0.35,
  stopEvery: 1,
});

export const WALK = Object.freeze({
  pavers: Object.freeze({ texture: "concrete_pavers", tint: 0xdcdcd8, tile: 1.8, roughness: 0.9 }),
  lift: 0.055,
  shoulderLift: 0.041,
  edgeFromLane: 2.5,
  shoulder: 2.1,
  width: 4.2,
  kerb: Object.freeze({ width: 0.18, height: 0.14 }),
  // 規則見 docs/技術規範.md 第 9 節第 148 條（溝蓋近看：深色槽底＋鍍鋅鋼條與長邊框；沒設 bars 照舊一整塊）。
  grate: Object.freeze({ size: Object.freeze([1.0, 0.45]), thick: 0.03, lift: 0.025, inset: 0.32, bars: Object.freeze({ count: 16, width: 0.026, rim: 0.05, rise: 0.004, metal: "steel" }) }),
  plazaReach: 2.5,
  sideStep: 4,
  median: Object.freeze({ kind: "green", edge: 2.9, every: 6, minWidth: 1.5, trees: Object.freeze({ step: 2, clear: 1.6 }) }),
  verge: Object.freeze({ reach: 4.85, depth: 1.5, clear: 10, shrubEvery: 0.85, shrubScale: 1.05, tints: Object.freeze([0x56763c, 0x6b8a45, 0x4f6b35]) }),
});

export const STAND_BACK = Object.freeze({
  face: 11.2,
  wingFace: 11.5,
  block: 16,
  wall: "facadeTile",
  trim: "facadeCream",
  skin: Object.freeze({ proud: 0.1, height: 3.75 }),
  steps: Object.freeze({ count: 6, rise: 0.16, tread: 0.36, podium: 2.2 }),
  band: Object.freeze({ lift: 3.75, height: 1.75, proud: 0.35, soffit: Object.freeze([0.12, 0.45]) }),
  lettering: Object.freeze({ text: "花蓮縣美崙田徑場", ground: null, ink: 0xecc666, share: 0.64, shift: -0.9, height: 0.52, gap: 0.012, shadow: Object.freeze({ ink: 0x4a3a22, drop: Object.freeze([0.03, -0.035]), gap: 0.004 }) }),
  shutter: Object.freeze({ material: "shutterWarm", width: 4, height: 2.6, proud: 0.05, housing: Object.freeze([0.4, 0.38]) }),
  portholes: Object.freeze({ xs: Object.freeze([-6, -4.2, 3.8, 5.6]), radius: 0.36, ring: 0.13, depth: 0.12, lift: 1.75, sides: 24, bar: 0.035 }),
  sign: Object.freeze({ x: 6.9, size: Object.freeze([0.9, 1.9, 0.14]) }),
  mural: Object.freeze({ low: 5.65, high: 9.3, inset: 0.6, frame: 0.2, proud: 0.18 }),
  columns: Object.freeze({ material: "pinkColumn", width: 0.75, proud: 0.4, back: 0.45, every: 5.6, low: 6.85, flank: Object.freeze({ x: 2.45, width: 0.55, proud: 0.12 }) }),
  eave: Object.freeze({ span: 32, from: 10.7, depth: 2.2, lift: 10, thick: 0.32, fascia: 0.75, rafterEvery: 1.3, rafter: Object.freeze([0.24, 0.6]), material: "terraceShade", face: "concrete" }),
  planters: Object.freeze([span(8.5, 20), span(-20, -8.5)]),
  shelter: Object.freeze({ from: 9, to: 24, reach: 2.1, high: 2.45, low: 2.1, ribs: 6, rib: 0.06, material: "archDark" }),
  // 看台背面兩翼的大看板，只寫字不畫圖，規則見第 108 條；東北翼改成同一句，見第 138 條；比例與色帶見第 143 條。
  banners: Object.freeze([
    Object.freeze({ text: "活力飛揚・精彩花蓮", x: 15.5, lift: 3.0, size: Object.freeze([11, 2.5]), ground: null, ink: 0x2c5aa6, proud: 0.08 }),
    Object.freeze({ text: "活力飛揚・精彩花蓮", x: -15.5, lift: 3.0, size: Object.freeze([11, 2.5]), ground: null, ink: 0x2c5aa6, proud: 0.08 }),
  ]),
  bannerLook: Object.freeze({
    face: "white",
    text: Object.freeze({ share: Object.freeze([0.66, 0.46]), shift: 0.07 }),
    accent: Object.freeze({ height: 0.66, thick: 0.015 }),
    accents: Object.freeze([
      Object.freeze({ material: "frameRed", at: -0.455, width: 0.045, tilt: -0.32 }),
      Object.freeze({ material: "blueStep", at: -0.405, width: 0.025, tilt: -0.32 }),
      Object.freeze({ material: "frameRed", at: 0.425, width: 0.035, tilt: 0.38 }),
      Object.freeze({ material: "blueStep", at: 0.465, width: 0.03, tilt: 0.38 }),
    ]),
  }),
  planter: Object.freeze({ depth: 0.9, height: 0.42, rim: 0.12, shrubEvery: 1.6, shrubScale: 0.62, tints: Object.freeze([0x5f7a3e, 0x6b8442, 0x56703a]) }),
});

export const LOW_MATERIALS = Object.freeze({ facadeTile: "wallWhite", facadeCream: "wallWhite", pinkColumn: "column", shutterWarm: "shutter" });

export const MOSAIC = Object.freeze({
  tile: 0.05,
  joint: 0.12,
  jitter: 0.22,
  patchScale: 0.6,
  roughness: 0.62,
  lines: Object.freeze({
    sky: Object.freeze([0, 0.42, 0.25, 1]),
    bandTop: Object.freeze([0, 0.23, 0.34, 1]),
    bandLow: Object.freeze([0.25, 0, 0.87, 1]),
    sand: Object.freeze([0.66, 0, 1, 0.55]),
  }),
  lanes: Object.freeze({ count: 7, width: 0.012, wobble: 0.012, wobbleScale: 0.8 }),
  edgeWobble: Object.freeze({ amount: 0.012, scale: 1.3 }),
  colors: Object.freeze({ sky: 0x7891ab, skyPale: 0x9fb0bf, hill: 0x5d7a55, field: 0x718c62, fieldDeep: 0x60795a, band: 0xd0cbc0, lane: 0xaaa499, sand: 0xc8b996, grout: 0xb9b4a9 }),
});

export const EDGE = Object.freeze({
  meilun: Object.freeze({
    railings: Object.freeze([
      Object.freeze({ from: 84, to: 186, offset: 32.4, lift: 1.2, wall: Object.freeze([0.3, 1.2]) }),
      Object.freeze({ from: 306, to: 320, offset: 32.4, lift: 0 }),
      Object.freeze({ from: 323.5, to: 398.2, offset: 32.4, lift: 0 }),
    ]),
    terraceRails: true,
    walks: Object.freeze([
      // 規則見 docs/技術規範.md 第 9 節第 146 條（民權路緣石外側溝蓋，照 D01）。
      Object.freeze({ road: "民權路", from: 3.5, to: 3.95, clip: Object.freeze([-60, 175, -345, -269]), tint: 0xd8a597, grates: 11 }),
      Object.freeze({ road: "民權路", from: 3.95, to: 4.8, clip: Object.freeze([-60, 175, -345, -269]), kerb: false }),
      Object.freeze({ road: "民權路", from: 4.8, to: 5.25, clip: Object.freeze([-60, 175, -345, -269]), tint: 0xd8a597, kerb: false }),
      Object.freeze({ road: "民權路", from: 3.5, to: 3.95, clip: Object.freeze([-60, 175, -260, -140]), holes: Object.freeze([Object.freeze([56, -237, 6])]), tint: 0xd8a597, grates: 11 }),
      Object.freeze({ road: "民權路", from: 3.95, to: 4.8, clip: Object.freeze([-60, 175, -260, -140]), holes: Object.freeze([Object.freeze([56, -237, 6])]), kerb: false }),
      Object.freeze({ road: "民權路", from: 4.8, to: 5.25, clip: Object.freeze([-60, 175, -260, -140]), holes: Object.freeze([Object.freeze([56, -237, 6])]), tint: 0xd8a597, kerb: false }),
      Object.freeze({ road: "民權路", from: 3.5, to: 3.95, clip: MINQUAN_WALL_END, tint: 0xd8a597, grates: 11 }),
      Object.freeze({ road: "民權路", from: 3.95, to: 4.8, clip: MINQUAN_WALL_END, kerb: false }),
      Object.freeze({ road: "民權路", from: 4.8, to: 5.25, clip: MINQUAN_WALL_END, tint: 0xd8a597, kerb: false }),
      Object.freeze({ road: "民權八街", from: 2.7, to: 5.75, clip: Object.freeze([150, 304, -345, -240]), grates: 11 }),
      Object.freeze({ road: "海岸路", from: 3.05, to: 6.95, clip: Object.freeze([190, 320, -260, -30]), holes: Object.freeze([Object.freeze([308.8, -251.9, 5])]), grates: 11 }),
      Object.freeze({ road: "海岸路", from: 3.05, to: 14, clip: Object.freeze([100, 190, -260, -30]), grates: 11 }),
      Object.freeze({ road: "海岸路", from: 3.05, to: 6.95, clip: Object.freeze([-70, 100, -60, 125]), paving: SQUARE_PAVING, grates: 11 }),
      Object.freeze({ road: "海岸路", from: 3.05, to: 5.0, clip: Object.freeze([-70, 100, -60, 125]), paving: SQUARE_PAVING, lift: 0.165, kerb: false }),
      // 規則見 docs/技術規範.md 第 9 節第 155 條（海岸路與民權八街轉角：轉角那棟前面補人行道，推測）。
      Object.freeze({ road: "民權八街", from: -2.7, to: -5.2, clip: Object.freeze([238, 312, -312, -250]) }),
      // 規則見 docs/技術規範.md 第 9 節第 155 條「民權八街北側人行道」（推測）。
      Object.freeze({ road: "民權八街", from: -2.7, to: -5.2, clip: Object.freeze([182, 238, -352, -300]) }),
      Object.freeze({ road: "海岸路", from: 3.05, to: 6.95, clip: Object.freeze([311, 350, -295, -253]) }),
      // 規則見 docs/技術規範.md 第 9 節第 155 條（海岸路公園側照 D09、D11：路緣石外直接是草地）。
      Object.freeze({ road: "海岸路", from: -3.6, to: -14.5, clip: Object.freeze([-34, 30, 60, 126]), paving: PARK_VERGE, lift: PARK_VERGE.lift }),
      Object.freeze({ road: "海岸路", from: -3.6, to: -12, clip: Object.freeze([30, 300, -240, 60]), paving: PARK_VERGE, lift: PARK_VERGE.lift }),
    ]),
    // 規則見 docs/技術規範.md 第 9 節第 141 條（193 縣道牆照 2026-10 街景重做）。
    palisade: Object.freeze({ from: Object.freeze([-95, 53.76]), to: Object.freeze([87, 53.76]), height: 1.1, roadWall: true }),
    // 規則見 docs/技術規範.md 第 9 節第 115 條。
    // 規則見 docs/技術規範.md 第 9 節第 129 條（分隔島）。
    // 規則見 docs/技術規範.md 第 9 節第 155 條（人行道往西南接到民權五街口斑馬線、緣石轉過去收邊）。
    // 分隔島樹的大小見 docs/技術規範.md 第 9 節第 157 條「民權路分隔島樹」。
    lane: Object.freeze({ name: "民權路", class: "lane", beyond: 42, stretch: Object.freeze([80, 42]), capBack: true, treesBeyond: 150, medianKerb: true, median: Object.freeze({ kind: "medianVerge", tree: Object.freeze({ kit: "spread", scale: 1.5, squash: 0.7 }), dress: MEDIAN_DRESS }), open: Object.freeze({ slice: 0.75, ring: Object.freeze([[93.85, -252.32], [113.31, -277.22], [94.4, -292.0], [74.93, -267.1]].map((point) => Object.freeze(point))) }), cuts: Object.freeze([Object.freeze({ slice: 0.75, ring: Object.freeze([[69.79, -230.65], [57.27, -240.63], [52.91, -235.15], [65.43, -225.17]].map((point) => Object.freeze(point))) })]) }),
    // 規則見 docs/技術規範.md 第 9 節第 143 條（lineGaps：步道穿過民權路那段不畫邊線）。
    bikePath: Object.freeze({ name: "美崙海濱公園健走步道", width: 3, tint: 0x8c4a40, lift: 0.045, lineInset: 0.2, lineWidth: 0.1, lineGaps: Object.freeze([Object.freeze([-54, -116, -26, -86])]) }),
    plantings: Object.freeze({
      treeClear: 2,
      shrubClear: 0.8,
      // 規則見 docs/技術規範.md 第 9 節第 129 條（D08）。
      tints: Object.freeze([0x46602f, 0x557038, 0x3d572b, 0x4d6838]),
      // 規則見 docs/技術規範.md 第 9 節第 146 條（校內樹穴）。
      trees: Object.freeze([
        // 規則見 docs/技術規範.md 第 9 節第 143 條（D07：路邊是矮灌木，樹退後、變稀）。
        // 間距與大小見 docs/技術規範.md 第 9 節第 157 條「民權五街路樹」。
        Object.freeze({ from: Object.freeze([-122.8, 39.85]), to: Object.freeze([-38.6, 105.85]), every: 13, scale: 1.3 }),
        Object.freeze({ from: Object.freeze([65.6, 84.7]), to: Object.freeze([154.0, -10.2]), every: 5, scale: 1.3 }),
        Object.freeze({ from: Object.freeze([69.9, 88.8]), to: Object.freeze([158.3, -6.1]), every: 5, scale: 1.3 }),
        Object.freeze({ from: Object.freeze([74.3, 92.9]), to: Object.freeze([162.7, -2.0]), every: 5, scale: 1.3 }),
        Object.freeze({ from: Object.freeze([0, -120.6]), to: Object.freeze([-25, -87.6]), every: 7, scale: 1.1, fullOnly: true, kit: "banyan" }),
        Object.freeze({ from: Object.freeze([4.7, -116.9]), to: Object.freeze([-20.3, -83.9]), every: 8, scale: 1.2, fullOnly: true, kit: "banyan" }),
        Object.freeze({ from: Object.freeze([20.2, -118.4]), to: Object.freeze([60, -85]), every: 8 }),
        Object.freeze({ from: Object.freeze([105.5, -252.5]), to: Object.freeze([105.6, -252.6]), every: 5, scale: 1.6 }),
        Object.freeze({ from: Object.freeze([69.1, -240]), to: Object.freeze([79, -252.5]), every: 7, scale: 1.15 }),
        Object.freeze({ from: Object.freeze([104.7, -285.7]), to: Object.freeze([119.6, -305]), every: 8, scale: 1.2 }),
        Object.freeze({ from: Object.freeze([116.0, -275.0]), to: Object.freeze([135.6, -300.3]), every: 6.4, scale: 1.05 }),
        Object.freeze({ from: Object.freeze([79.9, -227.6]), to: Object.freeze([97.1, -249.7]), every: 5.6, scale: 1.3 }),
        Object.freeze({ from: Object.freeze([120.0, -243.9]), to: Object.freeze([128.7, -237.2]), every: 10, scale: 1.35, fullOnly: true, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([133.0, -248.5]), to: Object.freeze([133.1, -248.6]), every: 5, scale: 1.45, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([-150, -358]), to: Object.freeze([340, -358]), every: 13, scale: 1.25, fullOnly: true, clip: Object.freeze([-150, 140, -360, -356]) }),
        Object.freeze({ from: Object.freeze([-150, -358]), to: Object.freeze([340, -358]), every: 13, scale: 1.25, fullOnly: true, clip: Object.freeze([192, 340, -360, -356]) }),
        Object.freeze({ from: Object.freeze([170.1, -289.4]), to: Object.freeze([187.2, -275.5]), every: 7, scale: 1.2, kit: "spread", pit: "soil" }),
        // 規則見 docs/技術規範.md 第 9 節第 148 條（圖資大樓東北面樹冠穿牆：離牆 2.8 → 5.3 公尺）。
        Object.freeze({ from: Object.freeze([165.7, -281.5]), to: Object.freeze([144.2, -255.2]), every: 8, scale: 1.05, kit: "spread", pit: "soil" }),
        // 見 docs/技術規範.md 第 9 節第 157 條「綜合大樓入口」。
        Object.freeze({ from: Object.freeze([121.5, -236.1]), to: Object.freeze([126.9, -231.7]), every: 7, scale: 1.15, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([137.8, -222.8]), to: Object.freeze([143.2, -218.4]), every: 7, scale: 1.15, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([174.7, -258.6]), to: Object.freeze([151.9, -230.7]), every: 10, scale: 1.3, fullOnly: true, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([291.1, -246.2]), to: Object.freeze([222.0, -163.2]), every: 8, scale: 1.2, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([246.9, -247.4]), to: Object.freeze([271.7, -227.2]), every: 8, scale: 1.1, kit: "spread", pit: "soil" }),
        Object.freeze({ from: Object.freeze([96.6, -215.1]), to: Object.freeze([141.6, -178.5]), every: 8, scale: 1.2, kit: "spread", pit: "soil" }),
        // 見 docs/技術規範.md 第 9 節第 157 條「科學館前草地」。
        Object.freeze({ from: Object.freeze([80.2, -195.0]), to: Object.freeze([125.1, -158.3]), every: 19, scale: 0.95, fullOnly: true, kit: "spread" }),
        Object.freeze({ from: Object.freeze([149.6, -204.2]), to: Object.freeze([137.0, -188.7]), every: 8, scale: 1.15, kit: "spread", pit: "soil" }),
        // 規則見 docs/技術規範.md 第 9 節第 138 條（體育館東側空地沿圍牆一排樹）。
        Object.freeze({ from: Object.freeze([192.9, -134.4]), to: Object.freeze([214.7, -158.1]), every: 8, scale: 1.1, kit: "spread", pit: "soil" }),
        // 規則見 docs/技術規範.md 第 9 節第 143 條（北中庭老榕樹照 campus_4、campus_5；南中庭兩塊草地各一棵）。
        // 樹冠大小見第 157 條「北中庭老榕樹」。
        Object.freeze({ from: Object.freeze([185.36, -223.06]), to: Object.freeze([185.46, -223.16]), every: 5, scale: 2.4, kit: "banyan" }),
        Object.freeze({ from: Object.freeze([205.28, -246.89]), to: Object.freeze([205.38, -246.99]), every: 5, scale: 1.1, kit: "spread" }),
        Object.freeze({ from: Object.freeze([213.71, -256.77]), to: Object.freeze([213.81, -256.87]), every: 5, scale: 1.1, kit: "spread" }),
        Object.freeze({ road: "美崙海濱公園健走步道", offset: -5.5, every: 7, clip: Object.freeze([-40, 215, -90, 180]), fullOnly: true }),
        Object.freeze({ road: "美崙海濱公園健走步道", offset: -12, every: 9, clip: Object.freeze([-40, 215, -90, 180]), fullOnly: true }),
        Object.freeze({ road: "美崙海濱公園健走步道", offset: 6, every: 6.5, clip: Object.freeze([-40, 215, -90, 180]) }),
        Object.freeze({ road: "美崙海濱公園健走步道", offset: 12.5, every: 8, clip: Object.freeze([-40, 215, -90, 180]), fullOnly: true }),
      ]),
      // 規則見 docs/技術規範.md 第 9 節第 138 條（D08 樹叢加高、D02 綠籬連成一片）。
      shrubs: Object.freeze([
        Object.freeze({ from: Object.freeze([-126.1, 44.1]), to: Object.freeze([-41.9, 110.1]), every: 1.9, scale: 2.0 }),
        Object.freeze({ from: Object.freeze([-123.7, 41.1]), to: Object.freeze([-39.5, 107.1]), every: 2.3, scale: 2.6, fullOnly: true }),
        Object.freeze({ from: Object.freeze([109.5, -270.6]), to: Object.freeze([129.4, -295.6]), every: 1.1, scale: 1.4 }),
        Object.freeze({ from: Object.freeze([111.4, -270.2]), to: Object.freeze([133.6, -298.8]), every: 1.6, scale: 1.25, fullOnly: true }),
        Object.freeze({ from: Object.freeze([77.4, -228.5]), to: Object.freeze([96.6, -253.2]), every: 1.5, scale: 1.3 }),
        Object.freeze({ from: Object.freeze([71, -236.5]), to: Object.freeze([80, -248]), every: 2.4, scale: 1.2, fullOnly: true }),
        Object.freeze({ from: Object.freeze([167.1, -284.7]), to: Object.freeze([156.4, -271.7]), every: 1.4, scale: 1.1 }),
        Object.freeze({ from: Object.freeze([-35.0, -78.4]), to: Object.freeze([-19.0, -98.8]), every: 0.8, scale: 0.95 }),
        Object.freeze({ from: Object.freeze([138.3, -246.2]), to: Object.freeze([151.3, -235.6]), every: 1.4, scale: 1.1, fullOnly: true }),
        Object.freeze({ from: Object.freeze([97.9, -209.4]), to: Object.freeze([120.2, -191.2]), every: 1.6, scale: 1.05, fullOnly: true }),
        // 規則見 docs/技術規範.md 第 9 節第 146 條（南中庭草地四列矮灌木）。
        ...[[[199.06, -246.68], [204.58, -253.14]], [[207.5, -256.56], [213.0, -263.0]], [[206.12, -240.65], [211.64, -247.11]], [[214.56, -250.53], [220.07, -256.99]]].map(([from, to]) => Object.freeze({ from: Object.freeze(from), to: Object.freeze(to), every: 1.2, scale: 0.9, fullOnly: true })),
        Object.freeze({ road: "美崙海濱公園健走步道", offset: 2.9, every: 9, scale: 1.1, clip: Object.freeze([-40, 215, -90, 180]) }),
      ]),
    }),
    courts: Object.freeze([Object.freeze({ sport: "basketball", ring: Object.freeze([[243.7, -243.5], [268.5, -223.3], [228.0, -173.7], [203.2, -194.0], [243.7, -243.5]].map((point) => Object.freeze(point))) })]),
    areas: Object.freeze([...[Object.freeze([[167.0, -285.5], [184.0, -271.6], [172.6, -257.7], [155.6, -271.6], [167.0, -285.5]].map((point) => Object.freeze(point))), Object.freeze([[143.2, -253.3], [157.2, -241.9], [152.1, -235.7], [138.2, -247.1], [143.2, -253.3]].map((point) => Object.freeze(point))), Object.freeze([[90.9, -216.0], [128.1, -185.6], [115.4, -170.1], [78.3, -200.5], [90.9, -216.0]].map((point) => Object.freeze(point))), Object.freeze([[-34.3, -77.8], [-18.3, -98.3], [-10.0, -91.8], [-26.1, -71.3], [-34.3, -77.8]].map((point) => Object.freeze(point)))].map((ring) => Object.freeze({ kind: "lawn", ring })), Object.freeze({ kind: "lot", ring: Object.freeze([[-58.5, -101.0], [-106.2, -49.7], [-133.8, -75.9], [-86.1, -127.1], [-58.5, -101.0]].map((point) => Object.freeze(point))), lowCars: false, gravel: true }), Object.freeze({ kind: "lot", ring: Object.freeze([[121.8, -263.3], [134.4, -253.4], [131.2, -249.4], [118.6, -259.3], [121.8, -263.3]].map((point) => Object.freeze(point))), lowCars: false, gravel: 30 }), CORNER_LOT, MINQUAN_BLOCK_LAWN]),
    standBack: 0,
    stoneWalls: Object.freeze([Object.freeze({ line: Object.freeze([Object.freeze([21.77, -205.39]), Object.freeze([-40.93, -125.39])]), size: Object.freeze([0.45, 1.25]), hedge: 0.5 })]),
    // 規則見 docs/技術規範.md 第 9 節第 127 條（停車場綠色鐵網圍籬，照 D03；校門旁那塊的哪幾邊有圍籬是推測）。
    meshFences: Object.freeze([
      { lines: [[[-58.5, -101.0], [-80.1, -77.8]], [[-84.6, -72.9], [-106.2, -49.7]]] },
      { lines: [[[121.8, -263.3], [134.4, -253.4], [131.2, -249.4], [118.6, -259.3]]], near: 30 },
    ].map(({ lines, near }) => Object.freeze({ near, lines: Object.freeze(lines.map((line) => Object.freeze(line.map((point) => Object.freeze(point))))) }))),
  }),
});
