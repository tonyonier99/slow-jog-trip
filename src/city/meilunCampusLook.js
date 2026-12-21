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

// 規則見 docs/技術規範.md 第 9 節第 119 條：2025 年街景 D01（民權路對面深灰兩層樓）、D07（民權五街南側藍綠玻璃樓），OSM 沒有或被第 39 條拿掉；加在最後，原有各棟序號不變。
const closed = (...points) => Object.freeze([...points, points[0]].map(([x, z]) => Object.freeze([x, z])));
export const TRACK_STREET_NAMES = Object.freeze({ darkGrey: "民權路對面深灰樓", tealGlass: "民權五街藍綠玻璃樓" });
export const TRACK_STREET_ADDITIONS = Object.freeze([
  // 規則見 docs/技術規範.md 第 9 節第 138 條（深灰樓隨分隔島加寬往西退）。
  Object.freeze({ name: TRACK_STREET_NAMES.darkGrey, use: "yes", levels: 2, ring: closed([-51.2, -117.7], [-75.9, -86.2], [-86.9, -94.8], [-62.2, -126.3]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.tealGlass, use: "yes", levels: 3, ring: closed([-98.9, 85.5], [-71.5, 107.3], [-78.2, 115.7], [-105.6, 93.9]) }),
]);
