// 規則見 docs/技術規範.md 第 9 節第 49、60、79 條（逢甲校舍逐棟照維基共享資源照片；專屬模型在 campusModelConfig.js）。
import { LIBRARY_MODELS, QIU_STAIRS, SCI_TONE, WENHWA_NORTH_MODELS, WENHWA_SOUTH_MODELS } from "./campusModelConfig.js";
import { EE_SPLIT, ENG_COURT, GOV_OUTLINES, GUEST_OUTLINE, INNO_SHRINK, REC_OUTLINE } from "./campusHallLooks.js";
import { CAMPUS_LEVELS, lifted, liftSpec } from "./campusMassConfig.js";
import { LIBRARY_HALL } from "./libraryHallConfig.js";
import { LIB_EAST } from "./libraryEastConfig.js";
import { XUESI_HALL_MODELS } from "./xuesiHallModels.js";
import { ZQ_COLORS } from "./zhongqinConfig.js";
import { ZHONGQIN_HALL_MODELS } from "./zhongqinModels.js";
import { QIU_COLORS } from "./qiuHallConfig.js";
import { QIU_EDGES, QIU_PARTS, QIU_RING } from "./qiuHallModels.js";
import { SCI } from "./sciAeroConfig.js";
import { SCI_EDGES, SCI_HALL, SCI_PORCH_EDGES } from "./sciAeroModels.js";
import { ADMIN_EDGES, ADMIN_HALL, ADMIN_RING, ANNEX_EDGES, ANNEX_HALL, ANNEX_RING } from "./adminHallModels.js";
const CAMPUS_DETAIL = Object.freeze({ cooler: 0.35, cage: 0, cageBays: 0, balcony: 0, hood: 0, shed: 0, laundry: 0, awning: 0 });
const BARE_DETAIL = Object.freeze({ ...CAMPUS_DETAIL, cooler: 0 });
const look = (spec) => Object.freeze({ shop: false, grille: false, detail: CAMPUS_DETAIL, ...spec });
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const range = (count, start, step) => list(...Array.from({ length: count }, (_, index) => start + index * step));

// 見 docs/技術規範.md 第 9 節第 142 條「行政大樓」：R07、B69 牆是白的，自己一組牆色（campusSkinConfig.js「行政大樓」）。
const ADMIN = Object.freeze({ white: 0xeeede8 });
const ANNEX = Object.freeze({ wall: 0xa7b09f });
const OWN_HALL = Object.freeze({ corridor: false, clutter: false, ownFaces: true, drawnLevels: 2 });
// 見 docs/技術規範.md 第 9 節第 121 條「圖書館上框」：照 B64 西面上框是一道厚的白色框（原本 0.26 公尺灰色薄板看不出來）；照片柱子與上段牆也是白的，牆色 0xa7a8a4 調亮。
// 見 docs/技術規範.md 第 9 節第 123 條「圖書館西面上框」：簷口再調白（照片 B64 上框近白）。
// 見 docs/技術規範.md 第 9 節第 151 條「圖書館東面飛簷」：B66 東面紅磚翼頂只有薄壓簷，出挑 3.6 → 0.7。
const LIBRARY = Object.freeze({ concrete: 0xd4d4cf, brim: 0xf2f2ee, brimThick: LIBRARY_HALL.brimThick, eastFace: LIB_EAST.near, eastBrim: 0 });
// 見 docs/技術規範.md 第 9 節第 185 條：外框的牆只畫一樓，二樓以上是專屬模型（xuesiHallModels.js）。
const XUESI = Object.freeze({ tone: 0xa9a8a3, drawnLevels: 1, wingDetailAt: list(-252, -62), window: Object.freeze({ wide: 0.98, tall: 0.5 }) });
// 南翼外框改照第 95 條：政府分塊平移 (+4.5, +4.0) 對齊 OSM 後的位置（寬約 20 公尺、南端 z −39.7），取代第 90 條的 11 公尺寬、南端 −50.3。
const xuesiRing = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));
const XUESI_WING = Object.freeze([
  Object.freeze({ name: "學思樓南翼一", ring: xuesiRing([-258.0, -74.2], [-257.7, -57.4], [-238.4, -57.3], [-239.1, -74.6]) }),
  Object.freeze({ name: "學思樓南翼二", ring: xuesiRing([-257.7, -57.4], [-257.4, -50.3], [-238.8, -50.7], [-238.9, -52.8], [-236.0, -53.0], [-236.0, -57.4]) }),
  Object.freeze({ name: "學思樓南翼三", ring: xuesiRing([-257.4, -50.3], [-257.5, -39.7], [-235.6, -40.3], [-235.9, -49.5], [-236.0, -49.6], [-236.0, -53.0], [-238.9, -52.8], [-238.8, -50.7]) }),
]);
const XUESI_BAR = xuesiRing([-200.7, -95.6], [-262.8, -94.4], [-262.1, -74.2], [-258.2, -74.3], [-247.3, -73.2], [-225.3, -73.9], [-218.1, -74.3], [-200.8, -74.8], [-200.8, -78.7], [-200.9, -87.8]);
const WENHWA = Object.freeze({ northName: "文華創意中心北段", north: 0xcfd0cb, south: 0xb9bab5 });

