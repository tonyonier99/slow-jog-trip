import { eighthPoint } from "./eighthStreetConfig.js";
import { PLAZA_GATE } from "./eighthPlazaConfig.js";
import { DORM_AT, YARD_PLATE } from "./dormRowConfig.js";
import { FIFTH_HOTEL, FIFTH_HOTEL_AT } from "./fifthHotelConfig.js";
import { MINWU_KIT, minwuPoint } from "./minwuStreetConfig.js";
import { PARK_BOARD } from "./parkLawnConfig.js";

const list = (...items) => Object.freeze(items);
const spec = (fields) => Object.freeze(fields);
const words = (ink) => (text, box, weight = 700) => spec({ text, box: list(...box), ink, weight });
const column = (ink) => (text, [x0, x1], [y0, y1], weight = 700) => [...text].map((char, index, all) => spec({ text: char, box: list(x0, y0 + ((y1 - y0) * index) / all.length, x1, y0 + ((y1 - y0) * (index + 1)) / all.length), ink, weight }));
const [white, dark, blue, red] = ["#f3f6fa", "#3a3d3f", "#26508c", "#b02a2a"].map(words);
const hotelInk = words("#14607e");
const whiteColumn = column("#f7ece6");
const WHITE_BACK = list("#eceeec", "#dcdfdd");

export const BOARD_SHEET = spec({ base: list(1024, 1024), scale: spec({ high: 1, low: 0.5 }), bleed: 3, anisotropy: 8, seed: 7300, view: 130, proud: 0.03, fill: 0.86, family: '"PingFang TC", "Heiti TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif' });

export const BOARD_ARTS = spec({
  exit: spec({ box: list(0, 0, 420, 122), make: "metal", back: list("#1f62b4", "#1a549c"), wear: 0.25, lines: list(white("出口", [0.04, 0.1, 0.52, 0.9], 900), white("限高", [0.58, 0.08, 0.96, 0.48]), white("2.1公尺", [0.56, 0.54, 0.98, 0.92])) }),
  gate: spec({ box: list(0, 130, 220, 396), make: "metal", back: list("#b32a2c", "#9c2326"), wear: 0.25, lines: list(...whiteColumn("訪客請至警衛室", [0.68, 0.92], [0.06, 0.9]), ...whiteColumn("登記換證再入校", [0.39, 0.63], [0.06, 0.9]), ...whiteColumn("車輛減速慢行", [0.1, 0.34], [0.06, 0.78])) }),
  wall: spec({ box: list(430, 0, 590, 112), make: "metal", back: WHITE_BACK, wear: 0.55, lines: list(dark("老屋整修中　請勿進入", [0.05, 0.14, 0.95, 0.62], 900), red("牆面老舊　停車請保持距離", [0.12, 0.66, 0.88, 0.92])) }),
  track: spec({ box: list(230, 130, 790, 216), make: "metal", back: WHITE_BACK, wear: 0.4, lines: list(blue("運動場邊　請減速慢行", [0.05, 0.12, 0.95, 0.6], 900), dark("晨跑民眾多　行車禮讓行人", [0.12, 0.66, 0.88, 0.92])) }),
  guide: spec({ box: list(230, 354, 480, 270), make: "metal", back: list("#1f8069", "#196f5b"), wear: 0.2, lines: list(white("市區", [0.1, 0.1, 0.46, 0.5], 900), white("↑", [0.58, 0.08, 0.9, 0.52], 900), white("海濱步道", [0.06, 0.58, 0.6, 0.9]), white("↶", [0.66, 0.56, 0.92, 0.92], 900)) }),
  totem: spec({ box: list(720, 354, 110, 330), make: "metal", back: list("#a9adaf", "#989c9e"), wear: 0.3, lines: list(...column("#25282a")("運動場入口", [0.14, 0.86], [0.04, 0.8]), blue("→", [0.1, 0.82, 0.9, 0.98], 900)) }),
  sea: spec({ box: list(840, 354, 180, 210), make: "metal", back: WHITE_BACK, wear: 0.35, lines: list(red("注意風浪", [0.06, 0.06, 0.94, 0.34], 900), dark("請勿下海戲水", [0.06, 0.4, 0.94, 0.58]), dark("垃圾請帶走", [0.06, 0.62, 0.94, 0.78]), dark("夜間留意路況", [0.06, 0.8, 0.94, 0.95])) }),
  works: spec({ box: list(230, 634, 260, 250), make: "metal", back: WHITE_BACK, wear: 0.5, lines: list(red("施工告示", [0.1, 0.06, 0.9, 0.34], 900), dark("圍籬內整修中", [0.07, 0.42, 0.93, 0.6]), dark("非工作人員請勿進入", [0.05, 0.66, 0.95, 0.8]), dark("造成不便敬請見諒", [0.05, 0.82, 0.95, 0.94])) }),
  tag: spec({ box: list(500, 634, 180, 130), make: "metal", back: WHITE_BACK, wear: 0.5, lines: list(blue("出入口", [0.1, 0.1, 0.9, 0.5], 900), blue("請勿停車", [0.08, 0.56, 0.92, 0.9])) }),
  hotel: spec({ box: list(230, 900, 450, 56), make: "metal", back: list("#3fb4c6", "#38a9bc"), wear: 0.12, lines: list(...[..."海濱大飯店"].map((char, index) => hotelInk(char, [0.2 + index * 0.13, 0.06, 0.31 + index * 0.13, 0.94], 900))) }),
  wash: spec({ box: list(690, 700, 330, 250), make: "metal", back: list("#a8222c", "#921d26"), wear: 0.3, lines: list(white("手工洗車", [0.06, 0.14, 0.94, 0.6], 900), white("外觀・內裝", [0.18, 0.68, 0.82, 0.88])) }),
});

