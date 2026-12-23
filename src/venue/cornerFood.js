import { hash } from "../city/planMath.js";
import { beam, grid } from "../city/landmarkParts.js";
import { FINE, cooler, lid, onWall, pane, rod, sign, solid, wide } from "./cornerKit.js";
import { signGrid } from "./cornerSigns.js";
import { ALLEY, FOOD_ROW as R, FOOD_UPPER, FRY, NOODLE } from "./cornerFoodConfig.js";

// 見 docs/技術規範.md 第 9 節第 225 條「文華路小吃攤」。
const fine = (make) => (FINE ? make() : []);
const part = ({ look, s, y, t }) => solid(look, s, y, t);
const UP = Object.freeze([0, 1, 0]);
const sheet = (look, rows, facing) => grid(look, rows, rows.map((row) => row.map(([x, y, z]) => [x, y + z])), facing);
// 斜面：由高處（靠牆）往低處（靠街）；high、low 是 [離地, t]。
const slope = (look, [a, b], high, low, lift = 0) => sheet(look, [[[a, low[0] + lift, low[1]], [b, low[0] + lift, low[1]]], [[a, high[0] + lift, high[1]], [b, high[0] + lift, high[1]]]], UP);
const under = (look, [a, b], high, low) => sheet(look, [[[a, low[0] - 0.02, low[1]], [b, low[0] - 0.02, low[1]]], [[a, high[0] - 0.02, high[1]], [b, high[0] - 0.02, high[1]]]], [0, -1, 0]);

function shellPieces() {
  const all = [0, R.wide];
  return [
    lid("cornerFloor", all, R.floor, [R.deep, 0], 1),
    lid("cornerSoffit", all, R.high, [R.deep, -0.6], -1),
    lid("cornerGrey", all, R.high + 0.03, [R.wall, -0.6], 1),
    ...R.back.map(({ s, look }) => pane(look, s, [0, R.high], R.deep)),
    ...R.dividers.map((s) => solid("cornerDim", [s - 0.03, s + 0.03], [0, R.high], [R.deep, -0.3])),
  ];
}

function awningPieces() {
  const { s, high, low, stripe, skirt, looks } = FRY.awning;
  const count = Math.round(wide(s) / stripe);
  const step = wide(s) / count;
  return [
    under("cornerSoffit", s, high, low),
    ...Array.from({ length: count }, (_, index) => [s[0] + index * step, s[0] + (index + 1) * step]).flatMap((strip, index) => {
      const look = looks[index % looks.length];
      return [slope(look, strip, high, low), pane(look, strip, [low[0] - skirt * (index % 2 ? 1 : 0.8), low[0]], low[1])];
    }),
  ];
}

function netPieces() {
  const { s, y, t, steps, sag, look } = FRY.net;
  const row = (depth, level) => Array.from({ length: steps + 1 }, (_, index) => [s[0] + (wide(s) * index) / steps, level + Math.sin(index * 2.1) * sag * 0.5 - hash(index, 61) * sag, depth]);
  return [sheet(look, [row(t[1], y - 0.2), row(t[0], y + 0.3)], UP), sheet(look, [row(t[1], y - 0.42), row(t[1], y - 0.2)], [0, 0, 1])];
}

function fryPieces() {
  const { signs, posts, shelf, skirt, things } = FRY;
  return [
    ...awningPieces(),
    ...netPieces(),
    ...signs.flatMap(({ s, y, t, name = "stallName", crop }) => [sign(name, s, y, t, { crop }), solid("cornerAlu", s, [y[0] - 0.02, y[1] + 0.02], [t - 0.06, t - 0.012])]),
    part(shelf),
    part(skirt),
    ...posts.map(([s, t]) => solid("cornerSteel", [s - 0.025, s + 0.025], [0, 2.2], [t - 0.025, t + 0.025])),
    ...fine(() => things.map(part)),
  ];
}

