// 規則見 docs/技術規範.md 第 9 節第 191 條「可走」：連接棟入口的平台、台階、坡道、擋邊、鋼架柱與綠籬（尺寸從 city/twinHallsConfig.js 換算，外觀與碰撞同一份數字）。
import { TWIN_GROUNDS } from "../city/twinGroundsConfig.js";
import { COMMS_PLACE, HUM_PLACE } from "../city/twinHallFaces.js";
import { COMMS, HUMANITIES, TWIN_FRAME, TWIN_LINK, TWIN_RAMP } from "../city/twinHallsConfig.js";

const list = (items) => Object.freeze(items.map((item) => Object.freeze(item)));
const mid = ([a, b]) => (a + b) / 2;
const reach = ([a, b]) => Object.freeze([-(b - a) / 2, (b - a) / 2]);
const rect = (place, [u0, u1], [v0, v1]) => place.ring([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
const INSIDE = 0.4;
const L = TWIN_LINK;
const FOOT = L.deck.front - L.steps.count * L.steps.run;

function pads() {
  const deep = [L.deck.front, L.v[0] + INSIDE];
  const flight = [FOOT, L.deck.front];
  const flat = { yaw: HUM_PLACE.tilt, lowSide: -1 };
  return [
    { ...flat, at: HUM_PLACE.at(mid(L.deck.u), mid(deep)), x: reach(L.deck.u), z: reach(deep), low: L.floor, high: L.floor, steps: 0 },
    { ...flat, at: HUM_PLACE.at(mid(L.steps.u), mid(flight)), x: reach(L.steps.u), z: reach(flight), low: 0, high: L.floor, steps: L.steps.count },
    { at: COMMS_PLACE.at(mid(TWIN_RAMP.u), mid(TWIN_RAMP.v)), yaw: COMMS_PLACE.tilt + Math.PI / 2, x: reach(TWIN_RAMP.v), z: reach(TWIN_RAMP.u), low: 0, high: TWIN_RAMP.high, steps: 0, lowSide: 1 },
  ];
}

function edges() {
  const [a, b] = L.steps.u;
  const near = TWIN_RAMP.v[0] - TWIN_RAMP.edge;
  return [
    HUM_PLACE.ring([[L.deck.u[0], 0], [a, L.deck.front], [a, FOOT]]),
    HUM_PLACE.ring([[b, FOOT], [b, L.deck.front], [L.deck.u[1], L.deck.front]]),
    COMMS_PLACE.ring([[TWIN_RAMP.u[0], near], [TWIN_RAMP.u[1] - 0.6, near]]),
  ];
}

function framePosts(hall, place) {
  const { size, inset } = TWIN_FRAME;
  const { from, bay, bays } = hall.south;
  const v = [hall.size[1] - inset - size, hall.size[1] - inset];
  return Array.from({ length: bays - 1 }, (_, index) => from + (index + 1) * bay).map((u) => rect(place, [u - size / 2, u + size / 2], v));
}

function solids() {
  const { wide, reach: out } = L.cheek;
  const v = [L.v[0] - out, L.v[0]];
  const cheeks = [[L.u[0], L.u[0] + wide], [L.u[1] - wide, L.u[1]]].map((u) => rect(HUM_PLACE, u, v));
  return [...cheeks, ...framePosts(HUMANITIES, HUM_PLACE), ...framePosts(COMMS, COMMS_PLACE)];
}

const lines = () => Object.values(TWIN_GROUNDS.hedge).flatMap(({ box, tint, lines: runs }) => runs.map((line) => ({ line, box, tint, scale: 1, lift: 0 })));
const hedgeSolid = ({ line: [[x0, z0], [x1, z1]], box }) => {
  const half = box.width / 2 / Math.hypot(x1 - x0, z1 - z0);
  const [nx, nz] = [-(z1 - z0) * half, (x1 - x0) * half];
  return [[x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz], [x0 + nx, z0 + nz]];
};

export function twinGroundSite() {
  return Object.freeze({
    view: TWIN_GROUNDS.view,
    stepPads: list(pads()),
    edgeStops: Object.freeze(edges()),
    solids: list([...solids(), ...lines().map(hedgeSolid)]),
    hedges: list(lines()),
    plates: list([{ key: "humName", at: HUM_PLACE.at(44.45, -0.03), yaw: HUM_PLACE.tilt + Math.PI }]),
  });
}
