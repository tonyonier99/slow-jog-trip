import { EAST_TRACK_FENCE } from "./eastGateConfig.js";
import { FCU_STAND } from "./fcuStandConfig.js";

const SLIM_POLE = Object.freeze({ girth: 0.55 });
const SMALL_BLEACHER = Object.freeze({ length: 4.7, rows: 4, tread: 0.55, riser: 0.34, railed: false });
const LARGE_BLEACHER = Object.freeze({ length: 12, rows: 7, tread: 0.45, riser: 0.38, railed: true });
const segment = (along, ...strips) => Object.freeze({ along: Object.freeze(along), strips: Object.freeze(strips.map((strip) => Object.freeze(strip))) });
const lanes = (count) => Object.freeze({ straight: 84.39, radius: 36.5, lanes: count, laneWidth: 1.22 });

export const THIN_LINE = Object.freeze({ minHalfPixels: 0.7, padPixels: 1, maxGrow: 400, boost: 2.5, aheadMeters: 1, roughness: 0.8, order: Object.freeze({ base: -4, marks: -3 }), wear: Object.freeze({ meters: 0.3, fineMeters: 0.05, from: 0.42, to: 0.78, alpha: 0.85, dirtMeters: 4.5, dirt: 0.74, chipMeters: 0.03, chip: Object.freeze([0.74, 0.8]), chipFade: Object.freeze([0.4, 1.2]), grainMeters: 0.006, grain: 0.35 }) });

export const TRACK = Object.freeze({
  measure: Object.freeze({ first: 0.3, others: 0.2 }),
  stepMeters: 2,
  startClear: 1,
  lift: 0.03,
  texture: "sand_01",
  tile: 1.1,
  roughness: 0.82,
  relief: 0.35,
  line: Object.freeze({ width: 0.05, lift: 0.042, color: 0xe2dfd6 }),
  crossLine: Object.freeze({ width: 0.05, startBack: 100, staggerLaps: 1 }),
  numbers: Object.freeze({ size: 0.95, wide: 0.95, back: 1.3, lift: 0.046, pixels: 128, anisotropy: 8, font: '700 104px "Helvetica Neue", Arial, sans-serif', ink: "#f1efe8" }),
  guide: Object.freeze({ withinDeg: 50 }),
  names: Object.freeze({ lane: "跑道 第 {} 道", infield: "內場" }),
});

export const INFIELD = Object.freeze({
  lift: 0.022,
  zoneLift: 0.026,
  apronLift: 0.024,
  vergeLift: 0.012,
  grass: Object.freeze({ texture: "leafy_grass", tile: 2.2, tint: 0x8fb873 }),
  meadow: Object.freeze({ texture: "leafy_grass", tile: 2.6, tint: 0xa9b56e }),
  sand: Object.freeze({ texture: "sand_01", tile: 2.4, tint: 0xd8c9a4 }),
});

// 規則見 docs/技術規範.md 第 9 節第 77 條：擋住視線的那棟最矮處當幾公尺高、網格外框往外放幾公尺才算整個躲住。
export const SCREEN_CULL = Object.freeze({ height: 12, margin: 1 });

export const ATHLETES = Object.freeze({
  jog: Object.freeze({ gait: "jog", pace: Object.freeze([2.2, 3.3]), lanes: Object.freeze([1, 5]) }),
  walk: Object.freeze({ gait: "walk", pace: Object.freeze([1.25, 1.7]), lanes: Object.freeze([5, 8]) }),
  sprint: Object.freeze({ gait: "sprint", pace: Object.freeze([6, 7]), easy: Object.freeze([2.4, 2.9]), lanes: Object.freeze([2, 4]) }),
  stroll: Object.freeze({ pace: Object.freeze([0.9, 1.3]), pause: Object.freeze([2, 7]), reach: Object.freeze([8, 32]), tries: 10, inside: 2.5, step: 1, clear: 0.7 }),
  shuttle: Object.freeze({ pace: Object.freeze([2.4, 3]), rest: 1.4 }),
  pass: Object.freeze({ ahead: 6, behind: 1.5, side: 0.9, shift: 1.22, perSecond: 1.4 }),
  fade: 0.35,
  turnPerSecond: 6,
  swingSeconds: Object.freeze([1.1, 1.5]),
  clips: Object.freeze({
    idle: "Idle_Loop",
    swing: "Idle_Loop",
    boxing: "Punch_Jab",
    stretch: "Crouch_Idle_Loop",
    kneel: "Fixing_Kneeling",
    talk: "Idle_Talking_Loop",
    pushWall: "Push_Loop",
    sit: "Sitting_Idle_Loop",
    sitTalk: "Sitting_Talking_Loop",
    dance: "Dance_Loop",
  }),
  seat: Object.freeze({ in: 0.25, margin: 2 }),
  body: 0.35,
  cull: Object.freeze({ behind: 8, slowBeyond: 70, hideBeyond: 210, lowHideBeyond: 120, thinBeyond: 100, thinKeep: 2, slowEvery: 3, shadowWithin: 45, lookEvery: 0.4 }),
});

