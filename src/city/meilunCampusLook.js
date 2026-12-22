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
    // 裸土與乾草比例見 docs/技術規範.md 第 9 節第 166 條「分隔島」。
    bare: Object.freeze({ scale: 0.18, from: 0.7, share: 0.55, tint: 0x8a7860 }),
    dry: Object.freeze({ scale: 0.22, from: 0.52, share: 0.35, tint: 0xb9a578 }),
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
// 見 docs/技術規範.md 第 9 節第 176 條「193 縣道路燈」：公園側原本自動擺的六盞（位置照舊），改成彎臂燈。
export const MEILUN_PARK_LAMPS = Object.freeze([[115.21, -24.64], [91.21, 1.16], [67.21, 26.96], [43.21, 52.76], [19.21, 78.56], [-4.79, 104.36]].map((point) => Object.freeze(point)));
export const MEILUN_TRACK_ROAD_RECT = Object.freeze([-40, -41, 120, 135]);
// 見 docs/技術規範.md 第 9 節第 176 條「193 縣道公園側」：田徑場外那段（x −34～135）公園側離原路中線 5～9.5 公尺的框，框內不鋪通用人行道。
export const MEILUN_PARK_WALK_GAP = Object.freeze([[138.66, -52.39], [141.96, -49.33], [-26.74, 132.07], [-30.04, 129.01]].map((point) => Object.freeze(point)));
// 第 163 條「民權路分隔島改窄」：四盞搬到改窄後的分隔島中線。
export const MEILUN_D01_LAMPS = Object.freeze([[-31.78, -110.64], [-10.54, -138.39], [10.69, -166.02], [32.41, -193.49]].map((point) => Object.freeze(point)));

// 見 docs/技術規範.md 第 9 節第 160 條「校門口號誌」（H08、H09：校門前路口兩端分隔島鼻端各一支號誌；圖資沒有這個號誌點）。
const gatePost = (x, z, yaw) => Object.freeze({ at: Object.freeze([x, z]), yaw });
export const MEILUN_GATE_SIGNALS = Object.freeze({ added: true, posts: Object.freeze([gatePost(84.4, -259.7, -0.67), gatePost(103.9, -284.6, 2.472)]) });

// 規則見 docs/技術規範.md 第 9 節第 155 條「民權八街北側圖邊草地」（圖資到 z −350 為止，路北側人行道外原是一片柏油；改草地，推測）。
export const MEILUN_NORTH_VERGE = Object.freeze([[190, -354], [335, -354], [335, -380], [190, -380], [190, -354]].map((point) => Object.freeze(point)));

// 見 docs/技術規範.md 第 9 節第 169 條「科學館樓前的樹」（H11：停車場後、樓前一排五棵，位置推測）。
export const SCIENCE_FRONT_TREES = Object.freeze([
  [56.45, -185.12, "canopy", 1.1],
  [60.6, -190.12, "round", 1.3],
  [64.75, -195.13, "canopy", 1.2],
  [68.27, -199.36, "spread", 1.0],
  [72.06, -205.96, "round", 1.2],
].map(([x, z, kit, scale]) => Object.freeze({ at: Object.freeze([x, z]), kit, scale })));

// 見 docs/技術規範.md 第 9 節第 166 條「民權路對面舊宿舍」（民權路西線與民權七街1巷之間，推測）。
export const MEILUN_DORM_GARDEN = Object.freeze([[51, -243.5], [82.8, -280.7], [132, -344], [95, -344], [29.5, -262.5], [51, -243.5]].map((point) => Object.freeze(point)));

