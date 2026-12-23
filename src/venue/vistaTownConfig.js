// 規則見 docs/技術規範.md 第 9 節第 215 條「天際線」。
import { FENGCHIA_OUTER_STALLS } from "./outerStreetConfig.js";

const f = Object.freeze;
const list = (...items) => f(items);

// 貼圖疊的順序（assets/surfaces/town_*.webp，由上往下）。
export const TOWN_LAYERS = f({ white: 0, tower: 1, walkup: 2, brown: 3, office: 4, side: 5, town: 6, shops: 7, trees: 8, tin: 9, plain: 10, grass: 11, pave: 12, asphalt: 13, weeds: 14, hedge: 15 });

export const TOWN = f({
  art: f({ high: f({ size: 512, color: "assets/surfaces/town_512.webp", mask: "assets/surfaces/town_512_mask.webp" }), low: f({ size: 256, color: "assets/surfaces/town_256.webp", mask: "assets/surfaces/town_256_mask.webp" }) }),
  // 一格貼圖 12.8 公尺＝四跨四層。
  bay: 3.2, floor: 3.2, tile: 12.8,
  // 480 公尺外往回壓到 595 公尺內（畫面位置不變），鏡頭看得到 600 公尺。
  fold: f({ from: 480, to: 595, reach: 900 }),
  haze: f({ from: 90, reach: 330, most: 0.7, low: 0.06, lowRise: 14 }),
  night: f({ share: 0.26, glow: 0.42, warm: list(1.0, 0.78, 0.5), cool: list(0.75, 0.86, 1.0), coolShare: 0.3, hazeDim: 0.25 }),
  tint: f({ scale: 1.5 }),
  // 地面、綠籬一格貼圖鋪幾公尺（沒列的照 tile）。
  meters: f({ grass: 5, pave: 1.6, asphalt: 3.2, weeds: 4, hedge: 1.6 }),
  lift: 0.03,
  rim: f({ width: 0.18, high: 0.16, fill: 0.7, tone: 0xb4b2ab }),
  weeds: f({ scale: 0.55, soil: list(0.62, 0.5, 0.36) }),
  // 離地圖邊多近（公尺）以內的樹改種一般行道樹；kitHeights 是各樹種模型原本的高度。
  nearTrees: 90,
  kitHeights: f({ round: 6.5, spread: 8, banyan: 9, canopy: 7 }),
  sectors: 6,
  // 離地圖邊緣多遠（公尺）以內畫到哪一級：最近的有騎樓、女兒牆、水塔，中間的有頂樓加蓋與凸出，再遠只有牆與樓梯間。
  detail: list(110, 22),
  // 精緻：後排透天多半被前排擋住，只留這個比例。
  behind: 0.3,
  // 鏡頭最多走到地圖邊緣外多遠（公尺）。
  edge: 40,
  parapet: 1.0,
  shopLift: 3.2,
  crown: f({ stair: list(3.4, 4.2, 2.9), tinHigh: list(2.2, 3.0), tank: f({ radius: 0.75, high: 1.7, leg: 0.9, sides: 6 }) }),
  shares: f({ stair: 0.8, tin: 0.4, tank: 0.35 }),
  tones: list(0xffffff, 0xf6e8cf, 0xf0f1f2, 0xf3d9c8, 0xdfe8dc, 0xd9d2c6, 0xfff3da, 0xcdd4dc, 0xffffff, 0xe9c9b4),
  tinTones: list(0x7fa3a0, 0x9fb7c2, 0xb58a76, 0xd9d9d4, 0x8aa07f),
  tankTone: 0xd8dcdf,
  plainTone: 0xc9c6bf,
  treeTones: list(0xb4dc94, 0xa4cc84, 0x9cc07c, 0xc4d490),
  leaves: f({ lift: 1.1, face: 0.8, round: 0.6, bump: 0.007, rough: 8, mean: 0.045, contrast: 0.6 }),
  // 平地再乘一層放大七倍的明暗，看不出重複；slab 是一片地面最長幾公尺。
  slab: 160,
  ground: f({ stretch: 0.137, depth: 0.55 }),
  street: f({ tone: 0x434343, lift: 0.06, line: 0xb9b8b2, lineWidth: 0.15, edge: 0.45, dash: f([4, 6]) }),
  // 流暢與省電：樓寬加倍、樹少、不做頂樓與騎樓。
  lite: f({ wider: 2, trees: 0.5, far: 0.4 }),
});

