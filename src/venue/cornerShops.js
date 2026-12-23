import { hash } from "../city/planMath.js";
import { beam, box, disc, piece } from "../city/landmarkParts.js";
import { metricShape } from "./courtSurface.js";
import { ribbon } from "./westParts.js";
import { FINE, cheek, cooler, grille, lengthOf, lid, niche, onWall, pane, rod, sign, signBox, solid, tube, wallWith, wide, windowIn } from "./cornerKit.js";
import * as C from "./cornerShopConfig.js";

// 見 docs/技術規範.md 第 9 節第 225 條「北側街角」。
const TILE = "cornerTile";
const { west, bend, east, north, back } = C.CORNER_RING;
const SIDE = lengthOf(bend, east);
const EAST = lengthOf(east, north);
const { roof, parapet, low, join } = C.CORNER_BODY;

const glazed = (windows, wall = TILE) => windows.flatMap((item) => windowIn(item, wall));
const fine = (make) => (FINE ? make() : []);

function frontWall() {
  const { window } = C.OPTICAL;
  const upper = [...C.FRONT_WINDOWS, window];
  return [
    ...wallWith(TILE, [0, C.CORNER_BODY.bend], [low, parapet], upper),
    ...glazed(upper),
    solid("cornerIron", [join - 0.06, join + 0.06], [6.45, parapet], [0, C.CORNER_BODY.gap.out]),
    ...C.FRONT_GRILLES.flatMap(grille),
    ...C.FRONT_COOLERS.flatMap((spot) => cooler(spot)),
  ];
}

function sideWall() {
  const upper = [...C.SIDE_WINDOWS, C.OPTICAL.sideWindow];
  return [...wallWith(TILE, [0, SIDE], [low, parapet], upper), ...glazed(upper), ...C.SIDE_COOLERS.flatMap((spot) => cooler(spot))];
}

function eastWall() {
  const doors = C.EAST_DOORS.map((door) => ({ ...door, y: [0.05, 2.85] }));
  const slats = (door) => Array.from({ length: 18 }, (_, index) => solid("cornerIron", door.s, [0.2 + index * 0.145, 0.215 + index * 0.145], [-0.2, -0.185]));
  return [
    ...wallWith(TILE, [0, EAST], [0, parapet], [...C.EAST_WINDOWS, ...doors]),
    ...glazed(C.EAST_WINDOWS),
    ...doors.flatMap((door) => [pane(door.look, door.s, door.y, -0.2), lid("cornerSoffit", door.s, door.y[1], [-0.2, 0], -1), cheek(TILE, door.s[0], door.y, [-0.2, 0], 1), cheek(TILE, door.s[1], door.y, [-0.2, 0], -1)]),
    ...fine(() => doors.flatMap(slats)),
    ...C.EAST_GRILLES.flatMap(grille),
    ...C.EAST_COOLERS.flatMap((spot) => cooler(spot)),
  ];
}

const backWall = (length) => [...wallWith(TILE, [0, length], [0, parapet], C.BACK_WINDOWS), ...glazed(C.BACK_WINDOWS)];

const underside = (look, path, y, out) => ribbon(look, [...path].reverse(), { out: 0, y }, { out: -out, y: y - 0.001 }, -1);

function roofPieces() {
  const { out, thick, y } = C.CORNER_BODY.cornice;
  const edge = [east, bend, west];
  return [
    piece("cornerGrey", metricShape([west, bend, east, north, back], roof, 1)),
    ribbon("cornerPale", edge, { out, y }, { out, y: y + thick }),
    underside("cornerGrey", edge, y, out),
    ribbon("cornerPale", edge, { out, y: y + thick }, { out: 0, y: y + thick }),
    box("cornerPale", [3.4, 2.4, 3], [-290.5, roof, 211]),
    ...fine(() => [rod("cornerAlu", 0.75, 1.5, [-295.2, roof + 0.4, 214], 16), rod("cornerAlu", 0.75, 1.5, [-293.2, roof + 0.4, 214], 16)]),
  ];
}

// 沿轉角繞一圈的帶子（簷板、條紋燈箱）；由東往西，凸出的方向朝馬路。
function bandAround(look, { from, y, out }, { lip = 0 } = {}) {
  const path = [east, bend, [west[0] + from, west[1]]];
  return [
    ribbon(look, path, { out, y: y[0] }, { out, y: y[1] }),
    ribbon(look, path, { out, y: y[1] }, { out: 0, y: y[1] }),
    underside("cornerSoffit", path, y[0], out),
    ...(lip ? [ribbon("cornerIron", path, { out: out + 0.02, y: y[0] - lip }, { out: out + 0.02, y: y[0] + lip * 0.4 })] : []),
  ];
}