const liftedList = (...items) => lifted(list(...items));
const liftedPorch = (near, spec) => liftSpec(porch(near, spec));
const xuesiLook = (spec) => look({ wall: "brushed_concrete", tone: XUESI.tone, window: XUESI.window, corridor: false, detail: BARE_DETAIL, drawnLevels: XUESI.drawnLevels, ...spec });

const porch = (near, { color, width, depth, low, high, post, sign }) =>
  Object.freeze({
    color, post: color, along: 0.5, width, depth, low, high, postSize: post, postInset: 0.3, near,
    soffit: Object.freeze({ height: 0.2, inset: 0.2, color }),
    sign: Object.freeze({ share: sign.share, low: 0.12, high: 0.88, proud: 0.04, color: sign.color }),
    plinth: Object.freeze({ height: 0.1, out: 0.05, color }),
  });

// 見 docs/技術規範.md 第 9 節第 139 條「共善樓」：B55 綠屋頂一路斜到地面，低端原本離地 0.8 公尺，露出一道全黑的牆（巡查 w28、w32 看到的黑色平板）；屋頂草色照 B55 加深加飽和；屋簷封邊改清水模灰；低端起點移到外框西緣 x 106（外框西邊在 103.3～106 斜，原本從 104 起算，x 106 處仍有 0.27 公尺背光牆，巡查 w40 看到一條黑線）。
const VIRTUOS_TONE = 0x59626a;
const VIRTUOS = Object.freeze({
  axis: list(1, 0),
  from: list(106, 0.05),
  to: list(246, 10.5),
  lift: 0.02,
  // 見 docs/技術規範.md 第 9 節第 154 條「共善樓草坡」：B55 草坡是飽和的草綠，原本 0x55793a 在天光下發灰。
  stripes: Object.freeze({ widths: list(2.6, 1.0), colors: list(0x4a8a2a, 0xb8bcb3), lowScale: 2 }),
  eave: Object.freeze({ drop: 1.0, out: 0.04, color: 0x8d908c }),
});

export const CAMPUS_LOOKS = Object.freeze({
  fengchia: list(
    // 見 docs/技術規範.md 第 9 節第 193 條：外觀全部由 qiuHallModels.js 畫，台階沿用。
    look({ name: "丘逢甲紀念館", wall: "brushed_concrete", tone: QIU_COLORS.end, ...OWN_HALL, edgeWindows: QIU_EDGES, models: Object.freeze([...QIU_PARTS.mass, ...QIU_STAIRS]), fine: QIU_PARTS.fine }),
    // 見 docs/技術規範.md 第 9 節第 189 條：兩棟外觀全部由 adminHallModels.js 畫。
    look({ name: "行政大樓", wall: "white_stucco_02", tone: ADMIN.white, ...OWN_HALL, edgeWindows: ADMIN_EDGES, models: ADMIN_HALL.mass, fine: ADMIN_HALL.fine }),
    look({ name: "行政二館", wall: "tw_small_tile", tone: ANNEX.wall, ...OWN_HALL, edgeWindows: ANNEX_EDGES, models: ANNEX_HALL.mass, fine: ANNEX_HALL.fine }),
    look({
      name: "逢甲大學圖書館",
      detail: BARE_DETAIL,
      corridor: false,
      wall: "brushed_concrete",
      tone: LIBRARY.concrete,
      window: Object.freeze({ wide: 0.95, tall: 0.9 }),
      brim: Object.freeze({ out: 3.6, thick: LIBRARY.brimThick, drop: 0, color: LIBRARY.brim, back: 0.3, trim: list({ near: LIBRARY.eastFace, out: LIBRARY.eastBrim }, ...LIBRARY_HALL.west.brim.nears.map((near) => ({ near, out: LIBRARY_HALL.west.brim.out }))) }),
      models: lifted(LIBRARY_MODELS),
    }),
    // 見 docs/技術規範.md 第 9 節第 187 條：牆面全部由 zhongqinModels.js 畫，外框只畫一層、藏在裡面。
    look({ name: "忠勤樓", corridor: false, wall: "white_stucco_02", tone: ZQ_COLORS.reveal, detail: BARE_DETAIL, window: Object.freeze({ wide: 0.5, tall: 0.5 }), drawnLevels: 1, cladOver: true, clutter: false, models: ZHONGQIN_HALL_MODELS }),
    // 見 docs/技術規範.md 第 9 節第 193 條：外觀全部由 sciAeroModels.js 畫。
    look({ name: SCI.name, wall: "brushed_concrete", tone: SCI_TONE, ...OWN_HALL, edgeWindows: SCI_EDGES, models: SCI_HALL.mass, fine: SCI_HALL.fine }),
    look({ name: SCI.porchBox.name, wall: "brushed_concrete", tone: SCI_TONE, ...OWN_HALL, edgeWindows: SCI_PORCH_EDGES }),
    xuesiLook({ name: "學思樓", models: XUESI_HALL_MODELS }),
    ...XUESI_WING.map(({ name }) => xuesiLook({ name, detailAt: XUESI.wingDetailAt, cladOver: true })),
    look({ name: "文華創意中心", drawnLevels: 1, cladOver: true, clutter: false, marketFront: false, corridor: false, wall: "brushed_concrete", tone: WENHWA.south, detail: BARE_DETAIL, window: Object.freeze({ wide: 0.5, tall: 0.42 }), models: lifted(WENHWA_SOUTH_MODELS) }),
    look({ name: WENHWA.northName, marketFront: false, corridor: false, wall: "brushed_concrete", tone: WENHWA.north, detail: BARE_DETAIL, window: Object.freeze({ wide: 0.78, tall: 0.5 }), models: lifted(WENHWA_NORTH_MODELS) }),
    look({ name: "共善樓", clutter: false, corridor: false, wall: "brushed_concrete", tone: VIRTUOS_TONE, ramp: VIRTUOS, window: Object.freeze({ wide: 0.93, tall: 0.86 }), detail: BARE_DETAIL }),
  ),
});

