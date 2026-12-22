// 規則見 docs/技術規範.md 第 9 節第 191 條：人文社會館、電子通訊館的四面牆、南面內凹與鋼架、屋頂；兩棟同一套做法，數字在 twinHallsConfig.js。
import { boxQuads, faceOf, fine, pair, placeOf, range, wallQuads, windowQuads } from "./adminHallParts.js";
import { COMMS, HUMANITIES, TWIN, TWIN_COLORS, TWIN_FRAME } from "./twinHallsConfig.js";
import { brickTopOf, coolers, eaveOf, endWall, halfBrickWall, LIT_TONE, NORTH_TONE, rowOf, slabQuads, slotQuads, storeyBase, stripQuads } from "./twinHallParts.js";

const C = TWIN_COLORS;
export const HUM_PLACE = placeOf(HUMANITIES.place);
export const COMMS_PLACE = placeOf(COMMS.place);
const PLINTH = TWIN.raise + 0.3;
const marksOf = ({ from, bay, bays }) => range(bays + 1).map((index) => from + index * bay);

// 見第 191 條「北面紅框」：紅磚帶比牆面凸出一點，每條帶上兩道白線。
function redZone(face, [a, b], rows, tone) {
  const span = pair(a - 0.25, b + 0.15);
  const levels = [PLINTH, ...range(rows).flatMap((row) => rowOf(row)), brickTopOf(rows)];
  const bands = range(rows + 1).map((index) => pair(levels[index * 2], levels[index * 2 + 1]));
  const line = (y) => face.pane(span, [y - TWIN.line / 2, y + TWIN.line / 2], 0.13, tone.line);
  return bands.flatMap((y, index) => [
    ...face.ledge(span, y, [0, 0.12], tone.band),
    ...(index > 0 ? [line(y[0] + 0.12), line(y[0] + (y[1] - y[0]) * 0.55)] : []),
  ]);
}

function northWall(hall, place) {
  const face = faceOf(place, "north", [0, 0]);
  const marks = marksOf(hall.north);
  const span = pair(marks[0], marks[marks.length - 1]);
  const [r0, r1] = hall.north.red;
  const red = marks.slice(r0, r1 + 1);
  const plain = r0 === 0 ? marks.slice(r1) : marks.slice(0, r0 + 1);
  const rows = range(hall.storeys);
  const strips = rows.flatMap((row) => (row < hall.north.redRows
    ? [...stripQuads(face, red, rowOf(row), NORTH_TONE, { salt: row * 7, thick: true }), ...stripQuads(face, plain, rowOf(row), NORTH_TONE, { salt: row * 5 + 40 })]
    : stripQuads(face, marks, rowOf(row), NORTH_TONE, { salt: row * 11 })));
  return [
    ...wallQuads(face, [0, hall.size[0]], [0, eaveOf(hall.storeys)[0]], rows.map((row) => ({ y: rowOf(row), holes: [span] })), NORTH_TONE.wall),
    ...strips,
    ...redZone(face, pair(red[0], red[red.length - 1]), hall.north.redRows, NORTH_TONE),
    face.pane([0, hall.size[0]], [0, PLINTH], 0.02, NORTH_TONE.plinth),
    ...coolers(place, face, hall.coolers, marks),
  ];
}

// 南面內凹：下兩層窗下是紅磚帶、上面白牆；兩側是量體的側牆。
function southBack(hall, place) {
  const face = faceOf(place, "south", [0, hall.back]);
  const marks = marksOf(hall.south);
  const span = pair(marks[0], marks[marks.length - 1]);
  const top = eaveOf(hall.storeys)[0];
  const brick = rowOf(hall.south.bandRows - 1)[1] + 0.25;
  const rows = range(hall.storeys).map((row) => ({ y: rowOf(row), holes: [span] }));
  const wall = (from, to, color) => wallQuads(face, span, [from, to], rows.filter(({ y }) => y[0] >= from && y[1] <= to), color);
  return [
    ...wall(0, brick, LIT_TONE.band),
    ...wall(brick, top, LIT_TONE.wall),
    ...range(hall.south.bandRows).map((row) => face.pane(span, [storeyBase(row) + 0.35, storeyBase(row) + 0.42], 0.02, LIT_TONE.line)),
    ...rows.flatMap(({ y }, row) => stripQuads(face, marks, y, LIT_TONE, { salt: row * 6 + 80 })),
  ];
}