function opticalFront() {
  const { long, square, plate, lamps, window } = C.OPTICAL;
  const count = Math.floor(wide(long.s) / lamps.every);
  const arms = Array.from({ length: count }, (_, index) => long.s[0] + lamps.every * (index + 0.6));
  return [
    ...signBox("optical", long.s, long.y, long.t),
    ...signBox("opticalSquare", square.s, square.y, square.t),
    ...signBox("upstairs", plate.s, plate.y, plate.t),
    pane("cornerWhite", window.s, [window.y[0], window.y[1] - 0.2], -0.12),
    ...fine(() => arms.flatMap((s) => [beam("cornerIron", [s, lamps.y, 0], [s, lamps.y + 0.1, lamps.out], [0.03, 0.03]), solid("cornerBlack", [s - 0.11, s + 0.11], [lamps.y - 0.02, lamps.y + 0.12], [lamps.out, lamps.out + 0.12])])),
  ];
}

function martSide() {
  const { side } = C.OPTICAL;
  const { sideOpening, column } = C.MART;
  return [
    ...signBox("opticalSide", side.s, side.y, side.t),
    ...niche(sideOpening.s, sideOpening.y, sideOpening.deep, { back: "cornerNight" }),
    pane("cornerColumn", column.s, column.y, 0),
    solid("cornerWhite", [column.s[0] - 0.12, column.s[0]], [0, 3.05], [-0.1, 0.12]),
    pane(TILE, [0, SIDE], [3.0, low], -0.02),
    ...fine(() => [
      sign("green", [1.0, 1.7], [0.3, 1.9], -0.3, { crop: [0, 0.4, 1, 1] }),
      sign("frame", [2.3, 3.3], [1.1, 2.3], 0.02),
      solid("cornerRed", [2.5, 2.9], [0.09, 0.75], [0.05, 0.4]),
      solid("cornerYellow", [1.8, 2.4], [0.09, 0.6], [-0.4, 0]),
    ]),
  ];
}

function shelfPieces({ s, t, rows }, salt) {
  const step = 0.4;
  const board = Array.from({ length: rows + 1 }, (_, row) => solid("cornerSteel", s, [0.25 + row * step, 0.28 + row * step], [t, t + 0.36]));
  const count = Math.floor(wide(s) / 0.17);
  const goods = Array.from({ length: rows * count }, (_, index) => {
    const [row, column] = [Math.floor(index / count), index % count];
    const seed = index + salt * 101;
    const high = 0.13 + hash(seed, 3) * 0.17;
    const from = s[0] + column * 0.17 + 0.015;
    return solid(C.MART.goods[Math.floor(hash(seed, 5) * C.MART.goods.length)], [from, from + 0.13], [0.28 + row * step, 0.28 + row * step + high], [t + 0.08, t + 0.32]);
  });
  return [...board, ...goods];
}

function washerPieces() {
  const { s, y, t, drum: [cs, cy, radius] } = C.MART.washer;
  const face = t[1];
  return [
    solid("cornerRed", s, y, [t[0], face - 0.012]),
    sign("wash", s, y, face),
    ...[[1, "cornerSteel"], [0.84, "cornerRed"], [0.7, "cornerDark"], [0.42, "cornerPale"]].map(([share, look], index) => disc(look, radius * share, 0.05 + index * 0.012, [cs, cy, face + 0.02], FINE ? 28 : 14)),
  ];
}

function martFront() {
  const { opening, tag, shelves, plate, strut, stripe } = C.MART;
  const count = Math.floor((C.CORNER_BODY.bend - stripe.from) / strut.every);
  return [
    ...niche(opening.s, opening.y, opening.deep, { back: "cornerNight" }),
    pane(TILE, [join, C.CORNER_BODY.bend], [3.0, low], -0.02),
    pane("cornerDim", [join, opening.s[0]], [0, 3.0], 0),
    solid("cornerBlue", tag.s, tag.y, tag.t),
    solid("cornerPale", plate.s, plate.y, plate.t),
    ...washerPieces(),
    ...fine(() => [
      ...shelves.flatMap(shelfPieces),
      ...[8.4, 9.9].map((s) => solid("lamp", [s, s + 1.1], [2.9, 2.95], [-1.4, -1.3])),
      ...Array.from({ length: count + 1 }, (_, index) => stripe.from + 0.2 + index * strut.every).flatMap((s) => [solid("cornerIron", [s, s + 0.05], strut.y, [0.1, 0.9]), beam("cornerPale", [s, 3.78, 0.85], [s + 0.6, 3.95, 0.1], [0.04, 0.04])]),
    ]),
  ];
}

function gapPieces() {
  const { cloth, low: skirt, board, pipes, pipe, stand, poster } = C.GAP;
  const drape = (name, { s, y, t }) => sign(name, s, y, t, { lean: 0.08 });
  return [
    drape("green", cloth),
    drape("greenPlain", skirt),
    solid("cornerPale", board.s, board.y, board.t),
    pane("cornerDim", [5.64, join], [0, 4.0], 0),
    ...fine(() => [
      ...pipes.map((s) => rod("cornerIron", pipe / 2, 2.6, [s, 0, 0.35])),
      solid("cornerRed", stand.s, stand.y, stand.t),
      ...[7.05, 7.95].map((s) => solid("cornerSteel", [s, s + 0.03], [0.09, 0.86], [0.58, 0.61])),
      solid("cornerPale", [5.95, 6.5], [0.09, 1.0], [0.36, 0.4]),
      sign("frame", poster.s, poster.y, poster.t),
      pane("cornerPale", [poster.s[0], poster.s[1]], poster.y, poster.t - 0.01),
      solid("cornerIron", [cloth.s[0], cloth.s[1]], [cloth.y[1], cloth.y[1] + 0.03], [0.78, 0.81]),
    ]),
  ];
}