export const HITS = Object.freeze({
  trust: 0.5,
  minSpeed: 1.8,
  radius: 0.5,
  low: 0.8,
  high: 1.95,
  headFrom: 1.45,
  memorySeconds: 8,
  knockAfter: 3,
  downSeconds: 4,
  spared: Object.freeze(["sit", "sitTalk"]),
  clips: Object.freeze({ chest: "Hit_Chest", head: "Hit_Head", down: "Death01" }),
});

export const PITCH = Object.freeze({
  line: Object.freeze({ width: 0.12, lift: 0.034, color: 0xf4f2ec }),
  centreCircle: 9.15,
  penalty: Object.freeze({ depth: 16.5, width: 40.32, spot: 11, arc: 9.15 }),
  goalArea: Object.freeze({ depth: 5.5, width: 18.32 }),
  cornerArc: 1,
  arcStepDeg: 6,
});

const loop = (name, offset, kind = "path") => Object.freeze({ name, offset, kind });
const row = (from, to, count) => Array.from({ length: count }, (_, index) => Object.freeze([from[0] + ((to[0] - from[0]) * index) / (count - 1), from[1] + ((to[1] - from[1]) * index) / (count - 1)]));
const item = (kind, at, faceDeg = 0, extra = {}) => Object.freeze({ kind, at: Object.freeze(at), faceDeg, ...extra });

const OUTER = 36.5 + 8 * 1.22;

// 見 docs/技術規範.md 第 9 節第 213 條「193 縣道樹種」：第幾棵是蒲葵、樹高倍率多少，其他是椰子。
const COAST_FANS = Object.freeze({ 4: 0.7, 6: 0.62, 12: 0.32, 13: 0.32, 15: 0.62, 18: 0.7 });
const coastRow = (spots) => ({
  palms: Object.freeze(spots.flatMap((spot, index) => (COAST_FANS[index] ? [Object.freeze([...spot, COAST_FANS[index]])] : []))),
  coconuts: Object.freeze(spots.filter((_, index) => !COAST_FANS[index])),
});