function steelFrame(hall, place) {
  const { size, beam, inset } = TWIN_FRAME;
  const v = pair(hall.size[1] - inset - size, hall.size[1] - inset);
  const marks = marksOf(hall.south).slice(1, -1);
  const posts = marks.flatMap((u) => boxQuads(place, [u - size / 2, u + size / 2], [0, beam[0]], v, C.post).filter((_, index) => index !== 1 && index !== 2));
  return [...posts, ...boxQuads(place, [hall.blocks.west[1], hall.blocks.east[0]], beam, v, C.post)];
}

function brickBlock(hall, place, [u0, u1], sides) {
  const top = eaveOf(hall.storeys)[0];
  const deep = hall.size[1] - hall.back;
  const face = faceOf(place, "south", [u0, hall.size[1]]);
  const windows = range(hall.storeys).map((row) => ({ y: rowOf(row, TWIN.slot.y), holes: hall.slots.map((s) => pair(s, s + TWIN.slot.wide)) }));
  const flank = (side) => halfBrickWall(faceOf(place, side, [side === "east" ? u1 : u0, hall.back]), [0, deep], { rows: hall.brickRows, top, tone: side === "east" ? LIT_TONE : NORTH_TONE, windows: [] });
  return [
    ...halfBrickWall(face, [0, u1 - u0], { rows: hall.brickRows, top, tone: LIT_TONE, windows }),
    ...windows.flatMap(({ y, holes }) => holes.flatMap((hole) => slotQuads(face, hole, y, LIT_TONE))),
    ...sides.flatMap(flank),
  ];
}

// 電通西南量體（B25）：紅磚框三欄綠玻璃，上面白牆。
function commsWestBlock() {
  const [u0, u1] = COMMS.blocks.west;
  const top = eaveOf(COMMS.storeys)[0];
  const face = faceOf(COMMS_PLACE, "south", [u0, COMMS.size[1]]);
  const width = (u1 - u0) / 3;
  const holes = range(3).map((index) => pair(index * width + 0.45, (index + 1) * width - 0.45));
  const windows = range(COMMS.storeys).map((row) => ({ y: rowOf(row, [0.7, 2.75]), holes }));
  const looks = { cols: [0, 0.5, 1], rows: [0, 0.6, 1], tints: C.green, depth: 0.22, bar: 0.07, frame: C.frame, reveal: C.brick };
  const flank = faceOf(COMMS_PLACE, "east", [u1, COMMS.back]);
  return [
    ...halfBrickWall(face, [0, u1 - u0], { rows: 2, top, tone: LIT_TONE, windows }),
    ...windows.flatMap(({ y }, row) => holes.flatMap((hole, index) => windowQuads(face, hole, y, looks, row * 3 + index))),
    ...halfBrickWall(flank, [0, COMMS.size[1] - COMMS.back], { rows: 2, top, tone: LIT_TONE, windows: [] }),
  ];
}

