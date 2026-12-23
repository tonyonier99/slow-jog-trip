// 規則見 docs/技術規範.md 第 9 節第 199 條：草坪上的弧形石椅、白石板、踏石、玫瑰花圃、黃花灌木、人言磚台與方花缽（世界座標；位置由照片像素打到地面換算，尺寸單位公尺）。
import { LAWN_PARK, ROSE_CURVE } from "../city/lawnParkConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const ring = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const ringOf = (name) => LAWN_PARK.lawns.find((lawn) => lawn.name === name).ring;
const turn = (degrees) => (degrees * Math.PI) / 180;

const ROSE_ROWS = Object.freeze([0.75, 1.75, 2.75]);
const shifted = (points, by) => ring(...points.map(([x, z]) => [Math.max(21, x - by), z]));
const ROSE_GREEN = 0x7f8a58;
const BUSH_GREEN = 0xb0ab4a;

export const PARK = Object.freeze({
  view: 95,
  // 弧形石椅：角度 0 朝東、90 朝南；缺口朝南（樹與步道那一側）。
  seat: Object.freeze({ look: "concrete", width: 0.42, height: 0.46, courses: 3, groove: 0.025, step: turn(15) }),
  seats: list(
    { at: at(57.9, 218.2), radius: 2.5, from: turn(172), to: turn(352) },
    { at: at(42.6, 219.3), radius: 3, from: turn(196), to: turn(338) },
    { at: at(36.4, 219.8), radius: 3.1, from: turn(190), to: turn(330) },
    { at: at(73.6, 219), radius: 2.7, from: turn(180), to: turn(345) },
  ),
  slab: Object.freeze({ look: "parkSlab", thick: 0.07, jitter: 0.02 }),
  // 白色方石板斜路（B02）與接過去的弧形踏石（B09）。
  slabs: list(
    { line: ring([44.4, 208.4], [45.7, 211.4], [47.4, 214.9], [48.4, 217.4], [50.2, 226], [51.6, 236], [53.6, 246], [57.4, 262.4]), size: at(1.5, 0.66), every: 0.88 },
    { line: ring([46.2, 234.4], [47.3, 232.9], [48.7, 231.9], [50.2, 231.2], [51.0, 230.9]), size: at(1.15, 0.3), every: 0.46 },
    // r15 圓石板兩側的踏石。
    { line: ring([-95.4, 222], [-94.9, 226], [-94.2, 233.9]), size: at(1.25, 0.6), every: 0.95, look: "concrete" },
    { line: ring([-90.6, 237], [-84, 237.6], [-77.2, 238.6]), size: at(0.5, 0.9), every: 1.3, look: "concrete" },
  ),
  circle: Object.freeze({ at: at(-93.6, 237), radius: 2.9, thick: 0.08, sides: 40, look: "parkSlab" }),
  curb: Object.freeze({ look: "concrete", width: 0.14, height: 0.07 }),
  curbs: list(
    ringOf("商學北側大草坪"),
    ringOf("丘逢甲東側草坪"),
    ringOf("丘逢甲西側草坪"),
    ringOf("第一招待所草坪"),
  ),
  rose: Object.freeze({
    curve: ROSE_CURVE,
    west: 20.8,
    kerb: Object.freeze({ look: "redTile", width: 0.14, height: 0.13 }),
    soil: Object.freeze({ look: "trodden", lift: 0.045 }),
    rows: Object.freeze(ROSE_ROWS.map((by, index) => Object.freeze({ line: shifted(ROSE_CURVE.slice(index), by), scale: 0.95, lift: 0, tint: ROSE_GREEN }))),
  }),
  bushes: list(
    { line: ring([44.0, 231.4], [45.8, 231.7]), scale: 0.75, lift: 0, tint: BUSH_GREEN },
    { line: ring([52.8, 232.2], [54.6, 231.4], [57.6, 231.4]), scale: 1.35, lift: 0, tint: BUSH_GREEN },
    { line: ring([53.6, 233.6], [57.4, 233.2]), scale: 1.2, lift: 0, tint: BUSH_GREEN },
  ),
  benches: list({ at: at(-71.3, 243.4), yaw: turn(75) }, { at: at(-70.6, 236.6), yaw: turn(78) }, { at: at(-71.6, 230.4), yaw: turn(66) }),
  bench: Object.freeze({ size: Object.freeze([1.7, 0.12, 0.45]), top: 0.44, foot: Object.freeze([0.3, 0.34]), inset: 0.45, look: "concrete" }),
});

// 人言紅磚廣場西側的磚台（B35）：高台面種草與灌木，中間缺口通往西側台階；離平台面的高度。
const NORTH_BED = ring([-79, 147], [-54.8, 147], [-54.8, 181.6], [-66, 180], [-79, 171.6]);
const SOUTH_BED = ring([-79, 187.6], [-66, 190.4], [-54.6, 192], [-54.6, 199.4], [-61.4, 201.6], [-79, 201.6]);
export const PLAZA_BEDS = Object.freeze({
  view: 110,
  wall: Object.freeze({ look: "redTile", width: 0.36, height: 0.42 }),
  cap: Object.freeze({ look: "redTile", height: 0.07, over: 0.04 }),
  top: 0.4,
  beds: list({ ring: NORTH_BED, look: "dryLawn" }, { ring: SOUTH_BED, look: "dryLawn" }),
  pots: list(at(-57.7, 189.4), at(-62, 186), at(-57.2, 186.4)),
  pot: Object.freeze({ size: 1.0, height: 0.4, plant: Object.freeze({ scale: 0.62, lift: 0.26, reach: 0.12 }) }),
  shrubs: list(
    { line: ring([-55.7, 192.9], [-55.7, 199]), scale: 0.85, lift: 0.357, tint: 0x68753e },
    { line: ring([-57, 193], [-65, 191.6]), scale: 0.85, lift: 0.357, tint: 0x68753e },
    { line: ring([-70, 183.4], [-70, 186.6]), scale: 1.0, lift: 0, tint: 0xa8a43c },
  ),
});
