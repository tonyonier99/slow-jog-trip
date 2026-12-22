// 規則見 docs/技術規範.md 第 9 節第 187 條：忠勤樓北側黑色玻璃小館、地下室車道、燈桿旗；數字在 zhongqinConfig.js。
import { ZQ_COLORS, ZQ_COURT, ZQ_HALL, ZQ_POLES } from "./zhongqinConfig.js";
import { ZQ_GROUNDS } from "../venue/zhongqinGroundsConfig.js";
import { box, faceOf, group, onFace, pair, pane, pick, sloped } from "./zhongqinParts.js";

const C = ZQ_COLORS;

function ringOnEast(x, { z, y, radius, hole, sides, out }) {
  const at = (r, index) => { const angle = (index / sides) * Math.PI * 2; return [x + out, y + Math.sin(angle) * r, z + Math.cos(angle) * r]; };
  return Array.from({ length: sides }, (_, index) => ({ points: [at(hole, index), at(radius, index), at(radius, index + 1), at(hole, index + 1)], normal: [1, 0, 0], color: C.disc }));
}

function eastGlass() {
  const { x, z, eave, mullion, bar, mid, teal, tealY, sill } = ZQ_HALL;
  const east = faceOf("x", x[1], 1);
  const topAt = (s) => eave[0] + ((eave[1] - eave[0]) * (s - z[0])) / (z[1] - z[0]);
  const count = Math.round((z[1] - z[0]) / mullion);
  const at = (index) => z[0] + ((z[1] - z[0]) * index) / count;
  const glass = Array.from({ length: count }, (_, index) => {
    const [a, b] = [at(index), at(index + 1)];
    return [pane(east, [a, b], [sill, mid], 0.02, pick(C.hallGlass, a, 1)), { points: [[x[1] + 0.02, mid, a], [x[1] + 0.02, mid, b], [x[1] + 0.02, topAt(b), b], [x[1] + 0.02, topAt(a), a]], normal: [1, 0, 0], color: pick(C.hallGlass, a, 2) }];
  }).flat();
  const posts = Array.from({ length: count + 1 }, (_, index) => onFace(east, [at(index) - bar / 2, at(index) + bar / 2], [sill, topAt(at(index))], [0, 0.12], C.hallFrame));
  return { quads: [...glass, pane(east, teal, tealY, 0.04, C.hallTeal)], boxes: [...posts, onFace(east, z, [mid - 0.08, mid + 0.08], [0, 0.12], C.hallFrame)] };
}

function hallRoof() {
  const { x, z, eave, back, over, thick } = ZQ_HALL;
  const [w, e, n, s] = [x[0] - over, x[1] + over, z[0] - over, z[1] + over];
  const corner = (lift) => [[e, eave[0] + lift, n], [e, eave[1] + lift, s], [w, back + lift, s], [w, back + lift, n]];
  const [low, high] = [corner(0.02), corner(thick)];
  const rims = [[0, 1, [1, 0, 0]], [1, 2, [0, 0, 1]], [2, 3, [-1, 0, 0]], [3, 0, [0, 0, -1]]].map(([a, b, away]) => sloped([low[a], low[b], high[b], high[a]], C.hallRoof, away));
  return [sloped(high, C.hallRoof, [0, 1, 0]), sloped(low, C.hallWood, [0, -1, 0]), ...rims];
}

function hallSides() {
  const { x, z, eave, back, sill, lattice, fins } = ZQ_HALL;
  const north = faceOf("z", z[0], -1);
  const wall = (at, top, away) => sloped([[x[0], sill, at], [x[1], sill, at], [x[1], top, at], [x[0], back, at]], C.hallWood, away);
  const cell = (y, col, line) => pane(north, [lattice.x[0] + col * 0.46, lattice.x[0] + col * 0.46 + 0.36], [y[0] + line * 0.44, y[0] + line * 0.44 + 0.34], 0.04, C.disc);
  const cells = lattice.ys.flatMap((y) => [0, 1, 2].flatMap((col) => [0, 1, 2].map((line) => cell(y, col, line))));
  const gap = (fins.x[1] - fins.x[0]) / fins.count;
  const rods = Array.from({ length: fins.count }, (_, index) => onFace(north, [fins.x[0] + gap * index, fins.x[0] + gap * index + 0.09], fins.y, [0.1, 0.22], C.disc));
  return group({ quads: [wall(z[0], eave[0], [0, 0, -1]), wall(z[1], eave[1], [0, 0, 1]), pane(faceOf("x", x[0], -1), z, [sill, back], 0, C.hallWood)], fine: cells, fineBoxes: rods });
}

function glassHall() {
  const { x, z, disc, plinth } = ZQ_HALL;
  const base = [box([x[0] - 0.2, x[1] + plinth.out], [0, plinth.height], [z[0] - 0.3, z[1] + 0.2], C.plinth), box([x[1] + plinth.out, x[1] + plinth.out + plinth.step], [0, plinth.height / 2], [z[0] + 1, z[0] + 8], C.plinth)];
  return group({ boxes: base, quads: [...hallRoof(), ...ringOnEast(x[1], disc)] }, eastGlass(), hallSides());
}

