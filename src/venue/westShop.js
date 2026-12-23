import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { FINE, niche, onWall, pane, rod, sign, solid, wide } from "./cornerKit.js";
import { signGrid } from "./cornerSigns.js";
import { westNextPieces } from "./westShopNext.js";
import { WEST_SHOP } from "./westShopConfig.js";
import { lengthOfPath, offsetPath, pointOn, ribbon } from "./westParts.js";

// 見 docs/技術規範.md 第 9 節第 225 條「南側街角」。
const mid = ([low, high]) => (low + high) / 2;
const { front, board, awning } = WEST_SHOP;
const FRONT_LENGTH = lengthOfPath(front);
const NORTH_EAST = Object.freeze([0.6, 0, -1]);
const fine = (make) => (FINE ? make() : []);
const mass = ({ look, x, y, z }) => box(look, [wide(x), wide(y), wide(z)], [mid(x), y[0], mid(z)]);
const part = ({ look, s, y, t }) => solid(look, s, y, t);

function pathAt(out, count, from = 0, to = FRONT_LENGTH) {
  const path = offsetPath(front, out);
  const scale = lengthOfPath(path) / FRONT_LENGTH;
  return Array.from({ length: count + 1 }, (_, index) => pointOn(path, (from + ((to - from) * index) / count) * scale));
}

// 看的人左邊是東（路徑尾端），所以整列倒過來排。
const facingRow = (points, y) => points.map(([x, z], index) => [x, typeof y === "function" ? y(index / (points.length - 1)) : y, z]).reverse();

function boardPieces() {
  const { out, y, rise, cuts, depth, rim, rimTall } = board;
  const top = (share) => y[1] + rise * share;
  const face = pathAt(out, cuts);
  const edge = (low, high, reach) => ribbon(rim, front, { out: reach, y: low }, { out: reach, y: high });
  return [
    signGrid("grill", [facingRow(face, y[0]), facingRow(face, top)], NORTH_EAST),
    edge(y[0] - rimTall, y[0], out + 0.02),
    ribbon(rim, front, { out: out + 0.02, y: (share) => top(share) }, { out: out + 0.02, y: (share) => top(share) + rimTall }),
    ribbon(rim, front, { out: out + 0.02, y: (share) => top(share) + rimTall }, { out: out - depth, y: (share) => top(share) + rimTall }),
    ribbon("cornerGrey", [...front].reverse(), { out: depth - out, y: y[0] }, { out: depth - out, y: y[1] }),
    ...fine(boardDetails),
  ];
}

function boardDetails() {
  const { out, y, depth, brace, lamps } = board;
  const spots = (every) => Array.from({ length: Math.floor(FRONT_LENGTH / every) }, (_, index) => (index + 0.5) * every);
  const inner = offsetPath(front, brace.out);
  const outer = offsetPath(front, out - depth);
  const ahead = offsetPath(front, out + lamps.reach);
  return [
    ...spots(brace.every).flatMap((s) => {
      const [[ax, az], [bx, bz]] = [pointOn(outer, s), pointOn(inner, s)];
      return [beam("cornerIron", [ax, y[0], az], [ax + 0.001, y[1], az], [0.05, 0.05]), beam("cornerIron", [ax, y[1] - 0.3, az], [bx, y[1] - 1.2, bz], [0.04, 0.04])];
    }),
    ...spots(lamps.every).flatMap((s) => {
      const [[ax, az], [bx, bz]] = [pointOn(outer, s), pointOn(ahead, s)];
      const level = y[1] + lamps.up;
      return [beam("cornerIron", [ax, y[1], az], [bx, level, bz], [0.03, 0.03]), box("cornerBlack", [0.26, 0.12, 0.2], [bx, level - 0.06, bz]), box("cornerWhite", [0.2, 0.01, 0.14], [bx, level - 0.075, bz])];
    }),
  ];
}