const row = (rect, spec) => f({ kind: "rows", rect: f(rect), axis: "x", depth: 13, lane: 7, cross: f([58, 92]), crossGap: 8, bays: f([2, 6]), levels: f([3, 5]), tall: 0.08, tallLevels: f([7, 12]), fill: 0.93, styles: list("town", "town", "walkup", "white"), ...spec });
const towers = (rect, spec) => f({ kind: "towers", rect: f(rect), cell: 46, fill: 0.7, bays: f([6, 9]), deep: f([14, 20]), levels: f([9, 16]), styles: list("tower", "white", "brown", "tower", "office"), ...spec });
const trees = (rect, spec) => f({ kind: "trees", rect: f(rect), every: 11, fill: 0.7, size: f([6, 10]), ...spec });
const lawn = (rect, spec) => f({ kind: "lawn", rect: f(rect), layer: "grass", tone: 0x8c7d66, ...spec });
const street = (rect) => f({ kind: "street", rect: f(rect) });
const lot = (rect) => lawn(rect, { layer: "asphalt", tone: 0xa3a5a8 });
const pave = (rect, spec) => lawn(rect, { layer: "pave", tone: 0x8a9099, ...spec });
const bed = (rect, spec) => lawn(rect, { rim: true, ...spec });
const weeds = (rect, spec) => lawn(rect, { layer: "weeds", tone: 0x7d8a5e, cover: 0.42, ...spec });
const hedge = (rect, high = 1.1) => f({ kind: "fence", rect: f(rect), layer: "hedge", tone: 0x7f9a5c, high });
const wall = (rect, high = 1.6) => f({ kind: "fence", rect: f(rect), layer: "plain", tone: 0xc4c0b6, high });
const streetTrees = (rect, spec) => trees(rect, { every: 9, fill: 0.95, size: f([5.5, 7.5]), kits: list("round", "canopy"), pit: "street", ...spec });

const HUALIEN = f({ lite: 0.3, fill: 0.62, levels: f([2, 4]), tall: 0.07, tallLevels: f([5, 7]), bays: f([2, 7]), lane: 12, styles: list("white", "town", "white", "walkup", "side") });

