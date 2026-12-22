// 規則見 docs/技術規範.md 第 9 節第 193 條：科學與航太館南面（清水框架、每層內退窗與欄板、鋼斜撐）與東南角、東西兩端。
import { SCI, SCI_COLORS as C } from "./sciAeroConfig.js";
import { faceOf, fine, pair, pickFrom, placeOf, range, steps, wallQuads } from "./adminHallParts.js";
import { strutQuads } from "./sciAeroParts.js";

export const SCI_PLACE = placeOf(SCI.place);
const P = SCI_PLACE;
const [LONG, DEEP] = SCI.size;
const S = SCI.south;
const FACE = faceOf(P, "south", [0, DEEP]);
const mid = ([a, b]) => (a + b) / 2;
const centreAt = (index) => S.first + (index - 1) * S.bay;

export const SOUTH_BAYS = Object.freeze(range(S.bays).map((index) => pair(index === 0 ? S.west : centreAt(index) + S.column / 2, index === S.bays - 1 ? S.end - 1.1 : centreAt(index + 1) - S.column / 2)));

function frameWall() {
  const rows = [{ y: S.ground.y, holes: SOUTH_BAYS }, ...S.rows.map((y) => ({ y: pair(y, y + S.open), holes: SOUTH_BAYS }))];
  const [at, thick] = S.ground.step;
  return [...wallQuads(FACE, [0, S.end], [0, SCI.top], rows, C.wall), ...FACE.ledge([0, S.end], [at, at + thick], [0, 0.14], C.sill)];
}

function recess(span, y, tone) {
  const reach = [-S.deep, 0];
  return [FACE.lid(span, y[0], reach, C.sill, 1), FACE.lid(span, y[1], reach, C.soffit, -1), FACE.cheek(span[0], y, reach, tone, 1), FACE.cheek(span[1], y, reach, tone, -1)];
}

function sashes(span, y, salt) {
  const { low, high, back, cols } = S.window;
  const band = pair(y + low, y + high);
  const at = (share) => span[0] + (span[1] - span[0]) * share;
  const panes = steps(cols).map(([a, b], index) => FACE.pane([at(a), at(b)], band, -back + 0.02, pickFrom(C.south[index === 3 || index === 4 ? 1 : (index + salt) % 2], salt + index, y)));
  const bars = cols.map((share) => FACE.pane([at(share) - 0.035, at(share) + 0.035], band, -back + 0.05, C.mullion));
  return [...panes, ...bars, FACE.pane(span, [band[1] - 0.05, band[1] + 0.05], -back + 0.05, C.mullion), FACE.pane(span, [y + low + 0.72, y + low + 0.78], -back + 0.05, C.mullion)];
}

function balcony(span, y) {
  const { half, pier, high, out, slats } = S.balcony;
  const at = mid(span);
  const rail = pair(y + 0.12, y + high - 0.08);
  const step = (rail[1] - rail[0]) / slats;
  const solid = [
    ...[at - half - pier, at + half].flatMap((s) => [...FACE.fin([s, s + pier], [y, y + high], out, C.sill), FACE.lid([s, s + pier], y + high, out, C.sill, 1)]),
    FACE.pane([at - half, at + half], rail, out[1] - 0.12, C.louverGap),
  ];
  return [...solid, ...fine(range(slats).map((index) => FACE.pane([at - half, at + half], [rail[0] + index * step + 0.035, rail[0] + (index + 1) * step], out[1] - 0.06, C.louver)))];
}

function shelf(span, y) {
  const { y: at, thick, out, hangers, hanger } = S.shelf;
  const [a, b] = span;
  return [
    ...fine(FACE.ledge(span, [y + at, y + at + thick], out, C.header)),
    ...fine(hangers.map((share) => a + (b - a) * share).map((s) => FACE.pane([s - hanger / 2, s + hanger / 2], [y + at, y + S.open], out[1] - 0.06, C.tube))),
    ...fine([FACE.pane(span, [y + at + thick + 0.12, y + at + thick + 0.2], out[1] - 0.05, C.tube)]),
  ];
}

