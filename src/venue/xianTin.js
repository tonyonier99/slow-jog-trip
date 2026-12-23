import { FINE, cheek, lengthOf, onWall, pane, rod, solid, wallWith, wide } from "./cornerKit.js";
import { beam, disc } from "../city/landmarkParts.js";
import { northSign } from "./northSigns.js";
import { awning, cooler, lerp, pipe, range, shopFront, shutterFront, signBoard, slope, thin } from "./xianKit.js";
import * as C from "./xianTinConfig.js";

const { from, to, deep } = C.TIN_LINE;
const LENGTH = lengthOf(from, to);
const WEST = Object.freeze([from[0], from[1] - deep]);
const EAST = Object.freeze([to[0], to[1] - deep]);

function upperPieces({ s, upper, high }) {
  if (!upper) return [];
  const { back, high: top, wall, eave } = upper;
  const y = [high + 0.2, top];
  const [a, b] = s;
  const holes = range(3).map((index) => [lerp(a, b, 0.1 + index * 0.3), lerp(a, b, 0.32 + index * 0.3)]);
  return [
    pane(wall, s, y, -back), cheek(wall, a, y, [-deep, -back], -1), cheek(wall, b, y, [-deep, -back], 1),
    ...holes.flatMap((span) => [pane("cornerGlass", span, [y[0] + 0.75, y[1] - 0.5], -back + 0.03), solid("xianAlu", span, [y[0] + 0.68, y[0] + 0.75], [-back, -back + 0.08]), thin("xianAlu", lerp(...span, 0.5), [y[0] + 0.75, y[1] - 0.5], -back + 0.04, 0.05)]),
    ...slope("xianTin", [a - 0.15, b + 0.15], [top + 0.25, top - 0.05], [-back - 0.6, -back + eave]), ...slope("xianTin", [a - 0.15, b + 0.15], [top + 0.25, top + 0.9], [-back - 0.6, -deep]),
    solid("xianAlu", [a - 0.15, b + 0.15], [top - 0.16, top - 0.03], [-back + eave - 0.03, -back + eave + 0.02]),
  ];
}

function housePieces(house, order) {
  const { s, high, wall, gates, eave, roof, pillar } = house;
  const posts = FINE ? range(Math.round(wide(s) / 2.6) + 1).map((index, _, all) => lerp(s[0] + 0.1, s[1] - 0.1, index / (all.length - 1))) : [];
  return [
    ...wallWith(wall, s, [0, high], gates), ...gates.flatMap((gate, index) => (gate.kind === "shop" ? shopFront(gate, order * 7 + index) : shutterFront(gate))),
    ...slope(eave.look, s, eave.y, [0, eave.out], "xianSoffit"), solid(eave.fascia, s, [eave.y[1] - 0.16, eave.y[1] + 0.02], [eave.out - 0.02, eave.out + 0.03]),
    ...slope(roof.look, s, [eave.y[0], eave.y[0] + roof.rise], [0, -deep]),
    ...posts.map((at) => beam("xianIron", [at, eave.y[1] - 0.5, 0], [at, eave.y[1] - 0.06, eave.out - 0.1], [0.05, 0.05])),
    ...(pillar ? [solid("xianWhite", [pillar - 0.22, pillar + 0.22], [0, high], [0, 0.4])] : []), ...upperPieces(house),
  ];
}

function mirrorPieces() {
  const { s, t, high, radius, post, board } = C.TIN_MIRROR;
  const [w, h] = board.size;
  const step = h / board.stripes;
  const marks = range(board.stripes).map((index) => beam("xianBlack", [s - w / 2, board.y + step * index + 0.05, t + 0.09], [s + w / 2, board.y + step * index + step * 0.8, t + 0.09], [0.012, step * 0.42]));
  return [
    rod("xianSteel", post, high, [s, 0, t], 8), disc("xianWhite", radius, 0.06, [s, high, t + 0.12], 20), disc("xianGlassPale", radius * 0.9, 0.05, [s, high, t + 0.15], 20), solid("xianSteel", [s - radius, s + radius], [high + radius * 0.8, high + radius * 0.86], [t, t + 0.45]),
    solid("xianYellow", [s - w / 2, s + w / 2], [board.y, board.y + h], [t + 0.05, t + 0.085]), ...marks,
  ];
}

const conePieces = ([s, t]) => [solid("xianRed", [s - 0.17, s + 0.17], [0.05, 0.09], [t - 0.17, t + 0.17]), rod("xianRed", 0.14, 0.62, [s, 0.09, t], 8, 0.03), rod("xianWhite", 0.085, 0.12, [s, 0.36, t], 8, 0.066)];

export function tinBody() {
  const front = [...C.TIN_HOUSES.flatMap(housePieces), ...C.TIN_BOARDS.flatMap((spec) => signBoard(spec, northSign(spec.name, spec.s, spec.y, spec.t[1])))];
  const [first] = C.TIN_HOUSES;
  const last = C.TIN_HOUSES[C.TIN_HOUSES.length - 1];
  return [
    ...onWall(front, from, to),
    ...onWall([pane("xianGreenWall", [0, deep], [0, first.high + 0.3])], WEST, from), ...onWall([pane("xianPlaster", [0, deep], [0, last.high])], to, EAST), ...onWall([pane("xianTin", [0, LENGTH], [0, first.high])], EAST, WEST),
  ];
}

export function tinDetails() {
  if (!FINE) return [];
  const front = [...mirrorPieces(), ...C.TIN_CONES.flatMap(conePieces), ...C.TIN_COOLERS.flatMap((spot) => cooler(spot, -1.2)), pipe(5.75, [0.1, 3.4]), pipe(19.4, [0.1, 3.4]), pipe(28.6, [0.1, 6.0], 0.1), solid("xianSteel", [13.98, 14.4], [1.2, 1.75], [0, 0.16])];
  return [...onWall(front, from, to), ...onWall(awning(C.TIN_AWNING), WEST, from)];
}

export const tinRing = [from, to, EAST, WEST];