export const TOWNS = f({
  fengchia: f({
    zones: list(
      // 東側：臺中市建物圖資 x 100～320 沒有任何樓，畫成草地、停車空地與樹；開放街圖上的圓形公園在福星路北側。
      lawn([102, -284, 256, -134]), trees([106, -280, 252, -262], { every: 9 }), trees([106, -160, 252, -146], { every: 12, fill: 0.55 }), trees([238, -262, 252, -160], { every: 10 }), trees([130, -250, 230, -175], { every: 30, fill: 0.5 }),
      bed([286.5, -400, 560, -129.2]), trees([294, -140, 540, -128], { every: 9, fill: 0.9 }), trees([288, -395, 298, -146], { every: 9, fill: 0.9 }), trees([320, -330, 520, -160], { every: 24, fill: 0.45 }), trees([430, -400, 560, -150], { every: 14, fill: 0.7 }),
      // 凱旋路東側：人行道外照街廓分成停車場、鋪面、雜草地；兩個方向中間是草皮分隔島。
      lot([285, -116, 305, -29.5]), pave([285, -23.5, 305, 62]), weeds([285, 67.5, 305, 110.5]), lawn([285, 67.5, 305, 110.5], { layer: "plain", tone: 0x9a8f7c, lift: 0.02 }), pave([285, 116.2, 305, 204.5]), lot([285, 210.5, 305, 302]), pave([305, -116, 470, 302], { tone: 0x80868e }),
      hedge([285.2, -112, 286, -34]), wall([285.2, 70, 285.5, 109], 1.2), hedge([285.2, 214, 286, 300]),
      trees([287, -112, 304, 300], { every: 11, fill: 0.5, size: f([5, 8]) }),
      bed([273.1, -284, 275.4, -136]), bed([273, -112, 274.6, -42]), bed([272.6, -12, 274, 50]), bed([272.4, 78, 274, 102]), bed([272.4, 130, 273.8, 190]), bed([272.4, 222, 273.8, 300]), bed([272.6, 316, 273.9, 440]),
      bed([260.6, -108, 262.8, -42]), bed([260.6, -12, 262.6, 50]), bed([260.6, 76, 262, 102]), bed([260.6, 130, 262, 190]), bed([260.6, 222, 262, 300]), bed([250, -108, 257.4, -40]), bed([250, -14, 257.4, 50]), bed([253, 76, 257.2, 104]), bed([253, 128, 257.2, 192]),
      lawn([109, -119.2, 250, -116.4]), lawn([109, -129, 252, -125.4]),
      row([306, -100, 470, -36], { levels: f([2, 5]), fill: 0.7, tall: 0.2 }), row([306, -20, 470, 54], { fill: 0.75, tall: 0.25 }), towers([306, 70, 470, 104], { cell: 34, levels: f([7, 14]) }), row([306, 118, 470, 196], { fill: 0.8, tall: 0.15 }), towers([306, 214, 470, 296], { levels: f([8, 15]) }),
      towers([500, -120, 780, 300], { cell: 62, levels: f([10, 22]), fill: 0.6, far: true }), towers([580, -420, 980, -140], { cell: 70, levels: f([12, 28]), fill: 0.62, far: true }), towers([800, -120, 1150, 320], { cell: 78, levels: f([12, 28]), fill: 0.55, far: true }),
      street([106.5, 440, 119.5, 640]), street([264.6, 440, 282, 660]), street([440, 305, 800, 311]), street([-305, -560, -294, -332]), street([82, -700, 93, -304]), street([-560, -112, -336, -99]), street([440, -126.4, 560, -120.4]), street([265, -640, 284, -440]),
      // 南側：逢大路、凱旋路往南；圖資上有俥亭停車場（z 323～354）與公園（x −125～−31）。
      lot([124, 313.4, 262.2, 354.5]), f({ kind: "bays", rect: f([131, 317, 251, 352]), stalls: FENGCHIA_OUTER_STALLS }), hedge([124.2, 320, 125, 354]), hedge([129, 314, 184, 314.8]), hedge([192, 314, 261, 314.8]),
      trees([125.6, 320, 126.6, 354], { every: 8, fill: 0.9, size: f([6, 8]) }), trees([130, 315.4, 256, 316.2], { every: 10, fill: 0.9, size: f([5.5, 7.5]) }),
      pave([124, 354.5, 262.2, 640]), bed([128, 357, 160, 365]), bed([170, 357, 204, 365]), bed([214, 357, 252, 365]), trees([129, 358, 251, 364], { every: 8, fill: 0.7, size: f([5, 8]) }), hedge([124.2, 357, 125, 440]),
      streetTrees([120.4, 322, 121.2, 440]), streetTrees([104.8, 318, 105.6, 440]), streetTrees([120.4, 440, 125, 640]), streetTrees([101, 440, 105.6, 640]),
      pave([123.5, 284.2, 128.8, 302.8]), trees([125, 286, 126, 303], { every: 6, fill: 1, size: f([6.5, 8]), kits: list("round", "canopy"), pit: "street" }),
      pave([-30, 313.4, 102.2, 640], { tone: 0x858b93 }), bed([92, 320, 99.4, 345]), bed([92, 352, 99.4, 392]), hedge([100.8, 318, 101.6, 346]), wall([101, 352, 101.4, 436], 1.4), trees([93, 322, 98.6, 390], { every: 8, fill: 0.8, size: f([5, 8]) }),
      towers([128, 368, 258, 470], { cell: 42, levels: f([9, 15]), fill: 0.85, styles: list("white", "tower", "office") }), row([124, 480, 258, 640], { tall: 0.2 }), towers([124, 650, 258, 900], { cell: 58, levels: f([9, 20]), far: true }),
      trees([-122, 336, -34, 388], { every: 11, fill: 0.75 }), lawn([-124, 333, -32, 390]),
      towers([-30, 352, 106, 440], { cell: 44, levels: f([10, 14]), fill: 0.85 }), row([-250, 400, 106, 560], { tall: 0.16 }), towers([-250, 352, -130, 396], { cell: 40, levels: f([9, 14]) }), towers([-260, 575, 106, 920], { cell: 60, levels: f([8, 22]), fill: 0.7, far: true }),
      pave([285, 313.4, 560, 640]), hedge([285.2, 318, 286, 430]), trees([287, 316, 300, 640], { every: 10, fill: 0.6 }), row([304, 318, 520, 470], { tall: 0.22 }), towers([304, 484, 560, 640], { cell: 50, levels: f([9, 18]) }), towers([540, 318, 900, 640], { cell: 66, levels: f([8, 24]), fill: 0.65, far: true }), towers([290, 660, 760, 960], { cell: 76, levels: f([10, 26]), fill: 0.6, far: true }),
      // 西側：文華路、福星路夜市後面的老透天。
      row([-520, -330, -336, -118], { axis: "z", tall: 0.12 }), row([-520, -96, -338, 90], { axis: "z", tall: 0.1 }), row([-520, 100, -338, 224], { axis: "z", tall: 0.12 }), row([-520, 236, -338, 420], { axis: "z", tall: 0.12 }), row([-500, 430, -290, 560], { tall: 0.12 }),
      towers([-800, -420, -536, 420], { cell: 60, levels: f([6, 17]), fill: 0.7, far: true }), towers([-1150, -420, -820, 420], { cell: 78, levels: f([10, 25]), fill: 0.55, far: true }), towers([-760, 440, -300, 900], { cell: 72, levels: f([8, 20]), fill: 0.6, far: true }),
      // 北側：西安街、逢甲路北段。
      row([-290, -440, -112, -338], { tall: 0.14 }), row([-94, -440, 78, -336], { tall: 0.12 }), row([98, -440, 256, -302], { fill: 0.75, tall: 0.12 }), row([-290, -560, 78, -452], { tall: 0.16 }), towers([98, -640, 256, -452], { cell: 48, levels: f([7, 15]) }),
      towers([-300, -860, 256, -576], { cell: 62, levels: f([7, 20]), fill: 0.7, far: true }), towers([-800, -860, -320, -440], { cell: 70, levels: f([8, 22]), fill: 0.6, far: true }), towers([290, -860, 800, -430], { cell: 72, levels: f([12, 28]), fill: 0.6, far: true }), towers([-300, -1150, 300, -880], { cell: 78, levels: f([12, 26]), fill: 0.55, far: true }),
    ),
  }),
  // 花蓮：照 D10～D14，矮樓露在樹梢之間，後面就是中央山脈；沒有高樓群。
  meilun: f({
    zones: list(
      weeds([-424, -424, -290, 330], { lift: 0.02, tone: 0x72855a, cover: -0.36 }), weeds([-290, -424, 98, -312], { lift: 0.02, tone: 0x72855a, cover: -0.36 }), weeds([98, -424, 350, -386], { lift: 0.02, tone: 0x72855a, cover: -0.36 }),
      // 邊緣一叢一叢變稀，不切成一條直線；花中門前那幾條街（x 98～350、z −386～−312）不鋪，路邊柏油照舊接到路緣石。
      weeds([-290, -312, 20, -300], { lift: 0.02, tone: 0x72855a, cover: 0.42 }), weeds([-290, -300, 20, -284], { lift: 0.02, tone: 0x72855a, cover: 0.54 }), weeds([-290, -284, 20, -262], { lift: 0.02, tone: 0x72855a, cover: 0.62 }), lawn([-640, -424, -424, 520], { tone: 0x72805c }), lawn([-640, -640, 420, -424], { tone: 0x72805c }),
      f({ kind: "aprons", rect: f([-424, -424, -290, 330]), reach: 3, layer: "pave", tone: 0x9a9a94 }), f({ kind: "aprons", rect: f([-290, -424, 350, -312]), reach: 3, layer: "pave", tone: 0x9a9a94 }),
      trees([-433, -330, -362, 330], { every: 11, fill: 0.55, size: f([5, 9]) }), trees([-420, -432, 400, -362], { every: 12, fill: 0.42, size: f([5, 9]) }),
      row([-640, -330, -436, 330], HUALIEN), trees([-640, -330, -432, 330], { every: 24, fill: 0.55 }), row([-900, -420, -660, 420], { ...HUALIEN, fill: 0.5, far: true }), trees([-900, -420, -650, 420], { every: 30, fill: 0.6, far: true }),
      row([-430, -620, 420, -434], HUALIEN), trees([-430, -620, 420, -428], { every: 24, fill: 0.55 }), row([-500, -880, 640, -640], { ...HUALIEN, fill: 0.5, far: true }), trees([-500, -880, 640, -630], { every: 30, fill: 0.6, far: true }),
      row([-640, 340, -380, 520], HUALIEN), trees([-640, 336, -380, 520], { every: 24, fill: 0.55 }), trees([380, -640, 760, -430], { every: 20, fill: 0.6 }),
    ),
  }),
});