function chevron(span, y) {
  const { size, out, foot, tip, plate: [wide, high], lining } = S.chevron;
  const [a, b] = span;
  const top = y + S.open;
  const beams = [[a + 0.1, a + (b - a) / 2 - tip], [b - 0.1, a + (b - a) / 2 + tip]].flatMap(([from, to]) => strutQuads(P, FACE, { from: [from, y + foot], to: [to, top - high * 0.8], size, reach: [out - size, out] }, C.steelLit, C.steel));
  const rim = [[[a, b], [top - lining, top]], [[a, a + lining], [y, top]], [[b - lining, b], [y, top]]].map(([s, band]) => FACE.pane(s, band, out + 0.12, C.lining));
  return [...beams, FACE.pane([mid(span) - wide / 2, mid(span) + wide / 2], [top - high, top - lining], out + 0.04, C.steel), ...rim, FACE.lid([a, b], y + 0.02, [-S.deep, 0], C.lining, 1)];
}

function cell(span, bay, y, row) {
  const { low, high, back } = S.window;
  const braced = S.braces.includes(bay);
  const wall = braced ? C.steel : C.reveal;
  return [
    ...recess(span, [y, y + S.open], wall),
    FACE.pane(span, [y + low - 0.1, y + high + 0.1], -back, C.south[0][(bay + row) % 4]),
    FACE.pane(span, [y + high + 0.05, y + S.open], -back + 0.03, C.header),
    FACE.pane(span, [y, y + S.parapet.high], S.parapet.out, C.sill),
    FACE.lid(span, y + S.parapet.high, [-S.deep, S.parapet.out], C.sill, 1),
    ...balcony(span, y),
    ...fine(sashes(span, y, bay * 7 + row * 3)),
    ...(braced ? chevron(span, y) : shelf(span, y)),
  ];
}

function groundRow() {
  const { y } = S.ground;
  return SOUTH_BAYS.flatMap((span) => [
    ...recess(span, y, C.reveal),
    FACE.pane(span, y, -S.deep + 0.02, C.hole),
    ...fine(range(5).map((index) => span[0] + ((span[1] - span[0]) * index) / 4).map((s) => FACE.pane([s - 0.05, s + 0.05], y, -S.deep + 0.06, C.mullion))),
    ...fine([FACE.pane(span, [y[1] - 0.9, y[1] - 0.8], -S.deep + 0.06, C.mullion)]),
  ]);
}

function corner() {
  const { tile, fin, slot, block, deep, pinhole, slab } = SCI.corner;
  const all = [0, SCI.top];
  const back = [-deep, 0];
  const floors = [S.rows[0] - SCI.each, ...S.rows];
  return [
    FACE.pane(tile, all, -deep, C.tileWall), FACE.cheek(tile[0], all, back, C.bare, 1),
    ...FACE.fin(fin, all, back, C.column), ...FACE.fin(block, all, back, C.column),
    FACE.pane(slot, all, -deep, C.tileWall),
    ...floors.flatMap((y) => [
      FACE.pane(pinhole.s, [y + pinhole.low, y + pinhole.high], -deep + 0.03, C.hole),
      ...FACE.ledge([slot[0], slot[1]], [y - slab.thick, y], slab.out, C.sill),
      FACE.pane([slot[0] + 1.0, slot[1] - 0.6], [y, y + 2.3], -deep + 0.03, C.hole),
      FACE.pane(slot, [y, y + slab.rail], slab.out[1] - 0.1, C.louver),
    ]),
    FACE.lid([S.end, LONG], SCI.top, back, C.bare, 1),
  ];
}

// 素面牆的每層水平施工縫與幾道直縫。
export function jointQuads(face, [a, b], color = C.joint) {
  const { every, first, thick, uprights } = SCI.joints;
  const count = Math.floor((SCI.top - first) / every) + 1;
  const flat = range(count).map((index) => first + index * every).map((y) => face.pane([a, b], [y, y + thick], 0.012, color));
  const cuts = range(Math.max(0, Math.ceil((b - a) / uprights) - 1)).map((index) => a + (index + 1) * uprights);
  return fine([...flat, ...cuts.map((s) => face.pane([s, s + thick], [0, SCI.top], 0.012, color))]);
}

function ends() {
  const east = faceOf(P, "east", [LONG, 0]);
  const west = faceOf(P, "west", [0, 0]);
  const eastSpan = pair(SCI.lobby.v, DEEP);
  const westSpan = pair(SCI.tower.v[1], DEEP);
  return [east.pane(eastSpan, [0, SCI.top], 0, C.bareEast), ...jointQuads(east, eastSpan, C.jointEast), west.pane(westSpan, [0, SCI.top], 0, C.bareWest), ...jointQuads(west, westSpan)];
}

export const sciSouth = () => [
  ...frameWall(),
  ...S.rows.flatMap((y, row) => SOUTH_BAYS.flatMap((span, bay) => cell(span, bay, y, row))),
  ...groundRow(),
  ...corner(),
  ...ends(),
];
