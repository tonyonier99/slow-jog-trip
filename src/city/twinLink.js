// 規則見 docs/技術規範.md 第 9 節第 191 條「連接棟與入口」：玻璃樓梯間、折板玻璃雨庇、玻璃門、台階、扶手與東側坡道；數字在 twinHallsConfig.js。
import { faceOf, fine, mix, pair, pickFrom, quad, range, steps, windowQuads } from "./adminHallParts.js";
import { TWIN_COLORS, TWIN_LINK, TWIN_RAMP } from "./twinHallsConfig.js";
import { COMMS_PLACE, HUM_PLACE } from "./twinHallFaces.js";

const C = TWIN_COLORS;
const L = TWIN_LINK;
const P = HUM_PLACE;
const [U0, U1] = L.u;
const FRONT = faceOf(P, "north", [0, L.v[0]]);

function tower() {
  const { y, cols, rows, bar } = L.tower;
  const levels = range(rows + 1).map((index) => mix(y[0], y[1], index / rows));
  const marks = range(cols + 1).map((index) => mix(U0, U1, index / cols));
  const tints = (row) => (row % 2 === 0 ? C.spandrel : C.vision);
  const bands = steps(levels).map((level, row) => FRONT.pane([U0, U1], level, 0, tints(row)[0]));
  const cells = steps(levels).flatMap((level, row) => steps(marks).map((span, col) => FRONT.pane(span, level, 0.01, pickFrom(tints(row), col * 1.9, row))));
  const uprights = marks.flatMap((s) => FRONT.fin([s - bar / 2, s + bar / 2], y, [0, 0.07], C.mullion));
  const rails = levels.map((level) => FRONT.pane([U0, U1], [level - bar / 2, level + bar / 2], 0.05, C.mullion));
  const back = faceOf(P, "south", [0, L.v[0] + 0.05]).pane([U0, U1], [L.top, y[1]], 0, C.spandrel[1]);
  return [...bands, ...uprights, ...fine([...cells, ...rails]), back];
}

function entrance() {
  const { span, head, leaves, bar, depth } = L.door;
  const [low, high] = L.transom;
  const door = windowQuads(FRONT, span, [L.floor, head], { cols: range(leaves + 1).map((index) => index / leaves), rows: [0, 0.03, 0.97, 1], tints: [C.door, C.door, C.door], depth, bar, frame: C.frameNorth, reveal: C.whiteNorth }, 5);
  const panes = range(6).map((index) => FRONT.pane([mix(U0, U1, index / 6) + 0.05, mix(U0, U1, (index + 1) / 6) - 0.05], [low + 0.08, high], 0.02, C.spandrel[index % 3]));
  const cheeks = [pair(U0, U0 + L.cheek.wide), pair(U1 - L.cheek.wide, U1)].flatMap((part) => FRONT.fin(part, [0, low + 0.55], [0, L.cheek.reach], C.whiteNorth));
  return [
    ...[pair(U0, span[0]), pair(span[1], U1)].map((part) => FRONT.pane(part, [0, low], 0, C.whiteNorth)),
    FRONT.pane(span, [head, low], 0, C.whiteNorth),
    FRONT.pane([U0, U1], [low, high], 0, C.mullion),
    ...door, ...panes, ...cheeks,
  ];
}

const both = (points, normal, color, under = color) => [quad(P, points, normal, color), quad(P, points, normal.map((value) => -value), under)];

// 折板玻璃雨庇：中央一條脊、前緣翹高、兩側往下斜。
function canopy() {
  const { centre, half, front, back, ridge, side, cols, rows, rib, edge } = L.canopy;
  const spot = (across, along) => {
    const share = Math.abs(across);
    return [centre + across * half, mix(mix(ridge[0], side[0], share), mix(ridge[1], side[1], share), along), mix(front, back, along)];
  };
  const lift = ([u, y, v], by) => [u, y + by, v];
  const wings = [-1, 1].flatMap((sign) => both([spot(0, 0), spot(sign, 0), spot(sign, 1), spot(0, 1)], [sign * 0.2, 0.97, 0], C.canopy, C.canopyUnder));
  const rims = [-1, 1].flatMap((sign) => [
    ...both([lift(spot(0, 0), -edge), lift(spot(sign, 0), -edge), lift(spot(sign, 0), edge / 2), lift(spot(0, 0), edge / 2)], [0, 0, -1], C.rail),
    ...both([lift(spot(sign, 0), -edge), lift(spot(sign, 1), -edge), lift(spot(sign, 1), edge / 2), lift(spot(sign, 0), edge / 2)], [sign, 0, 0], C.rail),
  ]);
  const strip = (from, to, wide) => both([lift(from, -0.05), lift(to, -0.05), lift([to[0] + wide[0], to[1], to[2] + wide[1]], -0.05), lift([from[0] + wide[0], from[1], from[2] + wide[1]], -0.05)], [0, 1, 0], C.rib);
  const along = range(cols * 2 + 1).flatMap((index) => { const across = index / cols - 1; return strip(spot(across, 0), spot(across, 1), [rib, 0]); });
  const across = range(rows + 1).flatMap((index) => [-1, 1].flatMap((sign) => strip(spot(0, index / rows), spot(sign, index / rows), [0, rib])));
  const joints = range(rows).flatMap((row) => range(cols * 2 + 1).flatMap((index) => {
    const [u, y, v] = spot(index / cols - 1, (row + 0.5) / rows);
    return both([[u - 0.16, y - 0.12, v - 0.07], [u + 0.22, y - 0.12, v - 0.07], [u + 0.22, y - 0.12, v + 0.07], [u - 0.16, y - 0.12, v + 0.07]], [0, 1, 0], C.rib);
  }));
  return [...wings, ...rims, ...fine([...along, ...across, ...joints])];
}

