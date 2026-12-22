// 規則見 docs/技術規範.md 第 9 節第 71、81、96、98、102 條：中國宮殿式祠堂（歇山頂、紅橘琉璃瓦、朱紅圓柱、白色台基與石欄杆、正面御路兩側石階；第 102 條起台基改草坡＋正面一道白色石階，照 C18、C19；第 106 條起石階兩側改白色立柱欄杆、坡面起伏 relief、碰撞外框照坡腳；左側（靠預覽路線那面）坡腳離路只剩 1 公尺多，所以 runs.left 做陡；正面坡腳只寬到 foot（左右各 4.5 公尺），不壓到路）與前方石牌樓。尺寸是照片目測的推測值。
const both = (items) => Object.freeze(items);

export const PALACE_HALL = Object.freeze({
  overhang: 2.2,
  // 見 docs/技術規範.md 第 9 節第 174 條。
  platform: Object.freeze({ height: 4.6, margin: 2, wide: 7.5 }),
  // 第 147 條：照 C18、C19 柱高（欄杆以上露出段）約是草坡台基高的 0.6～0.9 倍，5.2→4.0；屋頂 rise 6→4.5（屋頂約台基高的 1.0～1.25 倍）。
  columnHeight: 5.6,
  column: 0.25,
  columnSides: both([12, 8]),
  // 見 docs/技術規範.md 第 9 節第 170 條。
  bays: 3,
  doorBays: both([1]),
  door: 0.72,
  bracket: 1.3,
  // 見技術規範第 150 條。
  roof: Object.freeze({ kind: "irimoya", rise: 3.2, curve: 0.55, lift: 0.8, gableAt: 0.3, turn: true, plainGable: true }),
  roofSteps: both([12, 22]),
  ramp: Object.freeze({ width: 3.6, slope: 0.56, thick: 0.3 }),
  sideStairs: Object.freeze({ width: 2.4, steps: 19, run: 0.3, gap: 0.3 }),
  // 第 165 條：正面改朝東南後，靠路的西北面變成背面（陡），正面坡腳放寬到 8。石階見 docs/技術規範.md 第 9 節第 170 條。
  mound: Object.freeze({ curb: 0.35, sink: 0.8, runs: Object.freeze({ left: 1.8, right: 1.8, back: 0.5 }), foot: 14, stairs: Object.freeze({ width: 2.0, steps: 27, run: 0.3 }), side: Object.freeze({ sign: 1, at: -2, width: 1.6, steps: 26, run: 0.33, paint: "sideSteps" }),balustrade: Object.freeze({ post: 0.18, height: 0.95, slack: 0.6, spacing: 1.2, rails: both([0.3, 0.88]), rail: both([0.1, 0.12]), panel: both([0.12, 0.5, 0.32]) }), relief: Object.freeze({ cell: 1, height: 0.28, waves: both([both([1.3, 0.5, 0]), both([-0.45, 1.1, 1.1])]), noise: Object.freeze({ seed: 7, layers: both([both([3.2, 0.7]), both([1.4, 0.35]), both([0.7, 0.15])]) }) }), plinth: Object.freeze({ height: 0.55, paint: "base", tuck: 0.06, onSlope: true }) }),
  // 第 135 條：屋脊與簷邊改同色紅瓦、簷下改青綠彩繪、台基頂改白色石欄杆（照 C19、C22）。
  stoneRail: Object.freeze({ inset: 0.2, spacing: 1.6, height: 1, post: 0.24 }),
  // 第 137 條：正面退一道前廊（紅柱獨立在牆前）、門扇凸出牆面、屋脊兩端捲尾脊飾與脊上尖飾（照 C19、C22）。
  porch: 1.1,
  doorProud: 0.06,
  crest: Object.freeze({
    material: "glazeTile",
    foot: both([0.5, 0.75, 0.62]),
    curl: Object.freeze({ radius: 0.48, pieces: 7, from: -0.9, to: 3.5, size: both([0.3, 0.3, 0.5]), back: 0.1 }),
    line: both([0.12, 0.66]),
    spikes: Object.freeze({ material: "soffit", every: 1.6, margin: 1.2, radius: 0.04, height: 0.6, bead: both([0.09, 0.16]), sides: 6 }),
  }),
  paint: Object.freeze({
    // 見 docs/技術規範.md 第 9 節第 170 條。
    roof: Object.freeze({ kawara: "glazeTile", tile: "glazeTile", lacquer: "soffit", plaster: "gableBlue" }),
    gateRoof: Object.freeze({ kawara: "clayTile", tile: "clayTile", granite: "gatePost" }),
    carving: Object.freeze({ lacquer: "green" }),
    stone: Object.freeze({ lacquer: "plaster", stone: "plaster", granite: "gatePost" }),
    base: "plaster",
    mound: "lawnBank",
    ramp: "rampStone",
    sideSteps: "sideStone",
  }),
});

export const PALACE_GATE = Object.freeze({
  // 見 docs/技術規範.md 第 9 節第 174 條。
  ahead: 7.0,
  // 第 165 條：主殿正面轉向後，牌樓與殿前廣場欄杆繞主殿中心轉 turn（弧度）留在原地（西南）；沒設照舊在正前方。
  turn: -Math.PI / 2,
  posts: both([-6.3, -2.2, 2.2, 6.3]),
  post: 0.85,
  base: Object.freeze({ size: 1.3, height: 0.9, width: 1.05, tiers: both([both([2.2, 0.6]), both([1.5, 0.5]), both([0.95, 0.45])]), slope: Object.freeze({ bottom: both([1.05, 2.1]), top: both([0.95, 0.95]), tall: 1.8 }), plinth: both([0.3, 0.25]) }),
  lintels: Object.freeze({ height: 0.45, depth: 0.6, panel: 0.3, drop: both([0.9, 1.7, 0.9]) }),
  heights: both([4.6, 6, 4.6]),
  beam: Object.freeze({ height: 0.7, depth: 0.5 }),
  roofOver: 0.5,
  roofHalfDepth: 1.1,
  roof: Object.freeze({ kind: "hip", rise: 1.5, curve: 0.5, lift: 0.45 }),
  roofSteps: both([5, 10]),
  // 第 137 條（照 C20、C23）：每座屋頂下一道深色斗栱帶、中間開間重簷（下層短簷）、額枋花板上一排短柱。
  bracketBand: Object.freeze({ height: 0.42, depth: 0.95, material: "soffit", block: both([0.16, 0.22, 0.14]), every: 0.38 }),
  skirt: Object.freeze({ bay: 1, gap: 1.0, rise: 0.55, halfDepth: 1.35, over: 0.25 }),
  studs: Object.freeze({ every: 0.55, size: both([0.09, 0.05]) }),
});

// 殿前廣場外緣石欄杆（祠堂局部座標，edge 是 SHRINE.plaza 前緣兩角換算；見 docs/技術規範.md 第 9 節第 120 條）。
export const PALACE_RAIL = Object.freeze({
  edge: both([both([-11.1, 24.32]), both([12.75, 25.4])]),
  gap: 2.6,
  spacing: 2.4,
  post: 0.3,
  height: 1.05,
  panel: both([0.14, 0.5, 0.12]),
  rail: both([0.16, 0.14, 0.02]),
});