function noodleRoof() {
  const { s, high, low, ribs, look, edge } = NOODLE.roof;
  const step = wide(s) / ribs;
  return [
    slope(look, s, high, low),
    under("cornerSoffit", s, high, low),
    solid(edge, s, [low[0] - 0.09, low[0] + 0.02], [low[1] - 0.02, low[1] + 0.02]),
    ...fine(() => Array.from({ length: ribs }, (_, index) => s[0] + (index + 0.5) * step).map((at) => beam(edge, [at, low[0] + 0.01, low[1]], [at, high[0] + 0.01, high[1]], [0.035, 0.02]))),
  ];
}

function norenPieces() {
  const { s, y, t, count } = NOODLE.noren;
  const step = wide(s) / count;
  return [
    solid("cornerWood", [s[0] - 0.1, s[1] + 0.1], [y[1], y[1] + 0.03], [t - 0.015, t + 0.015]),
    ...Array.from({ length: count }, (_, index) => s[0] + index * step).map((from, index) => {
      const [a, b] = [from + 0.012, from + step - 0.012];
      const swing = (hash(index, 71) - 0.5) * 0.12;
      return signGrid("noren", [[[a, y[0], t + swing], [b, y[0], t + swing * 0.4]], [[a, y[1], t], [b, y[1], t]]], [0, 0, 1], [index / count, 0, (index + 1) / count, 1]);
    }),
  ];
}

function potPieces([s, t, radius, high]) {
  const leaves = Array.from({ length: 7 }, (_, index) => index * 0.9).map((turn) => beam("cornerGoods2", [s, high, t], [s + Math.cos(turn) * 0.16, high + 0.28 + (turn % 0.2), t + Math.sin(turn) * 0.16], [0.05, 0.02]));
  return [rod("cornerGoods3", radius * 0.8, high, [s, 0, t], 10, radius), ...leaves];
}

function noodleInside() {
  const { shelves, rows, goods, lamps, glow, stove, pots } = NOODLE;
  const jars = shelves.flatMap(({ s, t }) => rows.flatMap((y, row) => [solid("cornerWood", s, [y - 0.03, y], [t, t + 0.3]), ...Array.from({ length: 12 }, (_, index) => s[0] + 0.05 + index * 0.2).map((from, index) => solid(goods[(index * 5 + row) % goods.length], [from, from + 0.13], [y, y + 0.14 + hash(index + row * 20, 81) * 0.16], [t + 0.05, t + 0.22]))]));
  return [
    ...jars,
    ...stove.map(part),
    solid("lamp", glow.s, glow.y, glow.t),
    ...lamps.flatMap((s) => [solid("cornerBlack", [s - 0.005, s + 0.005], [2.3, R.high], [-1.0, -0.99]), rod("cornerCream", 0.13, 0.14, [s, 2.18, -1.0], 10, 0.03)]),
    ...pots.flatMap(potPieces),
  ];
}

function noodlePieces() {
  const { counter, seams, top, posts } = NOODLE;
  const front = counter.t[1];
  return [
    ...noodleRoof(),
    part(counter),
    part(top),
    ...posts.map((s) => solid("cornerIron", [s - 0.035, s + 0.035], [0, 2.7], [-0.2, -0.13])),
    ...norenPieces(),
    ...fine(() => [...seams.map((s) => solid("cornerIron", [s, s + 0.012], counter.y, [front, front + 0.004])), ...noodleInside()]),
  ];
}

function gablePieces() {
  const { s, low, high, t, look, bar } = ALLEY.gable;
  const mid = (s[0] + s[1]) / 2;
  const side = (from, to, facing) => sheet(look, [[[from[0], from[1], t[1]], [to[0], to[1], t[1]]], [[from[0], from[1], t[0]], [to[0], to[1], t[0]]]], facing);
  const [left, top, right] = [[s[0], low], [mid, high], [s[1], low]];
  const frame = (depth) => [[left, top], [top, right], [left, right], [[mid, low], top], [[(s[0] + mid) / 2, low], [(s[0] + mid) / 2, (low + high) / 2]], [[(s[1] + mid) / 2, low], [(s[1] + mid) / 2, (low + high) / 2]]].map(([a, b]) => beam("cornerDark", [...a, depth], [...b, depth], [bar, bar]));
  return [side(left, top, [-0.5, 1, 0]), side(top, right, [0.5, 1, 0]), ...frame(t[1]), ...fine(() => frame((t[0] + t[1]) / 2))];
}