// 遮陽棚：一段段骨架之間布會往下垂，下緣再接一圈波浪垂片與白色滾邊。
function awningPieces() {
  const { high, low, sag, every, steps, trim } = awning;
  const count = Math.round(FRONT_LENGTH / every);
  const size = FRONT_LENGTH / count;
  const cells = Array.from({ length: count }, (_, index) => [index * size, (index + 1) * size]);
  const drop = (share, slope) => sag * 4 * share * (1 - share) * Math.sin(Math.PI * Math.min(1, slope * 0.8 + 0.2));
  const rowOf = (from, to, slope) => facingRow(pathAt(low.out + (high.out - low.out) * (1 - slope), steps, from, to), (share) => high.y + (low.y - high.y) * slope - drop(share, slope));
  const cloth = cells.map(([from, to]) => signGrid("awning", [1, 0.66, 0.33, 0].map((slope) => rowOf(from, to, slope)), [0.6, 1, -1]));
  const under = ribbon(trim, front, { out: low.out - 0.03, y: low.y - 0.04 }, { out: high.out, y: high.y - 0.05 }, -1);
  return [...cloth, under, ...hemPieces(), ...fine(awningFrame)];
}

function hemPieces() {
  const { low, hem, scallop, pipe } = awning;
  const each = FINE ? 6 : 2;
  const count = Math.round(FRONT_LENGTH / scallop) * each;
  const points = pathAt(low.out, count);
  const wave = (index) => low.y - hem * (0.62 + 0.38 * Math.abs(Math.sin((Math.PI * index) / each)));
  const line = (y) => points.map(([x, z], index) => [x, y(index), z]).reverse();
  const cloth = signGrid("awning", [line(wave), line(() => low.y)], NORTH_EAST, [0, 0, 1, 0.3]);
  const edge = metricGrid(pipe, [line((index) => wave(index) - 0.018), line((index) => wave(index) + 0.006)], NORTH_EAST);
  return FINE ? [cloth, edge] : [cloth];
}

function awningFrame() {
  const { high, low, every, arm } = awning;
  const { bulbs } = WEST_SHOP;
  const [inner, outer] = [offsetPath(front, high.out), offsetPath(front, low.out - 0.04)];
  const count = Math.round(FRONT_LENGTH / every);
  const arms = Array.from({ length: count + 1 }, (_, index) => (index * FRONT_LENGTH) / count).map((s) => {
    const [[ax, az], [bx, bz]] = [pointOn(inner, s), pointOn(outer, s)];
    return beam(arm, [ax, high.y - 0.1, az], [bx, low.y - 0.06, bz], [0.035, 0.035]);
  });
  const lights = pathAt(bulbs.t, Math.round(FRONT_LENGTH / bulbs.every)).flatMap(([x, z]) => [rod("cornerBlack", 0.012, 0.25, [x, bulbs.y + 0.09, z], 5), rod("cornerWhite", 0.05, 0.09, [x, bulbs.y, z], 8)]);
  return [...arms, ribbon(arm, front, { out: low.out - 0.03, y: low.y - 0.08 }, { out: low.out - 0.03, y: low.y - 0.03 }), ...lights];
}

function shutterPieces() {
  const { s, y, t, every, box: roll } = WEST_SHOP.shutter;
  const count = Math.floor(wide(y) / every);
  return [
    pane("cornerBrown", s, y, t),
    solid("cornerIron", s, [y[1], y[1] + roll], [t - 0.05, t + 0.2]),
    ...s.map((at) => solid("cornerIron", [at - 0.04, at + 0.04], y, [t, t + 0.08])),
    ...fine(() => Array.from({ length: count }, (_, index) => solid("cornerBrown", s, [y[0] + index * every, y[0] + index * every + every * 0.62], [t, t + 0.022]))),
  ];
}

function flagPieces() {
  const { s, y, t, count, sag } = WEST_SHOP.flags;
  const step = wide(s) / count;
  const level = (at) => y[1] - sag * 4 * ((at - s[0]) / wide(s)) * (1 - (at - s[0]) / wide(s));
  return Array.from({ length: count }, (_, index) => s[0] + step * index).flatMap((from, index) => {
    const third = index % 3;
    const [a, b] = [from + 0.05, from + step - 0.05];
    const drop = wide(y);
    return [
      signGrid("flags", [[[a, level(a) - drop, t], [b, level(b) - drop, t + 0.04]], [[a, level(a), t], [b, level(b), t]]], [0, 0, 1], [third / 3, 0.02, (third + 1) / 3, 0.98]),
      beam("cornerBlack", [from, level(from), t], [from + step, level(from + step), t], [0.012, 0.012]),
    ];
  });
}

