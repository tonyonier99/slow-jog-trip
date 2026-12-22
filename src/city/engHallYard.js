// 規則見 docs/技術規範.md 第 9 節第 190 條「樓前」：弧形花台、花缽、磚圍牆、草坪紅磚收邊、旗燈桿（併進大樓網格，不多一次繪製）。
import { ENG_GROUNDS } from "./engGroundsConfig.js";
import { ENG_COLORS } from "./engHallConfig.js";
import { block, inside, localOf, post, quads, rangeOf, slope } from "./engHallParts.js";

const C = ENG_COLORS;
const G = ENG_GROUNDS;
const UP = Object.freeze([0, 0, 1]);

const centreOf = (points) => [0, 1].map((axis) => points.reduce((sum, point) => sum + point[axis], 0) / points.length);

// 往中心縮 by 公尺的內圈（花台牆厚用）。
function shrink(points, by) {
  const [cx, cz] = centreOf(points);
  return points.map(([x, z]) => {
    const reach = Math.hypot(x - cx, z - cz);
    const share = Math.max(0, reach - by) / reach;
    return [cx + (x - cx) * share, cz + (z - cz) * share];
  });
}

function kidney(points) {
  const { height, width } = G.kidneys;
  const inner = shrink(points, width);
  const [cx, cz] = centreOf(points);
  const next = (index) => (index + 1) % points.length;
  const wall = (loop, index, y0, color) => ({ points: [inside(loop[index][0], y0, loop[index][1]), inside(loop[next(index)][0], y0, loop[next(index)][1]), inside(loop[next(index)][0], height, loop[next(index)][1]), inside(loop[index][0], height, loop[index][1])], color });
  const tops = points.map((point, index) => ({ points: [inside(point[0], height, point[1]), inside(points[next(index)][0], height, points[next(index)][1]), inside(inner[next(index)][0], height, inner[next(index)][1]), inside(inner[index][0], height, inner[index][1])], color: C.planterTop, facing: UP }));
  const soil = points.map((_, index) => ({ points: [inside(cx, height - 0.12, cz), inside(inner[index][0], height - 0.16, inner[index][1]), inside(inner[next(index)][0], height - 0.16, inner[next(index)][1]), inside(cx, height - 0.12, cz)], color: C.soil, facing: UP }));
  return [slope(points.map((_, index) => wall(points, index, 0, C.planter))), slope(inner.map((_, index) => wall(inner, index, height - 0.2, C.planter)), { fullOnly: true }), quads([...tops, ...soil])];
}

function pots() {
  const { radius, height, sides, z, xs } = G.pots;
  return xs.map((x) => post([x, z], [0, height], radius, sides, C.pot));
}

function hump({ x: [x0, x1], z: [z0, z1] }) {
  const { spring, rise, sides } = G.brickYard.hump;
  const point = (index, x) => {
    const angle = (index / sides) * Math.PI;
    return inside(x, spring + Math.sin(angle) * rise, (z0 + z1) / 2 - (Math.cos(angle) * (z1 - z0)) / 2);
  };
  const roof = rangeOf(sides).map((index) => ({ points: [point(index, x0), point(index + 1, x0), point(index + 1, x1), point(index, x1)], color: C.metal }));
  const ends = [x0, x1].flatMap((x) => rangeOf(sides).map((index) => ({ points: [inside(x, spring, (z0 + z1) / 2), point(index, x), point(index + 1, x), inside(x, spring, (z0 + z1) / 2)], color: C.metal })));
  return [block([x0, x1], [0, spring], [z0, z1], C.metal), slope([...roof, ...ends])];
}

function brickYard() {
  const { x, z: [z0, z1], back, height, thick, cap, humps } = G.brickYard;
  const wall = (xs, zs) => [block(xs, [0, height], zs, C.brick), block([xs[0] - 0.04, xs[1] + 0.04], [height, height + cap], [zs[0] - 0.04, zs[1] + 0.04], C.brickCap)];
  return [...wall([x, x + thick], [z0, z1]), ...wall([x + thick, back], [z0, z0 + thick]), ...wall([x + thick, back], [z1 - thick, z1]), ...humps.flatMap(hump)];
}