function deck() {
  const { u, front } = L.deck;
  const { u: wide, count, rise, run } = L.steps;
  const back = L.v[0];
  const face = faceOf(P, "north", [0, front]);
  const treads = range(count).flatMap((index) => {
    const high = L.floor - (index + 1) * rise;
    const reach = pair(index * run, (index + 1) * run);
    return [face.pane(wide, [high, high + rise], reach[0], C.step), ...(high > 0.01 ? [face.lid(wide, high, reach, C.step, 1), face.cheek(wide[0], [0, high], reach, C.slab, -1), face.cheek(wide[1], [0, high], reach, C.slab, 1)] : [])];
  });
  const nosing = fine(range(count).map((index) => face.pane(wide, [L.floor - index * rise - 0.03, L.floor - index * rise], index * run + 0.005, C.slab)));
  return [
    face.lid(u, L.floor, [front - back, 0], C.step, 1),
    ...[pair(u[0], wide[0]), pair(wide[1], u[1])].map((part) => face.pane(part, [0, L.floor], 0, C.tile)),
    face.cheek(u[1], [0, L.floor], [-1.7, 0], C.tile, 1),
    ...treads, ...nosing,
  ];
}

// 一段扶手：from、to 是 [u, 地面高, v]，bars 是離地高，兩面都畫。
function railRun(place, from, to, { bars, bar, every }) {
  const long = Math.hypot(to[0] - from[0], to[2] - from[2]);
  const side = [-(to[2] - from[2]) / long, 0, (to[0] - from[0]) / long];
  const strip = (points) => [quad(place, points, side, C.rail), quad(place, points, side.map((value) => -value), C.rail)];
  const beams = bars.flatMap((high) => strip([[from[0], from[1] + high - bar, from[2]], [to[0], to[1] + high - bar, to[2]], [to[0], to[1] + high, to[2]], [from[0], from[1] + high, from[2]]]));
  const count = Math.max(1, Math.round(long / every));
  const step = [(to[0] - from[0]) / long, (to[2] - from[2]) / long].map((value) => value * bar * 0.6);
  const posts = range(count + 1).flatMap((index) => {
    const [u, y, v] = [0, 1, 2].map((axis) => mix(from[axis], to[axis], index / count));
    return strip([[u - step[0], y, v - step[1]], [u + step[0], y, v + step[1]], [u + step[0], y + bars[0], v + step[1]], [u - step[0], y + bars[0], v - step[1]]]);
  });
  return [...beams.slice(0, 2), ...posts, ...fine(beams.slice(2))];
}

function stairRails() {
  const { u, count, rise, run } = L.steps;
  const foot = L.deck.front - count * run;
  const spec = { ...TWIN_RAMP.rail, every: 0.9 };
  return u.flatMap((at) => railRun(P, [at, L.floor, L.deck.front], [at, L.floor - count * rise, foot], spec));
}

function ramp() {
  const { u: [a, b], v: [near, far], high, rail } = TWIN_RAMP;
  const R = COMMS_PLACE;
  const length = b - a;
  return [
    quad(R, [[a, high, near], [b, 0.01, near], [b, 0.01, far], [a, high, far]], [high / length, 1, 0], C.slab),
    quad(R, [[a, 0, near], [b, 0, near], [b, 0.01, near], [a, high, near]], [0, 0, -1], C.tile),
    ...railRun(R, [a, high, near + 0.05], [b, 0, near + 0.05], rail),
    ...railRun(P, [L.deck.u[0] + 0.05, L.floor, L.deck.front], [L.steps.u[0], L.floor, L.deck.front], rail),
  ];
}

function body() {
  const [v0, v1] = L.v;
  const south = faceOf(P, "south", [0, v1]);
  const { u, y, frame, out } = L.portal;
  return [
    south.pane([U0, U1 + 0.6], [0, L.top], 0, C.white),
    south.pane([u[0] + frame, u[1] - frame], [y[0], y[1] - frame], 0.03, C.panel),
    ...[pair(u[0], u[0] + frame), pair(u[1] - frame, u[1])].flatMap((part) => south.fin(part, y, [0, out], C.frame)),
    ...south.ledge(u, [y[1] - frame, y[1]], [0, out], C.frame),
    quad(P, [[U0, L.top, v0], [U1 + 0.6, L.top, v0], [U1 + 0.6, L.top, v1], [U0, L.top, v1]], [0, 1, 0], C.roof),
  ];
}

export const linkQuads = () => [...tower(), ...entrance(), ...canopy(), ...deck(), ...stairRails(), ...ramp(), ...body()];
