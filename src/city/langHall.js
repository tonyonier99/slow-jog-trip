// 規則見 docs/技術規範.md 第 9 節第 188 條：語文大樓三面（南、東、北）與南北入口（數字在 archLangConfig.js）。
import { ARCH_LANG, ARCH_LANG_COLORS as C } from "./archLangConfig.js";
import { block, box, coolerAt, crown, FACES, flat, frameBay, gather, glassRow, ledge, northEnd, pair, pane, post, quadsOf, rangeOf, spansOf, world } from "./archLangParts.js";
import { langYard } from "./archLangYard.js";

const { slab, south, north, east, column, vault, apron, cooler, recess } = ARCH_LANG;
const NEAR = pair(-217, slab.z[1]);
const UPPER = Object.freeze([1, 2, 3]);
const isEntry = ([a, b], [e0, e1]) => a >= e0 - 0.01 && b <= e1 + 0.01;
const postsFor = (face, { columns, thin }, color = C.white) => columns.flatMap((s) => post(face, s, thin.includes(s) ? column.thin : column.wide, color));

function southFace() {
  const face = FACES.south;
  const spans = [[slab.split, south.columns[0]], ...spansOf(south.columns)];
  const bays = spans.map((span) => frameBay(face, span, { panel: C.southPanel, base: C.base, ...(isEntry(span, south.entry) ? { levels: UPPER, cols: 2, cooled: false } : {}) }));
  return gather([...bays, postsFor(face, south), crown(face, [slab.split, slab.x[1]])]);
}

const EAST_COOLERS = Object.freeze([1, 2, 3].flatMap((bay) => [0.35, 0.68].map((share) => [bay - 1, share])));
function eastFace() {
  const face = FACES.east;
  const spans = spansOf(east.columns);
  const units = EAST_COOLERS.flatMap(([bay, share]) => coolerAt(face, spans[bay][0] + (spans[bay][1] - spans[bay][0]) * share, 2));
  return gather([...spans.map((span) => frameBay(face, span, { panel: C.eastPanel, cooled: false })), postsFor(face, { columns: east.columns, thin: [] }), crown(face, slab.z), { coarse: [], fine: units }]);
}

function northCanopy() {
  const { x, out, y, posts, post: size } = north.canopy;
  const z = pair(slab.z[0] - out, slab.z[0]);
  const front = z[0] + 0.5;
  return { boxes: [box(x, y, z, C.gateRoof), ...posts.map((s) => box(pair(s - size / 2, s + size / 2), pair(0, y[0]), pair(front, front + size), C.whiteShade))] };
}

function northFace() {
  const face = FACES.north;
  const spans = spansOf(north.columns.slice(1));
  const bays = spans.map((span) => frameBay(face, span, { panel: C.northPanel, share: cooler.northShare, ...(isEntry(span, north.entry) ? { levels: UPPER, cols: 2, cooled: false } : {}) }));
  const doors = [...glassRow(face, north.entry, [0.05, 3.1], 6, C.upper), ...ledge(face, north.entry, [2.3, 2.4], [-recess, 0], C.whiteShade)];
  return gather([...bays, doors, postsFor(face, north, C.northWhite), crown(face, [slab.split, slab.x[1]], C.northBeam), northEnd(slab.x[1], -1)]);
}

const FRONT = FACES.south;
const archAt = ([a, b], angle, end) => [(a + b) / 2 - (Math.cos(angle) * (b - a)) / 2, vault.spring[end] + Math.sin(angle) * vault.rise[end]];
const worldPoint = ([s, y], t) => [s, y, FRONT.at + t];

function vaultShell(span) {
  return rangeOf(vault.sides).flatMap((side) => {
    const [a0, a1] = [side, side + 1].map((index) => (index / vault.sides) * Math.PI);
    const [p, q, r, s] = [archAt(span, a0, 0), archAt(span, a1, 0), archAt(span, a1, 1), archAt(span, a0, 1)];
    const mid = (a0 + a1) / 2;
    const up = [-Math.cos(mid), Math.sin(mid), -0.2];
    const lifted = ([x, y]) => [x, y + vault.thick];
    const under = [worldPoint(p, 0), worldPoint(q, 0), worldPoint(r, vault.out), worldPoint(s, vault.out)];
    const over = [worldPoint(lifted(p), 0), worldPoint(lifted(q), 0), worldPoint(lifted(r), vault.out), worldPoint(lifted(s), vault.out)];
    const rim = [worldPoint(s, vault.out), worldPoint(r, vault.out), worldPoint(lifted(r), vault.out), worldPoint(lifted(s), vault.out)];
    return [{ points: under, normal: up.map((value) => -value), color: C.vaultUnder }, { points: over, normal: up, color: C.vault }, { points: rim, normal: [0, 0, 1], color: C.vault }];
  });
}