function caseShopPieces() {
  const { board, frame, soffit, openings, deep, post: stand, pillar, pink, lease, phone, cooler: unit } = C.CASE_SHOP;
  return [
    ...signBox("phone", board.s, board.y, board.t, { rim: frame.look, width: frame.width }),
    ...wallWith("cornerBrown", [0, 5.05], [0, 4.0], openings),
    solid("cornerBrown", soffit.s, soffit.y, soffit.t),
    ...openings.flatMap(({ s, y }) => [...niche(s, y, deep, { back: "cornerNight" }), pane("cornerBlack", s, y, -0.35)]),
    solid("cornerOrange", stand.s, stand.y, stand.t),
    solid("cornerOrange", pillar.s, pillar.y, [pillar.t[0], pillar.t[1] - 0.012]),
    sign("pillar", pillar.s, pillar.y, pillar.t[1]),
    pane("cornerPlaster", pink.s, pink.y, pink.t),
    lid("cornerPlaster", pink.s, pink.y[1], [0, pink.t], 1),
    sign("lease", lease.s, lease.y, lease.t),
    sign("leasePhone", phone.s, phone.y, phone.t),
    ...cooler(unit),
    ...fine(caseShopDetails),
  ];
}

function caseShopDetails() {
  const { openings, ladder, cables } = C.CASE_SHOP;
  const rungs = Math.floor(wide(ladder.y) / ladder.every);
  const cable = ({ from, to }) => tube("cornerBlack", Array.from({ length: 9 }, (_, index) => index / 8).map((share) => [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share - 0.5 * share * (1 - share), from[2] + (to[2] - from[2]) * share]), 0.028);
  return [
    ...openings.flatMap(({ s, y }) => [solid("cornerIron", [s[0], s[1]], [y[0], y[0] + 0.12], [-0.36, -0.3]), ...[0, 0.5, 1].map((share) => s[0] + (wide(s) - 0.05) * share).map((from) => solid("cornerIron", [from, from + 0.05], y, [-0.36, -0.3]))]),
    ...ladder.s.map((s) => solid("cornerRed", [s, s + 0.03], ladder.y, [ladder.t, ladder.t + 0.03])),
    ...Array.from({ length: rungs }, (_, index) => ladder.y[0] + 0.15 + index * ladder.every).map((y) => solid("cornerRed", ladder.s, [y, y + 0.025], [ladder.t, ladder.t + 0.025])),
    ...cables.flatMap(cable),
  ];
}

function riserPieces() {
  const { s, out, rods, clamps, box: meter } = C.RISER;
  const pipes = rods.map(([ds, dt, radius, high]) => rod("cornerBlack", radius, high, [s + ds, 0, out + dt], 7));
  if (!FINE) return pipes.slice(0, 1);
  return [...pipes, ...clamps.map((y) => solid("cornerSteel", [s - 0.16, s + 0.2], [y, y + 0.05], [0, out + 0.17])), solid("cornerGrey", meter.s, meter.y, meter.t)];
}

function stripePieces() {
  const { from, y, out } = C.MART.stripe;
  const band = bandAround("cornerWhite", { from, y, out });
  const length = C.CORNER_BODY.bend - from;
  return [
    ...band,
    ...onWall([sign("stripe", [from, C.CORNER_BODY.bend + 0.31], y, out + 0.015, { crop: [0, 0, 0.5, 1] }), solid("cornerWhite", [from, from + 0.02], y, [0, out])], west, bend),
    ...onWall([sign("stripe", [-0.31, SIDE], y, out + 0.015, { crop: [0.45, 0, 1, 1] })], bend, east),
    ...fine(() => onWall([solid("lamp", [from + 0.4, from + length * 0.6], [y[0] - 0.04, y[0] - 0.01], [0.5, 0.58])], west, bend)),
  ];
}

export function cornerShopPieces() {
  const ledge = C.OPTICAL.ledge;
  return [
    ...onWall([...frontWall(), ...opticalFront(), ...martFront(), ...gapPieces(), ...caseShopPieces(), ...riserPieces()], west, bend),
    ...onWall([...sideWall(), ...martSide()], bend, east),
    ...onWall(eastWall(), east, north),
    ...onWall(backWall(lengthOf(north, back)), north, back),
    ...onWall([pane(TILE, [0, lengthOf(back, west)], [0, parapet])], back, west),
    ...bandAround("cornerLedge", { from: join, y: ledge.y, out: ledge.out }, { lip: ledge.lip }),
    ...stripePieces(),
    ...roofPieces(),
  ];
}