// 四邊形朝上那一側的法線（[沿牆, 往外, 往上]）；尖端退化成一條線時直接朝上。
function upwardOf([a, b, , d]) {
  const [u, v] = [b, d].map((point) => point.map((value, axis) => value - a[axis]));
  const [x, y, z] = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const length = Math.hypot(x, y, z) * (y < 0 ? -1 : 1);
  return length === 0 ? UP : [x / length, z / length, y / length];
}

// 彎月形修剪綠籬：沿角度一格一格，橫斷面照 profile 做成圓背。
function crescent({ at, outer, shift, bite, toward, from, to, height, tone }) {
  const { steps, profile } = G.crescents;
  const [cx, cz] = at;
  const radians = (angle) => (angle * Math.PI) / 180;
  const half = (Math.acos((outer * outer + shift * shift - bite * bite) / (2 * outer * shift)) * 180) / Math.PI;
  const [start, end] = [Math.max(from, toward + half), Math.min(to, toward + 360 - half)];
  const innerAt = (angle) => {
    const turn = radians(angle - toward);
    return Math.min(outer, shift * Math.cos(turn) + Math.sqrt(bite * bite - (shift * Math.sin(turn)) ** 2));
  };
  const point = (step, [share, rise]) => {
    const angle = start + ((end - start) * step) / steps;
    const inner = innerAt(angle);
    const radius = outer + (inner - outer) * share;
    const [x, z] = localOf([cx + Math.cos(radians(angle)) * radius, cz + Math.sin(radians(angle)) * radius]);
    return inside(x, height * rise * Math.min(1, (outer - inner) / 1.2), z);
  };
  return rangeOf(steps).flatMap((step) => profile.slice(1).map((next, index) => {
    const points = [point(step, profile[index]), point(step + 1, profile[index]), point(step + 1, next), point(step, next)];
    return { points, color: C[tone], facing: upwardOf(points) };
  }));
}

// 沿折線的窄長方塊（草坪紅磚收邊）：頂面加兩側，世界座標。
function curbLine(line) {
  const { width, height } = G.curb;
  return line.slice(1).flatMap((to, index) => {
    const from = line[index];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [nx, nz] = [(-(to[1] - from[1]) / length) * (width / 2), ((to[0] - from[0]) / length) * (width / 2)];
    const corner = ([x, z], side, y) => {
      const [lx, lz] = localOf([x + nx * side, z + nz * side]);
      return inside(lx, y, lz);
    };
    const cheek = (side) => ({ points: [corner(from, side, 0), corner(to, side, 0), corner(to, side, height), corner(from, side, height)], color: C.curb });
    return [{ points: [corner(from, -1, height), corner(to, -1, height), corner(to, 1, height), corner(from, 1, height)], color: C.curb }, cheek(-1), cheek(1)];
  });
}

function flag({ at, high, lamp }) {
  const { radius, wide, drop, gap, stripe, lampRadius, lampHeight } = G.flag;
  const [x, z] = localOf(at);
  const [low, top] = [high - drop[0], high - drop[1]];
  const sheet = (x0, x1, color, lift) => ({ points: [inside(x0, low, z + lift), inside(x1, low, z + lift), inside(x1, top, z + lift), inside(x0, top, z + lift)], color });
  const sides = lamp ? [[x - gap - wide, x - gap], [x + gap, x + gap + wide]] : [[x + gap, x + gap + wide]];
  const cloth = sides.flatMap(([a, b]) => [sheet(a, b, C.banner, 0), sheet(a + stripe, a + stripe * 2, C.bannerLight, 0.012), sheet(a + stripe, a + stripe * 2, C.bannerLight, -0.012)]);
  const head = lamp ? [post([x, z], [high, high + lampHeight * 0.4], lampRadius * 0.6, 10, C.shade), post([x, z], [high + lampHeight * 0.4, high + lampHeight], lampRadius, 10, C.pole)] : [];
  return [post([x, z], [0, high], radius, 6, C.pole), slope(cloth), ...head];
}

export const yardModels = () => [...G.kidneys.outlines.flatMap(kidney), ...pots(), ...brickYard(), quads(G.crescents.shapes.flatMap(crescent)), slope(G.curb.lines.flatMap(curbLine)), ...G.flags.flatMap(flag)];