function face(art, group, { at, facing: [nx, nz], wide, y, out = 0.03 }) {
  const end = (side) => list(at[0] + nx * out + (nz * side * wide) / 2, at[1] + nz * out - (nx * side * wide) / 2);
  return spec({ art, group, from: end(-1), to: end(1), y: list(...y) });
}
const bothSides = (art, group, { facing: [nx, nz], ...rest }) => [face(art, group, { facing: [nx, nz], ...rest }), face(art, group, { facing: [-nx, -nz], ...rest })];
const frameOf = ({ at, toward }) => { const far = Math.hypot(toward[0] - at[0], toward[1] - at[1]); const [ux, uz] = [(toward[0] - at[0]) / far, (toward[1] - at[1]) / far]; return { along: [ux, uz], inward: [-uz, ux], point: (x, z) => [at[0] + ux * x - uz * z, at[1] + uz * x + ux * z] }; };
const turned = (yaw) => [Math.sin(yaw), Math.cos(yaw)];
const roadward = (yaw) => [Math.cos(yaw), -Math.sin(yaw)];

const { sign, u } = PLAZA_GATE;
const gateAt = (s) => eighthPoint(s, u + sign.out + 0.06);
const dorm = frameOf(DORM_AT);
const lane = frameOf({ at: [253.9, -302.6], toward: [274.7, -327.8] });
const hotel = frameOf(FIFTH_HOTEL_AT);
const { porch } = FIFTH_HOTEL;
const { guide, totem, board } = MINWU_KIT;
const hang = roadward(guide.yaw);
export const TOWARD_ROAD = [0.6187, -0.7857];

export const FENCE_POST = spec({ at: minwuPoint(38.2, -15.75), high: 2.35, radius: 0.035, plates: list(spec({ art: "works", wide: 0.78, y: list(1.55, 2.3) }), spec({ art: "tag", wide: 0.42, y: list(1.08, 1.38) })) });
export const BOARDS = list(
  spec({ art: "exit", group: "plaza", from: gateAt(sign.s[0]), to: gateAt(sign.s[1]), y: sign.y }),
  ...bothSides("gate", "school", { at: [113.75, -274.7], facing: turned(-0.73), wide: 1.02, y: [1.54, 3.26], out: 0.045 }),
  face("wall", "school", { at: dorm.point((YARD_PLATE.x[0] + YARD_PLATE.x[1]) / 2, YARD_PLATE.z - 0.05), facing: dorm.inward.map((value) => -value), wide: YARD_PLATE.x[1] - YARD_PLATE.x[0] - 0.06, y: [YARD_PLATE.y[0] + 0.03, YARD_PLATE.y[1] - 0.03], out: 0.02 }),
  face("track", "minwu", { at: board.at, facing: roadward(board.yaw), wide: 3.9, y: [0.74, 1.76], out: 0.045 }),
  face("guide", "minwu", { at: [guide.at[0] + hang[0] * 2.2, guide.at[1] + hang[1] * 2.2], facing: turned(guide.yaw).map((value) => -value), wide: 2.3, y: [4.88, 6.12], out: 0.16 }),
  face("totem", "minwu", { at: totem.at, facing: roadward(totem.yaw), wide: 0.46, y: [0.24, 1.55], out: 0.1 }),
  face("hotel", "minwu", { at: hotel.point((porch.x[0] + porch.x[1]) / 2, porch.z[0]), facing: hotel.inward.map((value) => -value), wide: porch.x[1] - porch.x[0] - 3.2, y: [porch.y[0] + 0.25, porch.y[1] - 0.25], out: 0.07 }),
  ...FENCE_POST.plates.map(({ art, wide, y }) => face(art, "minwu", { at: FENCE_POST.at, facing: TOWARD_ROAD, wide, y, out: 0.07 })),
  face("sea", "park", { at: PARK_BOARD.at, facing: turned(PARK_BOARD.yaw), wide: 0.58, y: [1.17, 1.9], out: 0.11 }),
  ...bothSides("wash", "lane", { at: lane.point(23.2, -4.25), facing: lane.along, wide: 0.96, y: [3.53, 4.22], out: 0.07 }),
);
