// 規則見 docs/技術規範.md 第 9 節第 49、60、79 條（逢甲校舍逐棟照維基共享資源照片；專屬模型在 campusModelConfig.js）。
import { ADMIN_MODELS, LIBRARY_MODELS, QIU_MODELS, SCI_MODELS, SCI_TONE, WENHWA_NORTH_MODELS, WENHWA_SOUTH_MODELS, ZHONGQIN_MODELS } from "./campusModelConfig.js";
import { EE_SPLIT, ENG_COURT, GOV_OUTLINES, INNO_SHRINK, REC_OUTLINE } from "./campusHallLooks.js";
import { CAMPUS_LEVELS, lifted, liftSpec } from "./campusMassConfig.js";
import { ANNEX_BREEZE_EXTRA, ANNEX_EXTRA, XUESI_EXTRA, XUESI_STEPS_EXTRA, ZHONGQIN_EXTRA, xuesiTerrace } from "./campusHallModels.js";
const CAMPUS_DETAIL = Object.freeze({ cooler: 0.35, cage: 0, cageBays: 0, balcony: 0, hood: 0, shed: 0, laundry: 0, awning: 0 });
const BARE_DETAIL = Object.freeze({ ...CAMPUS_DETAIL, cooler: 0 });
const look = (spec) => Object.freeze({ shop: false, grille: false, detail: CAMPUS_DETAIL, ...spec });
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const range = (count, start, step) => list(...Array.from({ length: count }, (_, index) => start + index * step));

const QIU = Object.freeze({ concrete: 0xb7b1a5, fin: 0xbcb6aa, panel: 0xa48a68, band: 0xc0bbb0, sign: 0x4a4845, soffit: 0xb9b4a9, cooler: 0.06 });
// 見 docs/技術規範.md 第 9 節第 142 條「行政大樓」：R07、B69 牆是白的，自己一組牆色（campusSkinConfig.js「行政大樓」）。
const ADMIN = Object.freeze({ white: 0xeeede8, pilaster: 0xf1f0eb });
const ANNEX = Object.freeze({ wall: 0xa7b09f, mint: 0xa8c2b0, screen: 0xe4e6e0, hole: 0x3c4146, canopy: 0xa9aaa5 });
// 見 docs/技術規範.md 第 9 節第 121 條「圖書館上框」：照 B64 西面上框是一道厚的白色框（原本 0.26 公尺灰色薄板看不出來）；照片柱子與上段牆也是白的，牆色 0xa7a8a4 調亮。
// 見 docs/技術規範.md 第 9 節第 123 條「圖書館西面上框」：簷口再調白（照片 B64 上框近白）。
// 見 docs/技術規範.md 第 9 節第 151 條「圖書館東面飛簷」：B66 東面紅磚翼頂只有薄壓簷，出挑 3.6 → 0.7。
const LIBRARY = Object.freeze({ concrete: 0xd4d4cf, brim: 0xf2f2ee, brimThick: 1.2, eastFace: Object.freeze([1, 250]), eastBrim: 0.7 });
// 見 docs/技術規範.md 第 9 節第 142 條「學思樓」：陽台板與樓梯塔改暖灰褐、窗改連續帶窗（R01 每層一整條深色帶窗）。
const XUESI = Object.freeze({ shade: 0xb2ada1, tower: 0xbdb7aa, tone: 0xa9a8a3, stepsOn: 0, towerTop: 41, wingDetailAt: list(-252, -62), window: Object.freeze({ wide: 0.98, tall: 0.5 }) });
// 見 docs/技術規範.md 第 9 節第 90 條「學思樓分段」：主樓 12 層，南翼由北往南 9、9、7 層（層數在 campusMassConfig.js）。
// 南翼外框改照第 95 條：政府分塊平移 (+4.5, +4.0) 對齊 OSM 後的位置（寬約 20 公尺、南端 z −39.7），取代第 90 條的 11 公尺寬、南端 −50.3。
const xuesiRing = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));
const XUESI_WING = Object.freeze([
  Object.freeze({ name: "學思樓南翼一", south: list(-248, -57.35), half: 9.4, ring: xuesiRing([-258.0, -74.2], [-257.7, -57.4], [-238.4, -57.3], [-239.1, -74.6]) }),
  Object.freeze({ name: "學思樓南翼二", south: list(-248, -50.5), half: 8.8, ring: xuesiRing([-257.7, -57.4], [-257.4, -50.3], [-238.8, -50.7], [-238.9, -52.8], [-234.0, -53.0], [-234.2, -57.4]) }),
  Object.freeze({ name: "學思樓南翼三", south: list(-246.5, -40.0), half: 10.4, ring: xuesiRing([-257.4, -50.3], [-257.5, -39.7], [-235.6, -40.3], [-235.9, -49.5], [-233.9, -49.5], [-234.0, -53.0], [-238.9, -52.8], [-238.8, -50.7]) }),
]);
const XUESI_BAR = xuesiRing([-200.7, -95.6], [-262.8, -94.4], [-262.1, -74.2], [-258.2, -74.3], [-247.3, -73.2], [-225.3, -73.9], [-218.1, -74.3], [-200.8, -74.8], [-200.8, -78.7], [-200.9, -87.8]);
const WENHWA = Object.freeze({ northName: "文華創意中心北段", north: 0xcfd0cb, south: 0xb9bab5 });
const ZHONGQIN = Object.freeze({ wall: 0xe4e3dd, tower: 0xe9e8e3, top: 0xdedcd6, hole: 0x4a5258 });