function courtRamp() {
  const { ramp: { x, z, wall, top }, gate, moat, curb } = ZQ_COURT;
  const face = faceOf("z", z[1], -1);
  const slope = (from, to) => [sloped([[from, 0, z[0]], [from, top[0], z[0]], [from, top[1], z[1]], [from, 0, z[1]]], C.court, [from - to, 0, 0]), sloped([[to, 0, z[0]], [to, top[0], z[0]], [to, top[1], z[1]], [to, 0, z[1]]], C.court, [to - from, 0, 0]), sloped([[from, top[0], z[0]], [to, top[0], z[0]], [to, top[1], z[1]], [from, top[1], z[1]]], C.courtTop, [0, 1, 0]), pane(faceOf("z", z[0], -1), [from, to], [0, top[0]], 0, C.court)];
  const curbs = curb.line.slice(1).map((to, index) => {
    const from = curb.line[index];
    const size = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [nx, nz] = [(-(to[1] - from[1]) / size) * curb.width, ((to[0] - from[0]) / size) * curb.width];
    const flat = [[from[0], curb.height, from[1]], [to[0], curb.height, to[1]], [to[0] + nx, curb.height, to[1] + nz], [from[0] + nx, curb.height, from[1] + nz]];
    const outer = [[from[0], 0, from[1]], [to[0], 0, to[1]], [to[0], curb.height, to[1]], [from[0], curb.height, from[1]]];
    return [sloped(flat, C.courtTop, [0, 1, 0]), sloped(outer, C.court, [-nx, 0, -nz])];
  });
  return group({
    boxes: [
      ...[x[0] - gate.post, x[1]].map((at) => box([at, at + gate.post], [0, gate.top], [z[1] - 0.3, z[1] + 0.3], C.column)),
      box([x[0] - gate.post, x[1] + gate.post], [gate.y[1], gate.top], [z[1] - 0.2, z[1] + 5.6], C.wall),
      box([moat.x[0], moat.x[1]], [0, moat.top], [moat.z, moat.z + moat.thick], C.court),
      box([x[1], x[1] + wall], [0, moat.top], [moat.z, z[1]], C.court),
    ],
    quads: [...slope(x[0] - wall, x[0]), ...slope(x[1], x[1] + wall), pane(face, x, gate.y, -0.05, C.gate), ...curbs.flat()],
    fine: Array.from({ length: 9 }, (_, index) => pane(face, x, [0.24 * (index + 1), 0.24 * (index + 1) + 0.03], -0.03, C.deep)),
    fineBoxes: gate.coolers.map((s) => onFace(face, [s - 0.42, s + 0.42], [gate.top, gate.top + 0.6], [-1.2, -0.8], C.cooler)),
  });
}

function pole({ at: [x, z], yaw }) {
  const { height, radius, cup, flag } = ZQ_POLES;
  const box4 = (r, y) => box([x - r, x + r], y, [z - r, z + r], C.pole);
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  const banner = (side) => {
    const near = side * flag.gap;
    const far = side * (flag.gap + flag.width);
    const points = [[x + cos * near, flag.top - flag.drop, z - sin * near], [x + cos * far, flag.top - flag.drop, z - sin * far], [x + cos * far, flag.top, z - sin * far], [x + cos * near, flag.top, z - sin * near]];
    return [sloped(points, C.flag, [0, 0, 1]), sloped(points.map(([px, py, pz]) => [px, py, pz - 0.08]), C.flag, [0, 0, -1])];
  };
  const mouth = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const cups = mouth.map(([a, b], index) => {
    const [c, d] = mouth[(index + 1) % 4];
    return sloped([[x + a * cup.low, height, z + b * cup.low], [x + c * cup.low, height, z + d * cup.low], [x + c * cup.high, height + cup.rise, z + d * cup.high], [x + a * cup.high, height + cup.rise, z + b * cup.high]], C.lampCup, [a + c, 0, b + d]);
  });
  const lidTop = sloped(mouth.map(([a, b]) => [x + a * cup.high, height + cup.rise, z + b * cup.high]), C.lampCup, [0, 1, 0]);
  return { boxes: [box4(radius, [0, height]), box4(0.2, [0, 0.12])], quads: [...cups, lidTop, ...banner(1), ...banner(-1)] };
}

function ringBed() {
  const { centre: [cx, cz], radius, height, width, sides } = ZQ_GROUNDS.ringBed;
  const at = (r, y, index) => { const angle = (index / sides) * Math.PI * 2; return [cx + Math.cos(angle) * r, y, cz + Math.sin(angle) * r]; };
  const inner = radius - width;
  return { quads: Array.from({ length: sides }, (_, index) => {
    const middle = ((index + 0.5) / sides) * Math.PI * 2;
    const away = [Math.cos(middle), 0, Math.sin(middle)];
    return [
      sloped([at(radius, 0, index), at(radius, 0, index + 1), at(radius, height, index + 1), at(radius, height, index)], C.court, away),
      sloped([at(inner, height, index), at(inner, height, index + 1), at(radius, height, index + 1), at(radius, height, index)], C.courtTop, [0, 1, 0]),
      sloped([[cx, height - 0.1, cz], at(inner, height - 0.1, index), at(inner, height - 0.1, index + 1), at(inner, height - 0.1, index + 1)], C.soil, [0, 1, 0]),
    ];
  }).flat() };
}

export const northCourt = () => group(glassHall(), courtRamp(), ringBed());
export const flagPoles = () => group(...ZQ_POLES.at.map(pole));