// 見第 191 條「人文南面玻璃量體」：紅磚框、三格三層大玻璃、每層一道金屬遮陽板。
function glassBlock() {
  const G = HUMANITIES.glassBlock;
  const [u0, u1] = HUMANITIES.blocks.east;
  const [back, front] = [HUMANITIES.back, HUMANITIES.size[1]];
  const face = faceOf(HUM_PLACE, "south", [u0, front]);
  const step = (u1 - u0 - G.pier) / G.bays;
  const holes = range(G.bays).map((index) => pair(index * step + G.pier, (index + 1) * step));
  const looks = { cols: G.cols, rows: G.split, tints: [C.green[0], C.green[1], C.green[1]], depth: G.depth, bar: G.bar, frame: C.mullion, reveal: C.brick };
  const wall = wallQuads(face, [0, u1 - u0], [0, G.top], G.rows.map((y) => ({ y, holes })), C.brick);
  const piers = range(G.bays + 1).flatMap((index) => face.fin([index * step, index * step + G.pier], [0, G.top], [0, 0.12], C.brick));
  const panes = G.rows.flatMap((y, row) => holes.flatMap((hole, index) => windowQuads(face, hole, y, looks, row * 4 + index)));
  const shelves = G.rows.flatMap((y) => { const level = y[0] + (y[1] - y[0]) * G.split[2]; return holes.flatMap((hole) => face.ledge(hole, [level, level + 0.07], [-G.depth, G.shelf], C.shelf)); });
  const east = faceOf(HUM_PLACE, "east", [u1, back]).pane([0, front - back], [0, G.top], 0, C.brick);
  const west = faceOf(HUM_PLACE, "west", [u0, back]).pane([0, front - back], [0, G.top], 0, C.brickNorth);
  const coping = boxQuads(HUM_PLACE, [u0 - 0.05, u1 + 0.05], [G.top, G.top + G.coping], [back - 0.3, front + 0.1], C.eave);
  return [...wall, ...piers, ...panes, ...fine(shelves), east, west, ...coping, ...aboveGlass(u0, u1)];
}

// 玻璃量體屋頂以上露出的主樓牆。
function aboveGlass(u0, u1) {
  const top = eaveOf(HUMANITIES.storeys)[0];
  const face = faceOf(HUM_PLACE, "south", [u0, HUMANITIES.back]);
  const y = rowOf(HUMANITIES.storeys - 1);
  const marks = range(4).map((index) => 0.5 + index * 2.8);
  const width = HUMANITIES.size[0] - u0;
  return [...wallQuads(face, [0, width], [HUMANITIES.glassBlock.top, top], [{ y, holes: [pair(marks[0], marks[3])] }], LIT_TONE.wall), ...stripQuads(face, marks, y, LIT_TONE, { salt: u1 })];
}

function roofs(hall, place, blocks) {
  const y = eaveOf(hall.storeys);
  const { u, v, high } = hall.roofBox;
  const [LONG, DEEP] = hall.size;
  return [
    ...slabQuads(place, [0, LONG], [0, hall.back], y),
    ...blocks.flatMap((span) => slabQuads(place, span, [hall.back, DEEP], y)),
    ...boxQuads(place, u, [y[1], y[1] + high], v, C.eave).filter((_, index) => index !== 2),
  ];
}

export function commsWalls() {
  const [LONG, DEEP] = COMMS.size;
  const top = eaveOf(COMMS.storeys)[0];
  return [
    ...northWall(COMMS, COMMS_PLACE),
    ...endWall(faceOf(COMMS_PLACE, "east", [LONG, 0]), { storeys: COMMS.storeys, brickRows: COMMS.brickRows, depth: DEEP, tone: LIT_TONE }),
    ...southBack(COMMS, COMMS_PLACE),
    ...steelFrame(COMMS, COMMS_PLACE),
    ...brickBlock(COMMS, COMMS_PLACE, COMMS.blocks.east, ["west"]),
    ...commsWestBlock(),
    faceOf(COMMS_PLACE, "west", [0, 0]).pane([0, DEEP], [0, top], 0, C.whiteNorth),
    ...roofs(COMMS, COMMS_PLACE, [COMMS.blocks.west, COMMS.blocks.east]),
  ];
}

export function humanitiesWalls() {
  const top = eaveOf(HUMANITIES.storeys)[0];
  return [
    ...northWall(HUMANITIES, HUM_PLACE),
    ...endWall(faceOf(HUM_PLACE, "west", [0, 0]), { storeys: HUMANITIES.storeys, brickRows: HUMANITIES.brickRows, depth: HUMANITIES.size[1], tone: NORTH_TONE }),
    ...southBack(HUMANITIES, HUM_PLACE),
    ...steelFrame(HUMANITIES, HUM_PLACE),
    ...brickBlock(HUMANITIES, HUM_PLACE, HUMANITIES.blocks.west, ["east"]),
    ...glassBlock(),
    faceOf(HUM_PLACE, "east", [HUMANITIES.size[0], 0]).pane([0, HUMANITIES.back], [0, top], 0, C.white),
    ...roofs(HUMANITIES, HUM_PLACE, [HUMANITIES.blocks.west]),
  ];
}