const liftedList = (...items) => lifted(list(...items));
const liftedPorch = (near, spec) => liftSpec(porch(near, spec));
const xuesiLook = ({ name, ...spec }) =>
  look({ wall: "brushed_concrete", tone: XUESI.tone, window: XUESI.window, spandrels: Object.freeze({ storeys: range(CAMPUS_LEVELS[name] - 1, 1, 1), color: XUESI.shade, share: 0.1, out: 1.15 }), name, ...spec });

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
    look({
      name: "丘逢甲紀念館",
      corridor: false,
      detail: Object.freeze({ ...CAMPUS_DETAIL, cooler: QIU.cooler }),
      wall: "brushed_concrete",
      tone: QIU.concrete,
      window: Object.freeze({ wide: 0.86, tall: 0.4 }),
      spandrels: Object.freeze({ storeys: list(1, 2, 3), color: QIU.panel, share: 0.3, out: 0.05 }),
      pilasters: Object.freeze({ every: 4.6, width: 0.42, out: 0.45, above: -3.4, color: QIU.fin }),
      brim: Object.freeze({ out: 0.65, thick: 1.2, drop: 2.9, color: QIU.band, back: 0.2 }),
      porch: liftedPorch(list(-93.5, 277.5), { color: QIU.soffit, width: 9.5, depth: 3.2, low: 4.15, high: 5.15, post: 0.45, sign: { share: 0.86, color: QIU.sign } }),
      models: lifted(QIU_MODELS),
    }),
    look({
      name: "行政大樓",
      corridor: false,
      wall: "white_stucco_02",
      tone: ADMIN.white,
      roof: "paleBlue",
      window: Object.freeze({ wide: 0.84, tall: 0.5 }),
      pilasters: Object.freeze({ every: 4.4, width: 0.35, out: 0.12, above: 0, color: ADMIN.pilaster }),
      models: lifted(ADMIN_MODELS),
    }),
    look({
      name: "行政二館",
      corridor: false,
      wall: "tw_small_tile",
      tone: ANNEX.wall,
      window: Object.freeze({ wide: 0.7, tall: 0.5 }),
      pilasters: Object.freeze({ every: 7.8, width: 0.55, out: 0.3, above: 0.2, color: ANNEX.mint }),
      blocks: liftedList(
        { near: list(-153, 249.3), width: 8.3, low: 3.7, high: 13.6, out: 0.35, color: ANNEX.mint },
        { near: list(-153, 249.3), width: 7.3, low: 4.1, high: 13.2, out: 0.5, color: ANNEX.screen, windows: Object.freeze({ rows: range(9, 4.4, 1.0), cols: 6, size: list(0.42, 0.42), color: ANNEX.hole, proud: 0.03, sill: 0, margin: 0.4, fullOnly: true }) },
      ),
      porch: liftedPorch(list(-153, 249.3), { color: ANNEX.canopy, width: 13, depth: 3.0, low: 3.2, high: 3.7, post: 0.4, sign: { share: 0.02, color: ANNEX.canopy } }),
      models: lifted([...ANNEX_EXTRA, ...ANNEX_BREEZE_EXTRA]),
    }),
    look({
      name: "逢甲大學圖書館",
      detail: BARE_DETAIL,
      corridor: false,
      wall: "brushed_concrete",
      tone: LIBRARY.concrete,
      window: Object.freeze({ wide: 0.95, tall: 0.9 }),
      brim: Object.freeze({ out: 3.6, thick: LIBRARY.brimThick, drop: 0, color: LIBRARY.brim, back: 0.3, trim: list({ near: LIBRARY.eastFace, out: LIBRARY.eastBrim }) }),
      roofTower: Object.freeze({ size: list(26, 6.5, 16), along: 0.5, color: LIBRARY.concrete, mast: null }),
      models: lifted(LIBRARY_MODELS),
    }),
    look({
      name: "忠勤樓",
      corridor: false,
      wall: "tw_small_tile",
      tone: ZHONGQIN.wall,
      // 見 docs/技術規範.md 第 9 節第 133 條「立面逐棟」：R06 忠勤樓窗比原本寬（約占柱距七成）。
      window: Object.freeze({ wide: 0.72, tall: 0.5 }),
      blocks: liftedList(
        { near: list(-225, 208.4), width: 20, low: 15.8, high: 22.4, out: -7, back: 15, color: ZHONGQIN.top },
      ),
      models: lifted([...ZHONGQIN_MODELS, ...ZHONGQIN_EXTRA]),
    }),
    // 見 docs/技術規範.md 第 9 節第 162 條「科航四面一致」。
    look({ name: "科學與航太館", detail: BARE_DETAIL, corridor: false, wall: "brushed_concrete", tone: SCI_TONE, window: Object.freeze({ wide: 0.82, tall: 0.56 }), models: lifted(SCI_MODELS) }),
    xuesiLook({ name: "學思樓", blocks: liftedList({ near: list(-222, -74.1), width: 6.5, low: 0, high: XUESI.towerTop, out: 1.8, color: XUESI.tower }), models: lifted(XUESI_EXTRA) }),
    ...XUESI_WING.map(({ name, south, half }, index) => xuesiLook({ name, detailAt: XUESI.wingDetailAt, models: lifted([...xuesiTerrace(south, CAMPUS_LEVELS[name], half), ...(index === XUESI.stepsOn ? XUESI_STEPS_EXTRA : [])]) })),
    look({ name: "文華創意中心", corridor: false, wall: "brushed_concrete", tone: WENHWA.south, detail: BARE_DETAIL, window: Object.freeze({ wide: 0.5, tall: 0.42 }), models: lifted(WENHWA_SOUTH_MODELS) }),
    look({ name: WENHWA.northName, corridor: false, wall: "brushed_concrete", tone: WENHWA.north, detail: BARE_DETAIL, window: Object.freeze({ wide: 0.78, tall: 0.5 }), models: lifted(WENHWA_NORTH_MODELS) }),
    look({ name: "共善樓", clutter: false, corridor: false, wall: "brushed_concrete", tone: VIRTUOS_TONE, ramp: VIRTUOS, window: Object.freeze({ wide: 0.93, tall: 0.86 }), detail: BARE_DETAIL }),
  ),
});

