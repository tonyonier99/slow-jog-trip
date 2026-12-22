// 規則見 docs/技術規範.md 第 9 節第 189 條「可走」：行政大樓門廊、行政二館入口的可走面、擋邊、柱子與綠籬（尺寸從 city/adminHallConfig.js 換算，外觀與碰撞同一份數字）。
import { ADMIN_GROUNDS } from "../city/adminGroundsConfig.js";
import { ADMIN, ANNEX } from "../city/adminHallConfig.js";
import { ANNEX_PLACE } from "../city/annexHallFaces.js";
import { ADMIN_PLACE } from "../city/adminHallWalls.js";

const list = (items) => Object.freeze(items.map((item) => Object.freeze(item)));
const mid = ([a, b]) => (a + b) / 2;
const reach = ([a, b]) => Object.freeze([-(b - a) / 2, (b - a) / 2]);
const INSIDE = 0.4;
const pad = (place, u, v, y) => ({ at: place.at(mid(u), mid(v)), yaw: place.tilt, x: reach(u), z: reach(v), low: y, high: y, steps: 0, lowSide: 1 });
const rect = (place, [u0, u1], [v0, v1]) => place.ring([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
const around = (centre, half) => [centre - half, centre + half];

function decks() {
  const [P, Q] = [ADMIN.porch, ANNEX.porch];
  const [span, wide] = [around(P.centre, P.deck.half), around(Q.centre, Q.wall)];
  const low = around(Q.centre, Q.wall + 0.35);
  const { step } = ADMIN.west;
  return [
    pad(ADMIN_PLACE, span, [-P.deck.out, INSIDE], P.deck.high),
    pad(ADMIN_PLACE, span, [-P.deck.stepOut, -P.deck.out], P.deck.step),
    pad(ADMIN_PLACE, [-step.out, INSIDE], step.span, step.high),
    pad(ANNEX_PLACE, wide, [-Q.deck.out, INSIDE], Q.deck.high),
    pad(ANNEX_PLACE, low, [-Q.deck.stepOut, -Q.deck.out], Q.deck.step),
    pad(ANNEX_PLACE, [ANNEX.size[0] - INSIDE, ANNEX.size[0] + ANNEX.gate.step.out], ANNEX.gate.canopy.span, ANNEX.gate.step.high),
  ];
}

function solids() {
  const { centre, columns, column, inner } = ADMIN.porch;
  const { block } = ADMIN;
  const posts = columns.map((offset) => rect(ADMIN_PLACE, around(centre + offset, column.width / 2), [-column.front, -column.front + column.deep]));
  const slim = inner.at.map((offset) => rect(ADMIN_PLACE, around(centre + offset, inner.width / 2), [-inner.t - inner.deep, -inner.t]));
  const feet = [[block.span[0], block.span[0] + block.foot.width], [block.span[1] - block.foot.width, block.span[1]]].map((u) => rect(ADMIN_PLACE, u, [-block.foot.deep, 0]));
  const { centre: middle, posts: stone } = ANNEX.porch;
  const stones = stone.at.map((offset) => rect(ANNEX_PLACE, around(middle + offset, stone.base[0] / 2), around(-stone.t, stone.base[0] / 2)));
  return [...posts, ...slim, ...feet, ...stones];
}

const hedges = () => Object.values(ADMIN_GROUNDS.hedge).flatMap(({ box, tint, lines }) => lines.map((line) => ({ line, box, tint, scale: 1, lift: 0 })));
const hedgeSolids = () => Object.values(ADMIN_GROUNDS.hedge).flatMap(({ box, lines }) => lines.map(([[x0, z0], [x1, z1]]) => {
  const length = Math.hypot(x1 - x0, z1 - z0);
  const [nx, nz] = [(-(z1 - z0) / length) * (box.width / 2), ((x1 - x0) / length) * (box.width / 2)];
  return [[x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz], [x0 + nx, z0 + nz]];
}));

export function adminGroundSite() {
  const { centre, bulge } = ADMIN.bay;
  return Object.freeze({
    view: ADMIN_GROUNDS.view,
    stepPads: list(decks()),
    solids: list([...solids(), ...hedgeSolids()]),
    hedges: list(hedges()),
    plates: list([{ key: "adminName", at: ADMIN_PLACE.at(centre, -ADMIN.block.out - bulge - 0.02), yaw: ADMIN.place.tilt + Math.PI }]),
    stops: list(ADMIN_GROUNDS.pots.map(({ at }) => ANNEX_PLACE.at(...at))),
  });
}
