// 規則見 docs/技術規範.md 第 9 節第 99 條：花蓮高中校內草地（美崙地圖的 lawn 只有校內三塊）的深淺、踩禿處；用 hillFloor.js 既有的 floor／patchy 著色，不加三角形。
const pair = (a, b) => Object.freeze([a, b]);
const layer = (texture, tile, far, tint, extra = {}) => Object.freeze({ texture, tile, far, tint, ...extra });

const SCHOOL_FLOOR = Object.freeze({
  leaves: layer("grass_006", 2.4, 2.8, 0xb3c48c),
  dirt: layer("ground_102", 3.2, 3.1, 0x8a7a63, { scale: 0.09, from: 0.86, to: 0.98 }),
  grass: layer("leafy_grass", 2.1, 2.6, 0x9db27a, { scale: 0.13, from: 0.35, to: 0.7, share: 0.75 }),
  tuft: Object.freeze({ scale: 1.6, from: 0.6, depth: 0.35 }),
  shade: pair(0.8, 1.08),
  shadeScale: 0.07,
  roughness: 0.96,
  bump: Object.freeze({ depth: 0.3, fade: pair(3, 10) }),
  patchy: Object.freeze({
    bare: Object.freeze({ scale: 0.17, from: 0.66, share: 0.8, tint: 0x9a8a72 }),
    dry: Object.freeze({ scale: 0.24, from: 0.5, share: 0.55, tint: 0xcabf8e }),
    clump: Object.freeze({ scale: 0.9, from: 0.64, depth: 0.4, relief: 1.2, color: 0x415228 }),
    roll: Object.freeze({ scale: 0.12, step: 0.5, depth: 0.1, light: pair(0.6, -0.8) }),
  }),
});

// 規則見 docs/技術規範.md 第 9 節第 109 條（美崙海濱公園的草坪：照 D11／D12 是修剪平整的鮮綠草皮）。
export const PARK_LAWN = Object.freeze({ color: 0x6c9645, lift: 0.024, texture: "grass_006", tile: 2.4, tint: 0xd2e6a2, matte: true });

export const SCHOOL_LAWN = Object.freeze({ color: 0x5e7e40, lift: 0.008, texture: "grass_006", tile: 2.4, tint: 0xc4d29a, matte: true, floor: SCHOOL_FLOOR });

// 規則見 docs/技術規範.md 第 9 節第 129、131 條；第 148 條照 D01 改成以草為主。
const MEDIAN_FLOOR = Object.freeze({
  leaves: layer("scattered_leaves_009", 2.6, 2.9, 0x8e9068),
  dirt: layer("ground_102", 3.2, 3.1, 0x7e705e, { scale: 0.09, from: 0.8, to: 0.92 }),
  grass: layer("grass_004", 2.3, 2.7, 0xa3b878, { scale: 0.12, from: 0.06, to: 0.3, share: 1.0 }),
  tuft: Object.freeze({ scale: 1.6, from: 0.5, depth: 0.4 }),
  shade: pair(0.78, 1.04),
  shadeScale: 0.06,
  roughness: 0.97,
  bump: Object.freeze({ depth: 0.35, fade: pair(3, 10) }),
  patchy: Object.freeze({
    bare: Object.freeze({ scale: 0.18, from: 0.78, share: 0.3, tint: 0x8a7860 }),
    dry: Object.freeze({ scale: 0.22, from: 0.6, share: 0.2, tint: 0xb9a578 }),
    clump: Object.freeze({ scale: 0.9, from: 0.6, depth: 0.5, relief: 1.4, color: 0x45512a }),
    roll: Object.freeze({ scale: 0.12, step: 0.5, depth: 0.1, light: pair(0.6, -0.8) }),
  }),
});

export const MEDIAN_VERGE = Object.freeze({ color: 0x58633a, lift: 0.02, texture: "scattered_leaves_009", tile: 2.6, tint: 0x9aa47a, matte: true, floor: MEDIAN_FLOOR });