// 規則見 docs/技術規範.md 第 9 節第 119 條：2025 年街景 D01（民權路對面深灰兩層樓）、D07（民權五街南側藍綠玻璃樓），OSM 沒有或被第 39 條拿掉；加在最後，原有各棟序號不變。
const closed = (...points) => Object.freeze([...points, points[0]].map(([x, z]) => Object.freeze([x, z])));
export const TRACK_STREET_NAMES = Object.freeze({ darkGrey: "民權路對面深灰樓", tealGlass: "民權五街藍綠玻璃樓", coastWhite: "海岸路白色玻璃樓", renaiNorth: "仁愛樓北段", xinyiStair: "信義樓樓梯塔" });
export const TRACK_STREET_ADDITIONS = Object.freeze([
  // 規則見 docs/技術規範.md 第 9 節第 138 條（深灰樓隨分隔島加寬往西退）。
  Object.freeze({ name: TRACK_STREET_NAMES.darkGrey, use: "yes", levels: 2, ring: closed([-51.2, -117.7], [-75.9, -86.2], [-86.9, -94.8], [-62.2, -126.3]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.tealGlass, use: "yes", levels: 3, ring: closed([-98.9, 85.5], [-71.5, 107.3], [-78.2, 115.7], [-105.6, 93.9]) }),
  // 見 docs/技術規範.md 第 9 節第 160 條「海岸路白色玻璃樓」（H03、H12：OSM 沒有這棟，位置與層數照照片推測）。
  Object.freeze({ name: TRACK_STREET_NAMES.coastWhite, use: "yes", levels: 4, ring: closed([299.9, -248.9], [277.5, -224.7], [271.2, -230.5], [293.6, -254.7]) }),
  // 見 docs/技術規範.md 第 9 節第 163 條「仁愛樓拆棟」（H04：臨海岸路那條長樓的西南段四層、其餘照舊兩層；切在東南面凹口，推測）。
  Object.freeze({ name: "仁愛樓", use: "school", inPlace: true, takes: closed([246.7, -255.5], [248.7, -255.5], [248.7, -253.5], [246.7, -253.5]), ring: closed([247.7, -254.5], [241.8, -247.4], [239, -249.7], [219, -225.4], [223.1, -222], [215.5, -212.8], [211.9, -215.7], [200.2, -227], [187, -238], [193.4, -245.6], [207.1, -234.2], [226.8, -257.9], [213.4, -269], [216.2, -272.4], [229.7, -261.3], [233.7, -266.1]) }),
  Object.freeze({ name: TRACK_STREET_NAMES.renaiNorth, use: "school", ring: closed([211.9, -215.7], [195.3, -195.7], [197.9, -193.5], [192, -186.3], [174.4, -200.9], [179.9, -207.5], [182.4, -205.5], [200.2, -227]) }),
  // 見 docs/技術規範.md 第 9 節第 163 條「信義樓五層樓梯塔」（H14：背面臨民權八街，四層翼中間凸出一座五層樓梯塔；位置與尺寸推測）。
  Object.freeze({ name: TRACK_STREET_NAMES.xinyiStair, use: "school", ring: closed([197.83, -314.73], [202.55, -311.02], [199.78, -307.48], [195.05, -311.18]) }),
  // 規則見 docs/技術規範.md 第 9 節第 155 條（海岸路與民權八街轉角那棟南面退到離路中線 5.9 公尺以上，讓出人行道；原位取代，外觀序號不變）。
  // 臨巷那面見 docs/技術規範.md 第 9 節第 171 條「H02 巷子加寬」。
  Object.freeze({ use: "yes", inPlace: true, takes: closed([268.6, -333], [270.6, -333], [270.6, -331], [268.6, -331]), ring: closed([271.15, -330.73], [286.1, -318.6], [284, -316.5], [283, -311.9], [279.3, -308.8], [279.2, -304.9], [281.2, -303.1], [286.1, -295.7], [314.7, -272], [306.9, -263.2], [278.4, -286.4], [269.8, -290.3], [250.35, -305.53]) }),
]);

// 見 docs/技術規範.md 第 9 節第 171 條「H02 巷子加寬」。
export const MEILUN_LANE_WIDTHS = Object.freeze([Object.freeze({ start: Object.freeze([244.3, -302.7]), next: Object.freeze([283.1, -350]), width: 12.6 })]);

// 見 docs/技術規範.md 第 9 節第 157 條「D08 三角形」。
export const MEILUN_KIT_SPLIT = Object.freeze({ minTriangles: 4000, chunk: 40, minPiece: 600, within: Object.freeze([Object.freeze([-200, 40, -40, 200])]) });
