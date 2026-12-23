// 規則見 docs/技術規範.md 第 9 節第 215 條「柏油路面」。
const f = Object.freeze;
const at = (name) => `assets/surfaces/${name}`;

export const ROAD_SCAN = f({
  files: f({
    high: f({ map: at("asphalt_1k.jpg"), normalMap: at("asphalt_1k_relief.jpg"), roughnessMap: at("asphalt_1k_relief.jpg") }),
    low: f({ map: at("asphalt_512_diff.ktx2"), normalMap: at("asphalt_512_nor.ktx2"), roughnessMap: at("asphalt_512_rough.ktx2") }),
  }),
  wear: at("road_wear.jpg"),
  // 一張貼圖鋪幾公尺；六角格邊長是貼圖的幾倍；接縫多銳利。
  tile: 2.4,
  gain: 1.1,
  hex: f({ grid: 1.7, sharp: 7 }),
  relief: f({ depth: 1.5, near: f([6, 40]) }),
  // 大片深淺：兩層不同大小與角度疊起來。
  broad: f({ wide: 19, wider: 53, turn: 0.6, depth: 0.5 }),
  // 兩道車輪磨亮的帶子與路邊灰沙（蓋過 groundWearConfig.js 的 tracks）。
  tracks: f({ darken: 0.2, polish: 0.62, width: 0.5, edge: 0.34, grit: 0x5f594c, gritShare: 0.34, gritScale: 2.6 }),
  // 裂縫：每格轉一個角度、只有一部分的格子有。cell、tile 是公尺。
  line: f({ cell: 6.5, tile: 3.4, share: 0.42, depth: 0.62 }),
  net: f({ cell: 9.5, tile: 2.2, share: 0.16, depth: 0.55 }),
  fade: f([18, 60]),
  // 灌縫膠：黑亮的細長彎線。
  tar: f({ cell: 12, share: 0.22, width: 0.035, bend: 0.5, color: 0x1b1c1e, depth: 0.8, rough: 0.45 }),
  // 管線挖過再補的長條，順著路走。
  trench: f({ cell: 34, share: 0.34, width: 0.75, from: 0.35, tone: 0.84, seam: 0.035 }),
  // 人孔蓋四周切開重鋪的一塊。
  manhole: f({ half: 0.72, lift: 0.053, range: 45, tone: 0.76, seam: 0.03 }),
});

// 路口整塊路面（第 98 條的做法；見 docs/技術規範.md 第 9 節第 215 條「路口」）：半徑、角落間隔都是公尺。
export const STREET_JUNCTIONS = Object.freeze({ step: 0.1, near: 1, lift: 0.006, follow: true, auto: Object.freeze({ touch: 0.5, apart: 9, radius: 9, shape: Object.freeze({ sides: 32, rings: Object.freeze([0.5, 1]) }) }) });