export const VENUES = Object.freeze({
  fengchia: Object.freeze({
    size: 600,
    track: Object.freeze({ ...lanes(8), centre: Object.freeze([0, 0]), axisDeg: -1.2, chute: 18 }),
    colors: Object.freeze({ track: 0xb5543f, dZone: 0xb0503d, apron: 0xb0503d, band: 0x4a8a62 }),
    infield: Object.freeze({ surface: "grass", length: 100, pitch: null }),
    // 見 docs/技術規範.md 第 9 節第 198 條「跑道外圈」：along 沿跑道公尺數，strips 是 [地面, 從跑道外緣, 到]。
    apron: Object.freeze({
      width: 3.6,
      band: 2,
      verge: 0,
      segments: Object.freeze([
        segment([0, 7.2], ["band", 0, 6.7]),
        segment([7.2, 62.2], ["band", 0, 3.7], ["apron", 3.7, 6.7]),
        segment([62.2, 84.4], ["band", 0, 6.7]),
        segment([84.4, 199.06], ["apron", 0, 5.6]),
        segment([199.06, 338], ["lawn", 0, 6.6]),
      ]),
    }),
    lineFade: 0.62,
    lide: true,
    start: Object.freeze({ lane: 4, along: 6 }),
    stands: Object.freeze([
      // 見 docs/技術規範.md 第 9 節第 198 條「看台」。
      Object.freeze({ style: "campus", at: Object.freeze([2.1, -(OUTER + 6.7)]), faceDeg: 90, length: FCU_STAND.half * 2, rows: FCU_STAND.seats.rows, title: "Go! 逢甲大學 全校師生運動會" }),
    ]),
    kit: Object.freeze([
      item("rugbyPosts", [-49.4, 0], 0),
      item("rugbyPosts", [49.4, 0], 180),
      item("smallGoal", [-57, 30], 20),
      item("smallGoal", [-62, 2], -10),
      item("smallGoal", [-57, -15], 60),
      item("smallGoal", [-69, -8], 100),
      item("shotCircle", [-66, 16], 0),
      item("hurdle", [-60, -22], 15),
      item("hurdle", [-63.5, -24], 15),
      item("hurdle", [-72, 6], 90),
      item("smallGoal", [-53.8, -63.8], 90),
      item("smallGoal", [-69.8, -63.8], 90),
      item("longJump", [22, -(OUTER + 2.2)], -90),
      item("bars", [72, OUTER + 9], 0),
      item("bars", [79, OUTER + 9], 0),
      item("blocks", [-57.6, -(36.5 + 8.6)], 0),
      item("bench", [30, OUTER + 4], -90),
      item("bench", [20, OUTER + 4], -90),
      item("bench", [46, OUTER + 4], -90),
      item("cones", [10, 12], -90, { count: 6, gap: 5 }),
      item("cones", [10, 20], -90, { count: 6, gap: 5 }),
      // 見 docs/技術規範.md 第 9 節第 198 條「燈柱」。
      item("lightPole", [-36.2, -70.3], -90, SLIM_POLE),
      item("lightPole", [44.6, -70.3], -90, SLIM_POLE),
      item("lightPole", [-34.1, -101.3], 90, SLIM_POLE),
      item("lightPole", [60.4, -103.7], 90, SLIM_POLE),
      // 見 docs/技術規範.md 第 9 節第 198 條「小看台」：看台前四座鋁梯座、立德前面一座大的。
      ...[35.4, 30.7, -18, -23.6].map((u) => item("bleacher", [u, -52.4], 90, SMALL_BLEACHER)),
      item("bleacher", [-92.9, -5.2], 0, LARGE_BLEACHER),
      // 見 docs/技術規範.md 第 9 節第 179 條「東側步道矮鐵網」。
      item("fence", EAST_TRACK_FENCE.at, 0, EAST_TRACK_FENCE),
    ]),
    people: Object.freeze({
      joggers: 9,
      walkers: 8,
      sprinters: 2,
      strollers: 5,
      shuttles: Object.freeze([Object.freeze({ from: [10, 12], to: [35, 12] }), Object.freeze({ from: [35, 20], to: [10, 20] })]),
      dancers: Object.freeze({ at: [60, -6], faceDeg: 180, rows: 2, columns: 4, gap: 2.2 }),
      spots: Object.freeze([
        item("swing", [-60, -(OUTER + 6)], 90),
        item("swing", [-55, -(OUTER + 7)], 90),
        item("swing", [40, OUTER + 4.4], -90),
        item("boxing", [-64, -6], 0),
        item("stretch", [-55, 22], 0),
        item("stretch", [66, 20], 180),
        item("kneel", [-58.4, -(36.5 + 8.6)], 0),
        item("talk", [58, OUTER + 4], 60),
        item("talk", [59.2, OUTER + 4.8], -120),
        item("talk", [-52, -(OUTER + 4)], 0),
        item("talk", [-50.8, -(OUTER + 4.4)], 180),
        item("pushWall", [70, OUTER + 8.3], 0),
        item("sit", [29.4, OUTER + 4], -90),
        item("sit", [19.4, OUTER + 4], -90),
        item("sitTalk", [20.6, OUTER + 4], -90),
      ]),
      seats: 12,
    }),
    surroundings: Object.freeze({ loops: Object.freeze([loop("操場外圈", 8 * 1.22 + 9)]) }),
    osm: Object.freeze({
      track: "relation/6032177",
      stands: Object.freeze(["way/283040777"]),
      skip: Object.freeze(["way/405592867", "way/405592868", "way/405805242"]),
      landmarks: Object.freeze({ 人言大樓: "tower", 體育館: "gym", 攀岩場: "climbing" }),
      lawns: Object.freeze(["way/1094423062"]),
    }),
    // 見 docs/技術規範.md 第 9 節第 154 條「人言雨遮餘裕」：人言大樓（tower）也算擋住。
    screens: Object.freeze(["gym", "tower"]),
    // 見 docs/技術規範.md 第 9 節第 128 條「效能」：只列四層以上、比 SCREEN_CULL.height 高的校舍。
    // 第 187 條「效能」：忠勤樓外框拆成幾塊，高的三塊一起列。
    // 見 docs/技術規範.md 第 9 節第 151 條「人文南效能」：人文社會館（四層、牆頂 18 公尺）也算擋住。
    screenHalls: Object.freeze(["理學大樓", "土木水利館", "學思樓", "建築館", "忠勤樓", "忠勤樓北段", "忠勤樓西塔", "忠勤樓東塔", "工學館", "人文社會館"]),
  }),
  meilun: Object.freeze({
    size: 700,
    track: Object.freeze({ ...lanes(8), centre: Object.freeze([0, 0]), axisDeg: 132.9, chute: 20 }),
    // 跑道色與線的透明度見 docs/技術規範.md 第 9 節第 157 條「跑道」。
    colors: Object.freeze({ track: 0xd06668, dZone: 0xc05c65, apron: 0x3b7656, band: 0x3b7656 }),
    // 規則見 docs/技術規範.md 第 9 節第 127 條（D05、D06 跑道線較淡）。
    lineFade: 0.18,
    // 規則見 docs/技術規範.md 第 9 節第 143 條（D06：內場沒有足球門與球場線）。
    infield: Object.freeze({ surface: "meadow", length: 105 }),
    apron: Object.freeze({ width: 7, band: 0, verge: 15 }),
    start: Object.freeze({ lane: 4, along: 6 }),
    stands: Object.freeze([
      Object.freeze({ style: "county", at: Object.freeze([0.5, -(OUTER + 11.4)]), faceDeg: 90, wing: 28.7, centre: 13, rows: 14, title: "美崙田徑場", chairs: Object.freeze({ span: 42, gap: 0.5, at: 0.4, range: 70 }) }),
    ]),
    // 規則見 docs/技術規範.md 第 9 節第 143 條（D05：彎道看台 6 階、往跑道靠 1.5 公尺但讓出「田徑場外圈」步道；顏色照 2026 街景留藍）。
    arcs: Object.freeze([
      // 背牆材質見第 160 條「彎道看台背牆」；東北彎道（193 縣道那頭）階數見第 176 條「D14 灰色量體」。
      Object.freeze({ from: 81, to: 186, rows: 3, color: 0x38629f, pullIn: 1.5, back: "concrete" }),
      Object.freeze({ from: 330, to: 405, rows: 6, color: 0x38629f, pullIn: 1.5, back: "concrete" }),
    ]),
    kit: Object.freeze([
      item("cauldron", [-(84.39 / 2 + OUTER + 16), -18], 0),
      item("longJump", [30, OUTER + 3.4], -90),
      item("highJump", [-62, 8], 0),
      item("blocks", [-57.6, -(36.5 + 8.6)], 0),
      item("bench", [-16, OUTER + 5.5], -90),
      item("bench", [22, OUTER + 5.5], -90),
      // 見 docs/技術規範.md 第 9 節第 155 條「撐竿跳」「後直道長椅」（位置推測）。
      item("poleVault", [-62, -5], 0),
      item("bench", [-30, OUTER + 5.5], -90),
      item("bench", [-36, OUTER + 5.5], -90),
      // 見 docs/技術規範.md 第 9 節第 155 條「海岸路公園長椅」（路對面公園草地上、面向馬路，位置推測）。
      ...[-60, -20, 30, 70].map((along) => item("bench", [along, OUTER + 29], -90)),
      item("cones", [-20, 14], -90, { count: 5, gap: 5 }),
      item("cones", [-20, 22], -90, { count: 5, gap: 5 }),
      // 規則見 docs/技術規範.md 第 9 節第 141 條（旗桿移進椰子樹列，讓出座椅牆）。
      item("flagpole", [-5.1, OUTER + 10.3], 0),
    ]),
    // 規則見 docs/技術規範.md 第 9 節第 138 條（193 縣道椰子樹靠路緣）。
    ...coastRow(row([-92, OUTER + 10.3], [92, OUTER + 10.3], 19)),
    people: Object.freeze({
      joggers: 7,
      walkers: 7,
      sprinters: 2,
      strollers: 4,
      shuttles: Object.freeze([Object.freeze({ from: [-20, 14], to: [0, 14] }), Object.freeze({ from: [0, 22], to: [-20, 22] })]),
      dancers: Object.freeze({ at: [64, 6], faceDeg: 180, rows: 2, columns: 4, gap: 2.2 }),
      spots: Object.freeze([
        item("swing", [-30, -(OUTER + 4)], 90),
        item("swing", [-26, -(OUTER + 4.6)], 90),
        item("swing", [34, OUTER + 4], -90),
        item("swing", [-66, -12], 0),
        item("boxing", [58, -22], 180),
        item("stretch", [-58, 20], 0),
        item("stretch", [70, 18], 180),
        item("kneel", [-58.4, -(36.5 + 8.6)], 0),
        item("talk", [16, -(OUTER + 4)], 60),
        item("talk", [17.2, -(OUTER + 3.4)], -120),
        item("sit", [-16.6, OUTER + 5.5], -90),
        item("sitTalk", [-15.4, OUTER + 5.5], -90),
        item("sit", [22, OUTER + 5.5], -90),
      ]),
      seats: 14,
    }),
    surroundings: Object.freeze({ loops: Object.freeze([loop("田徑場外圈", 8 * 1.22 + 5)]) }),
    osm: Object.freeze({
      track: "relation/10409916",
      stands: Object.freeze(["way/377075682"]),
      skip: Object.freeze(["relation/10409914"]),
      roadClass: Object.freeze({ 海岸路: "street" }),
      landmarks: Object.freeze({}),
    }),
  }),
});
