// 規則見 docs/技術規範.md 第 9 節第 60 條（逢甲夜市街景：攤位、招牌、燈、人潮）。
import { MOS_STALL_KEEP_OUT } from "../venue/mosGateConfig.js";
import { WEST_STALL_KEEP_OUT } from "../venue/westGateConfig.js";
const list = (...items) => Object.freeze(items);
const shop = (name, item, price) => Object.freeze({ name, item, price });

const FOOD = list(
  shop("王記雞排", "香雞排・鹽酥雞", "雞排 $80"),
  shop("阿成炸雞排", "現炸大雞排", "雞排 $75"),
  shop("黑糖珍珠鮮奶", "手搖飲・現煮珍珠", "珍奶 $55"),
  shop("林家古早味滷味", "自選滷味・加熱", "滷味自選"),
  shop("陳媽媽臭豆腐", "麻辣・清蒸・酥炸", "臭豆腐 $60"),
  shop("小周炭烤", "烤玉米・烤肉串", "烤肉串 $40"),
  shop("大腸包小腸", "炭烤香腸・糯米腸", "一份 $65"),
  shop("章魚燒", "日式章魚燒・大阪燒", "8顆 $60"),
  shop("地瓜球", "QQ地瓜球・雞蛋糕", "一包 $40"),
  shop("胡椒餅", "炭火現烤", "一個 $50"),
  shop("蔥油餅加蛋", "古早味蔥抓餅", "$45"),
  shop("芒果雪花冰", "季節水果冰", "雪花冰 $90"),
  shop("現打果汁", "木瓜牛奶・西瓜汁", "果汁 $50"),
  shop("蚵仔煎", "蚵仔煎・蝦仁煎", "$70"),
  shop("水煎包", "高麗菜・韭菜", "4個 $50"),
  shop("紅豆餅", "紅豆・奶油・芋頭", "一個 $15"),
  shop("碳烤魷魚", "整隻現烤", "魷魚 $100"),
  shop("骰子牛排", "炙燒牛肉粒", "一份 $120"),
  shop("麻辣燙", "自選麻辣鍋物", "$90起"),
  shop("烤肉飯糰", "炭烤飯糰", "$60"),
  shop("豆花粉圓", "傳統豆花・剉冰", "豆花 $40"),
  shop("鹽酥雞", "四季豆・甜不辣", "自選 $50"),
);

const GOODS = list(
  shop("潮流服飾", "韓版女裝・T恤", "全館 $199"),
  shop("流行飾品", "耳環・髮飾", "3件 $100"),
  shop("帽子專賣", "棒球帽・漁夫帽", "$290"),
  shop("鞋子特賣", "運動鞋・拖鞋", "$390起"),
  shop("手機殼配件", "貼膜・充電線", "$150"),
  shop("襪子專賣", "5雙 $100", "5雙 $100"),
  shop("夾娃娃", "24小時營業", "一次 $10"),
  shop("美妝小舖", "面膜・保養品", "買二送一"),
);

const SIGN_PALETTES = list(
  Object.freeze({ back: "#c8231f", text: "#fff6d8", edge: "#ffd24a" }),
  Object.freeze({ back: "#ffd230", text: "#b0161a", edge: "#b0161a" }),
  Object.freeze({ back: "#f4f1e6", text: "#c01818", edge: "#c01818" }),
  Object.freeze({ back: "#1f5fbf", text: "#ffffff", edge: "#ffe14a" }),
  Object.freeze({ back: "#22863f", text: "#fffbe8", edge: "#f7f7f0" }),
  Object.freeze({ back: "#f26b1d", text: "#ffffff", edge: "#fff1c4" }),
  Object.freeze({ back: "#ffffff", text: "#1a3f8a", edge: "#1a3f8a" }),
  Object.freeze({ back: "#e2347f", text: "#ffffff", edge: "#ffe0f0" }),
  Object.freeze({ back: "#111418", text: "#ffd23a", edge: "#ffd23a" }),
  Object.freeze({ back: "#7a2a8c", text: "#fff3ff", edge: "#ffd6ff" }),
);