function pierPieces() {
  const { s, y, t, look, foot, brick, course } = ALLEY.pier;
  const rows = Math.floor(foot / course);
  const base = [t[0] - 0.02, t[1] + 0.03];
  const { paper } = ALLEY;
  return [
    solid(look, s, y, t),
    solid("cornerPale", [s[0] - 0.02, s[1] + 0.02], [0, foot], base),
    ...fine(() => [
      ...Array.from({ length: rows }, (_, row) => [0, 1].map((half) => ({ row, from: s[0] - 0.02 + half * 0.22 - (row % 2) * 0.11 }))).flat().map(({ row, from }) => solid(brick, [Math.max(s[0] - 0.02, from), Math.min(s[1] + 0.02, from + 0.21)], [row * course, row * course + course * 0.84], [base[1], base[1] + 0.006])),
      sign("frame", paper.s, paper.y, paper.t),
    ]),
  ];
}

function tarpPieces() {
  const { s, y, t, columns, rows, fold, look, roof } = ALLEY.tarp;
  const count = FINE ? columns : Math.round(columns / 3);
  const row = (level) => Array.from({ length: count + 1 }, (_, index) => {
    const share = index / count;
    const loose = 1.25 - (level / rows) * 0.6;
    return [s[0] + wide(s) * share, y[0] + (wide(y) * level) / rows, t + ((hash(index, 91) - 0.5) * 1.3 + Math.sin(index * 0.41 + level * 0.9)) * fold * loose];
  });
  return [
    sheet(look, Array.from({ length: rows + 1 }, (_, level) => row(level)), [0, 0, 1]),
    lid(look, s, y[1], roof, 1),
    lid("cornerDim", s, y[1] - 0.01, roof, -1),
    solid("cornerIron", s, [y[1] - 0.02, y[1] + 0.04], [t + 0.02, t + 0.07]),
  ];
}

function alleyPieces() {
  const { door, fence } = ALLEY;
  const count = Math.floor(wide(fence.s) / fence.every);
  return [
    pane(door.look, door.s, door.y, door.t),
    ...gablePieces(),
    ...pierPieces(),
    ...tarpPieces(),
    ...fine(() => [
      ...Array.from({ length: count + 1 }, (_, index) => fence.s[0] + index * fence.every).map((s) => solid(fence.look, [s - 0.009, s + 0.009], fence.y, [fence.t - 0.009, fence.t + 0.009])),
      ...fence.y.map((y) => solid(fence.look, fence.s, [y - 0.015, y + 0.015], [fence.t - 0.015, fence.t + 0.015])),
    ]),
  ];
}

function rackPieces() {
  const { s, y, t, look, bar } = FOOD_UPPER.rack;
  const posts = s.flatMap((at) => t.map((depth) => solid(look, [at, at + bar], y, [depth, depth + bar])));
  const rails = y.flatMap((level) => [...t.map((depth) => solid(look, s, [level, level + bar], [depth, depth + bar])), ...s.map((at) => solid(look, [at, at + bar], [level, level + bar], t))]);
  const braces = t.map((depth) => beam(look, [s[0], y[0], depth], [s[1], y[1], depth], [bar * 0.7, bar * 0.7]));
  return [...posts, ...rails, ...braces];
}

function upperPieces() {
  const { spot } = FOOD_UPPER;
  const tip = R.wall + spot.reach;
  return [
    ...fine(() => [...rackPieces(), beam("cornerIron", [spot.s, spot.y, R.wall], [spot.s, spot.y + 0.1, tip], [0.04, 0.04]), solid("cornerBlack", [spot.s - 0.28, spot.s + 0.28], [spot.y, spot.y + 0.16], [tip - 0.1, tip + 0.12])]),
  ];
}

const railCoolers = () => onWall(FOOD_UPPER.coolers.flatMap((unit) => cooler(unit)), [R.from[0] + FOOD_UPPER.over, R.from[1]], [R.to[0] + FOOD_UPPER.over, R.to[1]]);

export const foodRowPieces = () => [...onWall([...shellPieces(), ...fryPieces(), ...noodlePieces(), ...alleyPieces(), ...upperPieces()], R.from, R.to), ...railCoolers()];