// 見 docs/技術規範.md 第 9 節第 80 條：文華創意中心在摩斯門斷開成南北兩段，原本 OSM 外框的第一點落在南段內所以被取代。
// 第 149 條「摩斯門比例」：通道寬 15.5→10（z −44.25～−34.25），兩段各往通道伸 2.75 公尺、沿原本的東西牆斜率。
const ring = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));
export const CAMPUS_ADDITIONS = Object.freeze({
  fengchia: Object.freeze([
    // 見 docs/技術規範.md 第 9 節第 164 條「第二輪比例」、第 196 條「外框」。
    Object.freeze({ name: WENHWA.northName, use: "university", levels: CAMPUS_LEVELS[WENHWA.northName], ring: ring([-280.9, -44.25], [-275.2, -44.25], [-275.39, -49.85], [-266.26, -49.85], [-267.9, -97.5], [-283.6, -97.3]) }),
    Object.freeze({ name: "文華創意中心", use: "university", levels: CAMPUS_LEVELS.文華創意中心, ring: ring([-271.9, 13.0], [-269.7, 12.95], [-270.4, -8.8], [-272.55, -8.8]) }),
    Object.freeze({ name: "學思樓", use: "university", levels: CAMPUS_LEVELS.學思樓, inPlace: true, ring: XUESI_BAR }),
    ...XUESI_WING.map(({ name, ring: wing }) => Object.freeze({ name, use: "university", levels: CAMPUS_LEVELS[name], ring: wing })),
    ...EE_SPLIT,
    ENG_COURT,
    INNO_SHRINK,
    GUEST_OUTLINE,
    REC_OUTLINE,
    // 見 docs/技術規範.md 第 9 節第 189 條「外框」。
    Object.freeze({ name: "行政大樓", use: "university", levels: CAMPUS_LEVELS.行政大樓, inPlace: true, ring: ADMIN_RING }),
    Object.freeze({ name: "丘逢甲紀念館", use: "university", levels: CAMPUS_LEVELS.丘逢甲紀念館, inPlace: true, ring: QIU_RING }),
    Object.freeze({ name: "行政二館", use: "university", levels: CAMPUS_LEVELS.行政二館, inPlace: true, ring: ANNEX_RING }),
    ...GOV_OUTLINES,
    // 見 docs/技術規範.md 第 9 節第 187 條「外框」。
    Object.freeze({ name: "忠勤樓", use: "university", levels: CAMPUS_LEVELS.忠勤樓, inPlace: true, takes: list(list(-192, 163.5), list(-190, 163.5), list(-190, 165), list(-192, 165)), ring: list(list(-245.9, 183.5), list(-212.4, 183.5), list(-212.4, 204.2), list(-245.9, 204.2)) }),
  ]),
});
