// 規則見 docs/技術規範.md 第 9 節第 141 條（193 縣道牆：波浪座椅牆＋碎石馬賽克、斜亂石、素水泥牆、牆頂草帶、鍍鋅管活動欄杆、椰子樹穴）。
const look = (tint, roughness, metalness = 0) => Object.freeze({ tint, roughness, metalness });
const textured = (texture, tint, meters, roughness = 0.9) => Object.freeze({ texture, tint, meters, roughness });

// 見 docs/技術規範.md 第 9 節第 157 條「193 縣道外牆」。
export const ROAD_WALL_LOOKS = Object.freeze({
  // 亂石色與鐵管欄色見第 173 條（wall_close、D10、D13：石塊偏深、鐵管欄是舊的鍍鋅灰褐，不是亮白）。
  riverRubble: textured("river_small_rocks", 0xe6e0d2, 4.2),
  // 第 173 條：場內草坡斜面用凹凸貼圖會在逆光面亮成一片碎點，所以這組草不用凹凸。
  wallGrass: Object.freeze({ ...textured("grass_004", 0x7f9559, 1.6, 1), flat: true }),
  galv: look(0x8f8b80, 0.55, 0.45),
});

// 見 docs/技術規範.md 第 9 節第 173 條「193 縣道外牆沿線變化」：[離東北端公尺, 高]；東北段（D13、D14）只比座椅高一點、沒有亂石，中段（D11、D12）往西南升高，wall_wide 以西是全高亂石牆。
const WALL_PROFILE = Object.freeze([[0, 0.85], [55, 0.95], [85, 1.5]].map((point) => Object.freeze(point)));
const RUBBLE_PROFILE = Object.freeze([[0, 0], [75, 0], [90, 1.08]].map((point) => Object.freeze(point)));

export const ROAD_WALL = Object.freeze({
  height: 1.5,
  profile: WALL_PROFILE,
  step: 1.5,
  depth: 0.5,
  cap: Object.freeze([0.55, 0.06]),
  grass: Object.freeze({ width: 0.42, thick: 0.02, material: "wallGrass" }),
  rubble: Object.freeze({ profile: RUBBLE_PROFILE, batter: 0.45, material: "riverRubble" }),
  berm: Object.freeze({ width: 1.2, below: 0.04, material: "wallGrass", stop: 0.35 }),
  // 見 docs/技術規範.md 第 9 節第 176 條「水泥帶暗縫」（wall_close：水泥帶約每 3.6 公尺一道深色直縫，間距推測）。
  joints: Object.freeze({ every: 3.6, width: 0.035, proud: 0.004, material: "archDark" }),
  seat: Object.freeze({
    // 見 docs/技術規範.md 第 9 節第 176 條「座椅牆顏色」：改用牆身同一種水泥（淺灰），不另開材質。
    material: "concrete",
    back: 0.85,
    depth: 0.5,
    inset: 1.2,
    lengths: Object.freeze([6.4, 5.2, 7.0, 5.8, 4.6, 6.8]),
    gap: 0.25,
    step: 0.35,
    wave: Object.freeze({ mid: 0.6, swing: 0.14, period: 6.2 }),
    stop: Object.freeze({ every: 1, radius: 0.35 }),
  }),
  mosaic: Object.freeze({ share: 0.62, min: 2.2, max: 4.3, minSegment: 3, height: 0.34, lift: 0.27, proud: 0.012, material: "seatMosaic" }),
  fence: Object.freeze({ height: 1.1, panel: 2.2, gap: 0.12, tube: 0.045, sides: 6, corner: 0.16, cornerSteps: 3, foot: 0.08, material: "galv", bars: 0x8d897f }),
  pit: Object.freeze({ size: 1.1, curb: Object.freeze([0.05, 0.012]), lift: 0.21, soil: Object.freeze({ thick: 0.01, sink: 0.025 }), material: "wallGrass", reach: 4 }),
});

// 規則見 docs/技術規範.md 第 9 節第 9 條例外與第 141 條（碎石馬賽克花朵圖）；第 157 條「193 縣道外牆」。
export const SEAT_MOSAIC = Object.freeze({
  pixels: Object.freeze([1024, 128]),
  margin: 5,
  chip: 15,
  petalChip: 9,
  jitter: 0.3,
  fill: 0.62,
  grout: 0xaba79f,
  whites: Object.freeze([0xf3f1ec, 0xe9e6df, 0xdedad1, 0xf7f6f2, 0xd3d0c8]),
  rim: Object.freeze({ color: 0xbdb9b0, width: 3 }),
  flower: Object.freeze({ radius: Object.freeze([0.33, 0.4]), petals: 7, petalLength: 1, petalWidth: 0.3, core: 0.26, wobble: 0.14 }),
  palette: Object.freeze({
    purple: Object.freeze([0x7a4fa3, 0x64408c]),
    pink: Object.freeze([0xe07aa4, 0xc95b8c]),
    rose: Object.freeze([0xc73d5c, 0xa8304d]),
    yellow: Object.freeze([0xeec63e, 0xd9a92b]),
    blue: Object.freeze([0x4f80c4, 0x3c69aa]),
    sky: Object.freeze([0x8db8dc, 0x72a2cc]),
    orange: Object.freeze([0xe58c3c, 0xcf7428]),
  }),
  cores: Object.freeze([0xf2d14a, 0xfaf7ef, 0x5a3b7a]),
  variants: Object.freeze([
    Object.freeze({ seed: 11, flowers: Object.freeze(["purple", "yellow", "pink", "blue", "rose", "purple"]) }),
    Object.freeze({ seed: 23, flowers: Object.freeze(["rose", "sky", "yellow", "purple", "pink"]) }),
    Object.freeze({ seed: 37, flowers: Object.freeze(["blue", "pink", "orange", "purple", "yellow", "rose", "sky"]) }),
    Object.freeze({ seed: 53, flowers: Object.freeze(["yellow", "purple", "rose", "blue", "pink", "purple"]) }),
  ]),
  roughness: 0.42,
  alphaTest: 0.5,
  anisotropy: 8,
});