function stoolPieces([s, t]) {
  const legs = [-1, 1].flatMap((a) => [-1, 1].map((b) => beam("cornerRed", [s + a * 0.15, 0.08, t + b * 0.15], [s + a * 0.11, 0.44, t + b * 0.11], [0.035, 0.035])));
  return [solid("cornerRed", [s - 0.15, s + 0.15], [0.43, 0.47], [t - 0.15, t + 0.15]), ...legs];
}

function kitchenPieces() {
  const { bottles, stools, tables, gas, legs, hood, poster } = WEST_SHOP;
  const { duct } = hood;
  return [
    ...bottles.map(([s, y, t], index) => rod(["cornerRed", "cornerBrown", "cornerWhite"][index % 3], 0.035, 0.2, [s, y, t], 8, 0.02)),
    ...stools.flatMap(stoolPieces),
    ...tables.flatMap(([s, t, radius]) => [rod("cornerSteel", radius, 0.03, [s, 0.72, t], 18), rod("cornerIron", 0.04, 0.65, [s, 0.08, t], 8)]),
    ...gas.flatMap(([s, t]) => [rod("cornerSteel", 0.17, 0.78, [s, 0.08, t], 14), rod("cornerIron", 0.09, 0.14, [s, 0.86, t], 10)]),
    ...legs.map((s) => solid("cornerIron", [s, s + 0.04], [0.08, 0.84], [-0.4, -0.36])),
    solid(hood.look, hood.s, hood.y, hood.t),
    rod(hood.look, duct.radius, duct.to - hood.y[1], [duct.s, hood.y[1], duct.t], 12),
    sign("grill", poster.s, poster.y, poster.t, { crop: poster.crop }),
  ];
}

function insidePieces() {
  const { room, crates, tops, things } = WEST_SHOP;
  const planks = (crate) => [0.24, 0.5, 0.76].map((share) => crate.y[0] + wide(crate.y) * share).map((y) => solid("cornerBrown", crate.s, [y, y + 0.014], [crate.t[1], crate.t[1] + 0.004]));
  return [
    ...niche(room.s, room.y, room.deep, { back: "cornerNight" }),
    ...shutterPieces(),
    ...[...crates, ...tops, ...things].map(part),
    ...fine(() => [...crates.flatMap(planks), ...flagPieces(), ...kitchenPieces()]),
  ];
}

function gutterPieces() {
  const { look, under, out, y, band } = WEST_SHOP.gutter;
  return [
    ribbon(look, front, { out: out[1], y: y[0] }, { out: out[1], y: y[1] }),
    ribbon(look, front, { out: out[1], y: y[1] }, { out: out[0], y: y[1] }),
    ribbon(under, front, { out: 0.36, y: band[0] }, { out: 0.36, y: band[1] }),
  ];
}

function roofBoardPieces() {
  const { s, y, t, posts } = WEST_SHOP.roofBoard;
  return [
    sign("sky", s, y, t),
    solid("cornerGrey", s, y, [t - 0.1, t - 0.012]),
    ...posts.flatMap((at) => [solid("cornerIron", [at, at + 0.06], [6.5, y[1]], [t - 0.18, t - 0.1]), beam("cornerIron", [at + 0.03, y[1] - 0.2, t - 0.15], [at + 0.03, 6.5, t - 1.2], [0.05, 0.05])]),
  ];
}

function rooftopPieces() {
  const { duct, umbrella } = WEST_SHOP;
  const [foot, top] = duct.points;
  const [x, z] = umbrella.at;
  return [
    rod(duct.look, duct.radius, top[1] - foot[1], foot, 12),
    rod("cornerGrey", duct.cap, 0.22, top, 12, 0.05),
    rod("cornerSteel", 0.03, umbrella.high, [x, 0, z], 8),
    rod("cornerIron", 0.3, 0.1, [x, 0.06, z], 12),
    rod(umbrella.look, umbrella.radius, umbrella.drop, [x, umbrella.high - 0.1, z], 8, 0.04),
    rod(umbrella.look, umbrella.radius, 0.12, [x, umbrella.high - 0.22, z], 8),
  ];
}

export function westShopPieces() {
  const { from, to } = WEST_SHOP.frame;
  return [
    ...WEST_SHOP.blocks.map(mass),
    ...onWall([...insidePieces(), ...roofBoardPieces()], from, to),
    ...gutterPieces(),
    ...awningPieces(),
    ...boardPieces(),
    ...fine(rooftopPieces),
    ...westNextPieces(),
  ];
}

