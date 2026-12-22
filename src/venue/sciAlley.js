// 規則見 docs/技術規範.md 第 9 節第 193 條「巷道」：植栽帶、綠籬、門廳台階的可走面與擋邊（尺寸讀 city/sciAlleyConfig.js 與 city/sciAeroConfig.js）。
import { SCI } from "../city/sciAeroConfig.js";
import { QIU_HALL } from "../city/qiuHallConfig.js";
import { QIU_PLACE } from "../city/qiuHallFaces.js";
import { SCI_ALLEY } from "../city/sciAlleyConfig.js";

const list = (items) => Object.freeze(items.map((item) => Object.freeze(item)));
const [X0, Z0] = SCI.place.origin;
const INSIDE = 0.3;
const PROUD = 0.03;
const mid = ([a, b]) => (a + b) / 2;
const { porch, first, bay } = QIU_HALL;

export const QIU_SIGN = Object.freeze({ at: QIU_PLACE.at(first + bay * 7.5, -porch.out - PROUD), yaw: Math.PI + QIU_HALL.place.tilt, lift: mid(porch.y) });
export const SCI_SIGN = Object.freeze({ at: Object.freeze([X0 + SCI.signWall.u[0] + mid(SCI.sign.span), Z0 - PROUD]), lift: SCI.sign.name });

const box = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const pad = ([x0, x1], [z0, z1], high) => ({ at: [(x0 + x1) / 2, (z0 + z1) / 2], yaw: 0, x: [-(x1 - x0) / 2, (x1 - x0) / 2], z: [-(z1 - z0) / 2, (z1 - z0) / 2], low: high, high, steps: 0, lowSide: 1 });

function lobbyPads() {
  const { step } = SCI.lobbyFace;
  const x = [X0 + SCI.lobby.u[0], X0 + SCI.porchBox.u[0]];
  const wall = Z0 + SCI.lobby.v;
  return [pad(x, [wall - step.out, wall + INSIDE], step.high), pad(x, [wall - step.lowOut, wall - step.out], step.low)];
}

function postSolids() {
  const { beam } = SCI.lobbyFace;
  const front = Z0 + SCI.lobby.v - beam.t;
  return beam.posts.map((s) => X0 + SCI.lobby.u[0] + s).map((x) => box([x, x + beam.post], [front - beam.post, front]));
}

export function sciAlleySite() {
  const { bed: [west, north, east, south], hedges, view } = SCI_ALLEY;
  return Object.freeze({
    view,
    stepPads: list(lobbyPads()),
    solids: list([box([west, east], [north, south]), ...postSolids()]),
    hedges: list(hedges.map((hedge) => ({ ...hedge, scale: 1, lift: 0 }))),
  });
}
