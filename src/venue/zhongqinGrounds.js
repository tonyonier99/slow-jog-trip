// 規則見 docs/技術規範.md 第 9 節第 187 條「能走與擋得住」：平台、台階、柱、小館、車道牆（尺寸從 city/zhongqinConfig.js 換算，外觀與碰撞同一份數字）。
import { ZQ, ZQ_COURT, ZQ_HALL, ZQ_POLES } from "../city/zhongqinConfig.js";
import { ZQ_GROUNDS } from "./zhongqinGroundsConfig.js";

const freeze = (items) => Object.freeze(items.map((item) => Object.freeze(item)));
const mid = ([a, b]) => (a + b) / 2;
const reach = ([a, b]) => Object.freeze([-(b - a) / 2, (b - a) / 2]);
const rect = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const deck = (xs, zs, low, high, steps) => ({ at: Object.freeze([mid(xs), mid(zs)]), yaw: 0, x: reach(xs), z: reach(zs), low, high, steps, lowSide: 1 });

const T = ZQ.terrace;
const wall = ZQ.front.z[1];
const foot = T.front + T.steps.count * T.steps.run;

const pads = () => [
  deck([T.x[0], ZQ.front.x[0]], [T.back, T.front], T.height, T.height, 0),
  deck([ZQ.front.x[0], T.x[1]], [wall, T.front], T.height, T.height, 0),
  deck(T.steps.x, [T.front, foot], 0, T.height, T.steps.count),
];

const edges = () => [
  [[T.x[0], T.back], [T.x[0], T.front], [T.steps.x[0], T.front], [T.steps.x[0], foot - 0.6]],
  [[T.steps.x[1], foot - 0.6], [T.steps.x[1], T.front], [T.x[1], T.front], [T.x[1], wall]],
];

function masses() {
  const { stair, towerWest, towerEast, corners, corner, west, east, annex, front, slab, arc } = ZQ;
  const closed = corners.filter(({ open }) => !open).map(({ from, dir, z }) => rect(dir > 0 ? [from, from + corner.inner[1]] : [from - corner.inner[1], from], z));
  return [rect(west.x, west.z), rect(slab.x, [arc.back, slab.z[1]]), rect(east.x, east.z), rect(annex.x, annex.z), rect(annex.brick.x, annex.brick.z), rect(stair.outer.x, stair.outer.z), rect(stair.proud.x, stair.proud.z), rect(towerWest.x, towerWest.z), rect(towerEast.x, towerEast.z), rect(front.x, front.z), ...closed];
}

function courtSolids() {
  const { ramp, moat, gate } = ZQ_COURT;
  const { x, z, plinth } = ZQ_HALL;
  return [
    rect([ramp.x[0] - ramp.wall, ramp.x[1] + ramp.wall], ramp.z),
    rect([ramp.x[0] - gate.post, ramp.x[1] + gate.post], [ramp.z[1], ramp.z[1] + 5.8]),
    rect(moat.x, [moat.z, moat.z + moat.thick]),
    rect([x[0] - 0.2, x[1] + plinth.out * 0.4], [z[0] - 0.3, z[1] + 0.2]),
  ];
}

function ringBed() {
  const { centre: [x, z], radius } = ZQ_GROUNDS.ringBed;
  return Array.from({ length: 13 }, (_, index) => (index / 12) * Math.PI * 2).map((angle) => [x + Math.cos(angle) * radius, z + Math.sin(angle) * radius]);
}

function hedgeSolid([[x0, z0], [x1, z1]], width) {
  const size = Math.hypot(x1 - x0, z1 - z0);
  const [nx, nz] = [(-(z1 - z0) / size) * (width / 2), ((x1 - x0) / size) * (width / 2)];
  return [[x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz], [x0 + nx, z0 + nz]];
}

function posts() {
  const open = ZQ.corners.find((spot) => spot.open);
  const { column, inner } = ZQ.corner;
  const under = [0, 0.42, 0.93].map((share) => open.from + share * (inner[1] - column) + column / 2);
  return [...ZQ.portico.columns.map((x) => [x, ZQ.portico.z]), ...under.map((x) => [x, open.z[1] - column / 2]), [under[0], open.z[0] + column], ...ZQ_POLES.at.map((spot) => spot.at)];
}

export function zhongqinGroundSite() {
  const runs = ZQ_GROUNDS.hedges.flatMap(({ box, tint, lines }) => lines.map((line) => ({ line, box, tint, scale: 1, lift: 0 })));
  return Object.freeze({
    view: ZQ_GROUNDS.view,
    stepPads: freeze(pads()),
    edgeStops: Object.freeze([...edges(), ringBed()]),
    solids: freeze([...masses(), ...courtSolids(), ...runs.map(({ line, box }) => hedgeSolid(line, box.width))]),
    hedges: freeze(runs),
    stops: freeze(posts()),
  });
}

// 樹冠葉叢自成一個場地：只在廣場附近畫，遠處由樹自己的遠景卡片代替。
export const zhongqinCrownSite = () => Object.freeze({ view: ZQ_GROUNDS.crownView, crowns: ZQ_GROUNDS.crowns, stops: Object.freeze(ZQ_GROUNDS.crowns.map(({ at }) => at)) });
