// 規則見 docs/技術規範.md 第 9 節第 103 條：花蓮高中校舍立面補件（走廊、柱列、欄杆、屋頂水塔、樓梯間屋突、館名）。座標取自 OSM 外框（plan.json），樓高照 meilunSchoolConfig.js 的 3.6。
const f = Object.freeze;
const COURTYARD = f([158, -254]);
const INNER_SOUTH = f([210, -256]);
const INNER_NORTH = f([184, -224]);
const LAWN_SIDE = f([100, -195]);
// 規則見 docs/技術規範.md 第 9 節第 141 條（白色兩層舊樓陽台是矮牆加直欄杆，照 campus_4、campus_5；哪一棟是推測）。
const OLD_BALCONY = 0.25;

export const SCHOOL_FACADES = f({
  meilun: f({
    storey: 3.6,
    // 規則見 docs/技術規範.md 第 9 節第 148 條（走廊深 1.2 → 2.4、水塔放大）。
    corridor: f({ depth: 2.4, slab: 0.24, parapet: 0.8, wall: 0.14, rail: 1.1, bar: f([0.06, 0.05]), column: 0.42, every: 4.2, plinth: 0.9, parapetFace: "tile" }),
    // 第 119 條：走廊柱旁落水管、近看材質（洗石子、油漆牆裙、樓板水痕），貼圖都是專案原有的。
    pipes: f({ every: 3, offset: 1, radius: 0.06, gap: 0.03, low: 0.12, sides: 8 }),
    closeUp: f({
      view: 60,
      skins: f({
        pebble: f({ texture: "pebble_embedded_concrete", meters: 1.0, gain: 2.3, roughness: 0.9, shadow: false }),
        // 規則見 docs/技術規範.md 第 9 節第 122 條（牆裙）。
        dado: f({ texture: "white_stucco_02", meters: 2.0, gain: 1.4, roughness: 0.55, shadow: false, parts: f(["dado", "trim", "pane"]) }),
        stain: f({ texture: "concrete_wall_007", meters: 3.2, gain: 1.45, roughness: 0.85, shadow: false, parts: f(["stain", "peel"]) }),
      }),
      colors: f({ pebble: 0xe2e0da, dado: 0xc4e8bc, trim: 0x8fbf88, peel: 0xc9d6c2, stain: 0xf2f0ea, pane: 0x2e3a40 }),
      floor: f({ top: 0.12, tread: 0.32, rise: 0.06 }),
      skirt: f({ height: 0.9, grow: 0.04 }),
      dado: f({ proud: 0.13, thick: 0.015, kick: 0.15, high: 1.0, trim: 0.05 }),
      peel: f({ every: 3, offset: 2, width: 0.55, high: 0.22, thick: 0.004, lift: 0.002 }),
      fascia: f({ proud: 0.006, thick: 0.012, lip: 0.35 }),
      // 規則見 docs/技術規範.md 第 9 節第 127、129 條（樓梯間）。
      stair: f({ wall: 0.2, out: 0.04, window: f([0.7, 0.55]), windowLift: 2.4, proud: 0.015, stopEvery: 0.5, stopRadius: 0.15 }),
    }),
    corridors: f([
      // 信義樓層數見 docs/技術規範.md 第 9 節第 163 條「信義樓五層樓梯塔」（翼四層；屋頂欄杆、水塔、屋突同步）。
      f({ name: "信義樓", from: f([179.8, -315.9]), to: f([223.3, -280.4]), toward: COURTYARD, levels: 4 }),
      // 和平樓臨海端讓給弧形玻璃樓，見 docs/技術規範.md 第 9 節第 171 條「第三輪：弧形玻璃樓」。
      f({ name: "和平樓", from: f([223.3, -280.4]), to: f([255.6, -255.2]), toward: COURTYARD, levels: 3 }),
      f({ name: "綜合大樓", from: f([117.8, -227.9]), to: f([134.8, -216.2]), toward: COURTYARD, levels: 5 }),
      f({ name: "忠孝樓", from: f([210.0, -282.5]), to: f([186.0, -253.3]), toward: COURTYARD, levels: 2, parapet: OLD_BALCONY }),
      f({ name: "忠孝樓", from: f([179.1, -258.7]), to: f([166.7, -244.5]), toward: COURTYARD, levels: 2, parapet: OLD_BALCONY }),
      f({ name: "忠孝樓", from: f([173.7, -238.6]), to: f([164.6, -227.7]), toward: COURTYARD, levels: 2, parapet: OLD_BALCONY }),
      f({ name: "仁愛樓", from: f([226.8, -257.9]), to: f([207.1, -234.2]), toward: INNER_SOUTH, levels: 2, parapet: OLD_BALCONY }),
      // 見 docs/技術規範.md 第 9 節第 163 條「仁愛樓拆棟」。
      f({ name: "仁愛樓北段", from: f([200.2, -227.0]), to: f([182.4, -205.5]), toward: INNER_NORTH, levels: 4 }),
    ]),
    // 見 docs/技術規範.md 第 9 節第 152 條（和平樓第 3 邊貼信義樓牆不立；信義樓外框照 plan.json）。信義樓臨街那面與西端不立欄杆見第 226 條「信義樓背面」。
    roofRails: f([
      f({ ring: f([f([223.3, -280.4]), f([266, -247.1]), f([273.4, -255.2]), f([229.6, -287.9])]), levels: 3, height: 1.1, every: 1.5, post: 0.04, open: f([3]) }),
      f({ ring: f([f([185.1, -322.8]), f([179.8, -315.9]), f([223.3, -280.4]), f([229.6, -287.9])]), levels: 4, height: 1.1, every: 1.5, post: 0.04, open: f([0, 3]) }),
    ]),
    tank: f({ radius: 1.05, height: 2.3, stand: 0.8, legs: 0.1, sides: 14 }),
    tanks: f([f({ at: f([190.6, -313.2]), levels: 4 }), f({ at: f([193.0, -311.2]), levels: 4 }), f({ at: f([269.2, -251.3]), levels: 3 }), f({ at: f([110.5, -219.0]), levels: 5 }), f({ at: f([119.8, -123.1]), levels: 4 })]),
    stairHouses: f([
      f({ at: f([219.5, -289.0]), size: f([4.2, 3.0, 5.0]), yaw: -0.886, levels: 4 }),
      f({ at: f([236.0, -273.0]), size: f([4.2, 3.0, 5.0]), yaw: -0.912, levels: 3 }),
      f({ at: f([127.0, -208.0]), size: f([4.0, 3.0, 4.5]), yaw: -0.6, levels: 5 }),
    ]),
    // 規則見 docs/技術規範.md 第 9 節第 146 條（綜合大樓頂樓退縮）。
    penthouses: f([f({ at: f([120.3, -214.85]), size: f([12, 3.4, 9]), yaw: -0.607, levels: 5, paint: "pinkWall", coping: f({ material: "porchBrown", out: 0.25, thick: 0.3 }), windows: f({ material: "hexGlass", size: 0.6, every: 1.8, lift: 1.6, proud: 0.04 }) })]),
    names: f([
      f({ text: "信義樓", corridor: 0, share: 0.5, size: f([3.0, 0.7]) }),
      f({ text: "和平樓", corridor: 1, share: 0.5, size: f([3.0, 0.7]) }),
      f({ text: "綜合大樓", shown: "樓大合綜", corridor: 2, share: 0.5, size: f([3.6, 0.65]), porch: 0, arc: f({ size: f([0.72, 0.72]), gap: 0.03, from: 0.14, to: 0.86 }) }),
    ]),
    // 規則見 docs/技術規範.md 第 9 節第 141 條（綜合大樓入口雨遮，位置是推測）；第 143 條照 campus_8 改弧形前緣、白色小磁磚圓柱、字由右往左讀。
    porches: f([f({ corridor: 2, share: 0.5, width: 8.0, reach: 4.2, bulge: 1.3, low: 3.0, thick: 0.95, column: 0.36, columnSpread: 2.8, inset: 0.9, sides: 20, paint: "porchBrown", columnPaint: "tileColumn" })]),
    // 規則見 docs/技術規範.md 第 9 節第 143 條（綜合大樓：入口上方每層弧形陽台照 campus_8；面草地那面三、四樓弧形外凸陽台＋深色窗帶照 campus_7）。
    bows: f([
      f({ from: f([117.8, -227.9]), to: f([134.8, -216.2]), toward: COURTYARD, span: f([6.1, 14.5]), near: 2.4, bulge: 0.9, floors: f([1, 2, 3, 4]), slab: 0.22, parapet: f({ height: 1.0, material: "tile" }), material: "white" }),
      f({ from: f([106.2, -214.0]), to: f([122.4, -201.3]), toward: LAWN_SIDE, span: f([3.6, 15.4]), near: 0, bulge: 1.6, floors: f([2, 3]), slab: 0.25, parapet: f({ height: 1.05, material: "pinkWall" }), glass: f({ material: "glass", inset: 0.25 }), material: "white", cap: f({ out: 0.3, thick: 0.35 }) }),
    ]),
    // 規則見 docs/技術規範.md 第 9 節第 143 條（綜合大樓面草地那面兩根直通屋頂的淺綠玻璃圓柱樓梯間，照 campus_7；位置照照片比例推測）。
    // 規則見 docs/技術規範.md 第 9 節第 146 條（玻璃圓柱樓梯間）。
    towers: f([
      f({ from: f([106.2, -214.0]), to: f([122.4, -201.3]), toward: LAWN_SIDE, at: 2.0, out: 0.32, radius: 0.36, height: 19.4, sides: 12, rings: f({ material: "sash", out: 0.03, height: 0.15 }) }),
      f({ from: f([106.2, -214.0]), to: f([122.4, -201.3]), toward: LAWN_SIDE, at: 17.0, out: 0.32, radius: 0.36, height: 19.4, sides: 12, rings: f({ material: "sash", out: 0.03, height: 0.15 }) }),
    ]),
    letters: f({ ink: 0xc09a4e, roughness: 0.4, metalness: 0.45, lift: 0.05, gap: 0.02 }),
  }),
});