const STALL = Object.freeze({
  every: 3.0,
  out: list(2.6, 3.3),
  gapEvery: 5,
  junctionClear: 8,
  lineClear: 2.6,
  minEdge: 6,
  kinds: list("cart", "cart", "tent", "tent", "table", "rack", "cart", "tent"),
  dayShare: 0.35,
  lowShare: 0.3,
  radius: 0.75,
  pair: 0.6,
  overlap: 0.5,
  keep: -1.5,
  cart: Object.freeze({ length: 1.7, depth: 0.85, leg: 0.16, body: 0.9, case: 0.42, roof: 2.15, sign: list(2.2, 2.62), steel: 0xb8bcbf, glass: 0x9c8a66, roofColor: 0xd8d2c6, cover: 0x2f5f9a }),
  tent: Object.freeze({ length: 2.6, depth: 2, eave: 2.05, ridge: 2.45, post: 0.05, table: 0.78, sign: list(1.75, 2.05), tarps: list(0xc9302c, 0x2a63b5, 0xe8e6de, 0xf0b42a, 0x2f8a4c), stripe: 0xf3f1ea, stripes: 6, lamp: 0xfff4dc }),
  table: Object.freeze({ length: 1.4, depth: 0.75, height: 0.72, stool: 0.42, stools: list(0xd23a2a, 0x2f66c2, 0xe8c83a, 0x2f9a55) }),
  rack: Object.freeze({ length: 1.8, height: 1.6, rail: 0.03, cloth: list(0xe9e4da, 0x2b2f3a, 0xc94b5a, 0x6b8fb8, 0xd9b24a, 0x7d5a8c, 0x3f7a5c) }),
  gas: Object.freeze({ radius: 0.16, height: 0.6, sides: 8, at: list(0.28, 0.2), colors: list(0x6f8aa6, 0x8a8f94, 0xc0402f) }),
  bulb: Object.freeze({ size: 0.09, every: 0.5, drop: 0.16, color: 0xffe2a8 }),
  colors: Object.freeze({ signBack: 0x26282a, post: 0x929799, tableTop: 0xdedad0, rack: 0x6c7073 }),
  goods: list(0xc98a3a, 0xa8562a, 0xe8d6a8, 0x7a4524, 0xd9b458, 0x6f9a48, 0xb83a2a),
  tray: Object.freeze({ width: 0.26, depth: 0.2, gap: 0.06, low: 0.035, high: 0.09, rows: 2 }),
  standSign: Object.freeze({ width: 0.55, height: 0.85, foot: 0.25, share: 0.45, at: list(0.9, 1.1) }),
});

const SHOP_SIGNS = Object.freeze({
  band: Object.freeze({ low: 0.6, high: 1.6, margin: 0.18, proud: 0.16 }),
  upper: Object.freeze({ share: 0.45, lift: 3.2, low: 0.5, high: 1.5, margin: 0.4, proud: 0.12 }),
  blade: Object.freeze({ share: 0.9, width: 0.62, low: 3.6, tall: list(2.8, 6), out: list(0.25, 0.9) }),
  hanging: Object.freeze({ width: 1.1, low: 1.72, high: 2.08, out: 0.3, along: 0.6 }),
  banner: Object.freeze({ every: 5.5, width: 1.9, high: 0.55, drop: 0.25 }),
});

const CANOPY_SHEDS = Object.freeze({ use: "shed", maxLevels: 1, reach: 9, height: 3.35, slab: 0.08, post: 0.09, postEvery: 4.5, edgeLift: 0.25, color: 0xb9bdbe, under: 0x8d9295 });

const LIGHT = Object.freeze({
  pool: Object.freeze({ radius: 3.2, lift: 0.05, color: 0xffc98a, glow: 0.16, shopEvery: 3.2, shopOut: 1.2 }),
  lamps: Object.freeze({ every: 2, height: 3.1, share: 0.09 }),
  glow: Object.freeze({ bulbsMaterial: Object.freeze({ glow: 2.4, roughness: 0.5, warm: null }), tubesMaterial: Object.freeze({ glow: 1.8, roughness: 0.4, warm: null }) }),
});

const CROWD = Object.freeze({ count: 3, lowCount: 0, focus: 4, lowFocus: 2, focusOffset: 2, standers: 0.35, spawnNear: 7, spawnFar: 42, despawn: 52, spread: 3.2, stallGap: 0.4, minRun: 8, tries: 6, reach: 40, standOut: 1.45, pace: list(0.55, 1.05) });

const ATLAS = Object.freeze({ flat: Object.freeze({ columns: 4, rows: 12, cell: list(512, 128) }), upright: Object.freeze({ columns: 16, rows: 2, cell: list(128, 512) }), lowScale: 0.5, glyph: 0.58, small: 0.24, glow: 0.35, roughness: 0.45 });

export const MARKET = Object.freeze({
  fengchia: Object.freeze({
    streets: list("文華路", "逢甲路", "文華路138巷", "文華路162巷"),
    stallStreets: list("文華路", "逢甲路"),
    stallKeepOut: list(...WEST_STALL_KEEP_OUT, ...MOS_STALL_KEEP_OUT),
    facing: Object.freeze({ reach: 14, probe: 2, clear: 2.5, minEdge: 3, step: 0.5 }),
    food: FOOD,
    goods: GOODS,
    goodsShare: 0.3,
    palettes: SIGN_PALETTES,
    stall: STALL,
    signs: SHOP_SIGNS,
    sheds: CANOPY_SHEDS,
    light: LIGHT,
    crowd: CROWD,
    atlas: ATLAS,
    view: 150,
  }),
});