// 拱腳之間的倒三角填面（兩拱相接處的水平邊）與兩側收頭。
function vaultSpringers() {
  return vault.edges.map((s) => {
    const half = 0.12;
    const [low, high] = vault.spring;
    const points = [[s - half, low - vault.foot, FRONT.at], [s + half, low - vault.foot, FRONT.at], [s + half, high - vault.foot, FRONT.at + vault.out], [s - half, high - vault.foot, FRONT.at + vault.out]];
    return [{ points, normal: [0, -1, 0], color: C.vaultUnder }, pane(FRONT, [s - half, s + half], [high - vault.foot, high + vault.thick], vault.out, C.vault), ...[-1, 1].map((sign) => ({ points: [[s + sign * half, low - vault.foot, FRONT.at], [s + sign * half, high - vault.foot, FRONT.at + vault.out], [s + sign * half, high + vault.thick, FRONT.at + vault.out], [s + sign * half, low + vault.thick, FRONT.at]], normal: [sign, 0, 0], color: C.vault }))];
  }).flat();
}

function entryDoors() {
  const { door, plate } = vault;
  const spans = spansOf(south.columns).filter((span) => isEntry(span, south.entry));
  return [
    ...spans.flatMap(([a, b], index) => {
      const mid = (a + b) / 2;
      const opened = index === 1 ? [pane(FRONT, [mid, b], [apron.high, door.head], -recess + 0.02, C.dark)] : [];
      return [
        ...glassRow(FRONT, [a, b], [apron.high, door.head], 2, C.entryGlass), ...glassRow(FRONT, [a, b], [door.head, door.top], 1, C.entryGlass, 5), ...opened,
        ...[a + 0.2, mid, b - 0.2].map((s) => pane(FRONT, [s - 0.05, s + 0.05], [apron.high, door.top], -recess + 0.04, C.entryFrame)),
        ...[apron.high + 0.1, 1.1, door.head].map((y) => pane(FRONT, [a, b], [y - 0.05, y + 0.05], -recess + 0.04, C.entryFrame)),
      ];
    }),
    ...ledge(FRONT, south.entry, [door.top, 4.97], [-recess, 0.02], C.vaultUnder),
    ...block(FRONT, plate.x, plate.y, [0, plate.out], C.plate),
  ];
}

function apronQuads() {
  const { x, out, high, tile, cheeks } = apron;
  const wedge = ({ x: [a, b], high: top }) => {
    const [z0, z1, z2] = [FRONT.at, FRONT.at + out * 0.55, FRONT.at + out];
    const side = (s, sign) => ({ points: [[s, 0, z0], [s, 0, z2], [s, top, z1], [s, top, z0]], normal: [sign, 0, 0], color: C.concrete });
    return [side(a, -1), side(b, 1), { points: [[a, top, z0], [b, top, z0], [b, top, z1], [a, top, z1]], normal: [0, 1, 0], color: C.concrete }, { points: [[a, top, z1], [b, top, z1], [b, 0, z2], [a, 0, z2]], normal: [0, 0.8, 0.6], color: C.concrete }];
  };
  const end = FRONT.at + out;
  const deck = { points: [[x[0], high, FRONT.at], [x[1], high, FRONT.at], [x[1], high, end - 0.9], [x[0], high, end - 0.9]], normal: [0, 1, 0], color: C.ramp };
  const slope = { points: [[x[0], high, end - 0.9], [x[1], high, end - 0.9], [x[1], 0.035, end], [x[0], 0.035, end]], normal: [0, 1, 0.1], color: C.ramp };
  return [deck, slope, flat(FRONT, x, high + 0.006, tile, C.tile, 1), ...cheeks.flatMap(wedge)];
}

const FACE_PARTS = gather([southFace(), eastFace(), northFace()]);
const ENTRY = [...spansOf(vault.edges).flatMap(vaultShell), ...vaultSpringers(), ...entryDoors(), ...apronQuads()];
export const LANG_MODELS = Object.freeze([world(NEAR, { quads: [...FACE_PARTS.coarse, ...ENTRY], ...northCanopy() })]);
export const LANG_FINE = Object.freeze([world(NEAR, quadsOf(FACE_PARTS.fine, langYard()))]);