// 見 docs/技術規範.md 第 9 節第 80 條：文華創意中心在摩斯門斷開成南北兩段，原本 OSM 外框的第一點落在南段內所以被取代。
// 第 149 條「摩斯門比例」：通道寬 15.5→10（z −44.25～−34.25），兩段各往通道伸 2.75 公尺、沿原本的東西牆斜率。
const ring = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));
export const CAMPUS_ADDITIONS = Object.freeze({
  fengchia: Object.freeze([
    Object.freeze({ name: WENHWA.northName, use: "university", levels: CAMPUS_LEVELS[WENHWA.northName], ring: ring([-271.77, -44.25], [-266.07, -44.25], [-267.9, -97.5], [-273.6, -97.3]) }),
    Object.freeze({ name: "文華創意中心", use: "university", levels: CAMPUS_LEVELS.文華創意中心, ring: ring([-270.0, 13.0], [-263.9, 12.8], [-265.73, -34.25], [-271.41, -34.25]) }),
    Object.freeze({ name: "學思樓", use: "university", levels: CAMPUS_LEVELS.學思樓, inPlace: true, ring: XUESI_BAR }),
    ...XUESI_WING.map(({ name, ring: wing }) => Object.freeze({ name, use: "university", levels: CAMPUS_LEVELS[name], ring: wing })),
    ...EE_SPLIT,
    ENG_COURT,
    INNO_SHRINK,
    REC_OUTLINE,
    ...GOV_OUTLINES,
  ]),
});