// 規則見 docs/技術規範.md 第 9 節第 146 條（民權五街路邊車 45 公尺外換成方盒級，跑步中看得到；美崙把汽車中級拉到 110 公尺）。
const tiers = (...list) => Object.freeze(list.map(([level, upTo = Infinity]) => Object.freeze({ level, upTo })));
// 規則見 docs/技術規範.md 第 9 節第 148 條（機車近看：相鄰兩級的 upTo 要差 24 公尺以上）。
export const MEILUN_VEHICLE_LEVELS = Object.freeze({
  car: Object.freeze({ high: tiers([0, 15], [1, 110], [2]), low: tiers([0, 8], [1, 35], [2]) }),
  scooter: Object.freeze({ high: tiers([0, 20], [1, 45], [2, 72]) }),
});

// 規則見 docs/技術規範.md 第 9 節第 155 條「起點繪製」（外牆網格每 450 公尺一塊）。
export const MEILUN_WALL_TILE = 450;

// 規則見 docs/技術規範.md 第 9 節第 155 條「D01、D09 路燈」：D09 沿田徑場外圈 w=54.9、每 30.7 公尺（椰子樹間距 10.22 的三倍，站在兩棵中間）；D01 接著既有四盞分隔島燈同一直線、每 35 公尺（中間兩盞往西挪 2 公尺，原位會被讓開步道的檢查剔掉）。
export const MEILUN_D09_LAMPS = Object.freeze([[113.06, -40.93], [92.42, -18.75], [71.52, 3.72], [50.61, 26.19], [29.77, 48.59], [8.86, 71.06], [-12.04, 93.53]].map((point) => Object.freeze(point)));
export const MEILUN_D01_LAMPS = Object.freeze([[-31.6, -110.4], [-11.6, -139.1], [10.0, -166.6], [33.2, -192.9]].map((point) => Object.freeze(point)));

// 規則見 docs/技術規範.md 第 9 節第 155 條「民權八街北側圖邊草地」（圖資到 z −350 為止，路北側人行道外原是一片柏油；改草地，推測）。
export const MEILUN_NORTH_VERGE = Object.freeze([[190, -354], [335, -354], [335, -380], [190, -380], [190, -354]].map((point) => Object.freeze(point)));

// 規則見 docs/技術規範.md 第 9 節第 119 條：2025 年街景 D01（民權路對面深灰兩層樓）、D07（民權五街南側藍綠玻璃樓），OSM 沒有或被第 39 條拿掉；加在最後，原有各棟序號不變。
const closed = (...points) => Object.freeze([...points, points[0]].map(([x, z]) => Object.freeze([x, z])));
export const TRACK_STREET_NAMES = Object.freeze({ darkGrey: "民權路對面深灰樓", tealGlass: "民權五街藍綠玻璃樓" });
export const TRACK_STREET_ADDITIONS = Object.freeze([
  // 規則見 docs/技術規範.md 第 9 節第 138 條（深灰樓隨分隔島加寬往西退）。
  Object.freeze({ name: TRACK_STREET_NAMES.darkGrey, use: "yes", levels: 2, ring: closed([-51.2, -117.7], [-75.9, -86.2], [-86.9, -94.8], [-62.2, -126.3]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.tealGlass, use: "yes", levels: 3, ring: closed([-98.9, 85.5], [-71.5, 107.3], [-78.2, 115.7], [-105.6, 93.9]) }),
  // 規則見 docs/技術規範.md 第 9 節第 155 條（海岸路與民權八街轉角那棟南面退到離路中線 5.9 公尺以上，讓出人行道；原位取代，外觀序號不變）。
  Object.freeze({ use: "yes", inPlace: true, takes: closed([268.6, -333], [270.6, -333], [270.6, -331], [268.6, -331]), ring: closed([269.6, -332], [286.1, -318.6], [284, -316.5], [283, -311.9], [279.3, -308.8], [279.2, -304.9], [281.2, -303.1], [286.1, -295.7], [314.7, -272], [306.9, -263.2], [278.4, -286.4], [269.8, -290.3], [248.8, -306.8]) }),
]);

// 見 docs/技術規範.md 第 9 節第 157 條「D08 三角形」。
export const MEILUN_KIT_SPLIT = Object.freeze({ minTriangles: 4000, chunk: 40, minPiece: 600, within: Object.freeze([Object.freeze([-200, 40, -40, 200])]) });
