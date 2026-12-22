import { XUESI_STAIRS } from "./xuesiStairsConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 181 條（學思樓東面大台階：南段看台座位、北端斜邊細階、頂端平台）。
const S = XUESI_STAIRS;
const ACROSS_X = Math.PI / 2;
const at = (x, z) => Object.freeze([x, z]);
const seatRun = () => (S.foot - S.top) / S.seats.count;
const seatRise = () => S.rise / S.seats.count;
const splitAt = (tier) => S.seats.split[0] + ((S.seats.split[1] - S.seats.split[0]) * tier) / (S.seats.count - 1);
const northAt = (x) => S.north - S.wedge * (S.foot - x);

function cube(material, [x0, x1], [y0, y1], [z0, z1]) {
  const [cx, cz] = S.centre;
  return Object.freeze({ material, size: [x1 - x0, y1 - y0, z1 - z0], from: [(x0 + x1) / 2 - cx, y0, (z0 + z1) / 2 - cz] });
}

function seatParts(tier) {
  const front = S.foot - tier * seatRun();
  const height = (tier + 1) * seatRise();
  const north = splitAt(tier);
  const { board, cap } = S;
  return [
    cube(S.looks.step, [S.top, front], [0, height], [S.south, north]),
    cube(S.looks.seat, [front - board.depth, front + board.over], [height - seatRise(), height + board.thick], [S.south, north]),
    cube(S.looks.cap, [front - seatRun(), front], [0, height + board.thick], [north, north + cap.thick]),
  ];
}

function stepParts(step) {
  const run = seatRun() / S.steps.perSeat;
  const front = S.foot - step * run;
  const height = ((step + 1) * seatRise()) / S.steps.perSeat;
  const south = splitAt(Math.floor(step / S.steps.perSeat));
  return cube(S.looks.step, [S.top, front], [0, height], [northAt(front), south]);
}

function stairCubes() {
  const steps = S.seats.count * S.steps.perSeat;
  const parts = [
    ...Array.from({ length: S.seats.count }, (_, tier) => seatParts(tier)).flat(),
    ...Array.from({ length: steps }, (_, step) => stepParts(step)),
    cube(S.looks.step, [S.back, S.top], [0, S.rise], [northAt(S.top), S.south]),
  ];
  return Object.freeze([Object.freeze({ at: S.centre, yaw: 0, parts: Object.freeze(parts) })]);
}

function stairPad([z0, z1], steps) {
  const [x0, x1] = [S.top, S.foot];
  const half = Object.freeze([-(z1 - z0) / 2, (z1 - z0) / 2]);
  return Object.freeze({ at: at((x0 + x1) / 2, (z0 + z1) / 2), yaw: ACROSS_X, x: half, z: Object.freeze([-(x1 - x0) / 2, (x1 - x0) / 2]), low: 0, high: S.rise, steps, lowSide: 1 });
}

function landingPad() {
  const [x0, x1] = [S.back, S.top + S.seam];
  const [z0, z1] = [northAt(S.top), S.south];
  return Object.freeze({ at: at((x0 + x1) / 2, (z0 + z1) / 2), yaw: 0, x: Object.freeze([-(x1 - x0) / 2, (x1 - x0) / 2]), z: Object.freeze([-(z1 - z0) / 2, (z1 - z0) / 2]), low: S.rise, high: S.rise, steps: 0, lowSide: 1 });
}

function edgeLines() {
  const northEdge = Object.freeze([at(S.edgeFrom, northAt(S.edgeFrom) - S.edgeOut), at(S.top, northAt(S.top) - S.edgeOut), at(S.back, northAt(S.top) - S.edgeOut)]);
  const southEdge = Object.freeze([at(S.edgeFrom, S.south + S.edgeOut), at(S.back, S.south + S.edgeOut)]);
  return Object.freeze([northEdge, southEdge]);
}

export function xuesiStairsSite() {
  const fine = stairPad([northAt(S.top), S.padSplit], S.seats.count * S.steps.perSeat);
  const seats = stairPad([S.padSplit, S.south], S.seats.count);
  return Object.freeze({ view: S.view, cubes: stairCubes(), stepPads: Object.freeze([fine, seats, landingPad()]), edgeStops: edgeLines() });
}
