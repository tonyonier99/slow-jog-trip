import { beam, box, disc, posed } from "../city/landmarkParts.js";
import { ANNEX, ANNEX_FENCE, ANNEX_STAIR, STEEL_STAIR, laneFrame } from "./southLaneConfig.js";

const range = (count) => Array.from({ length: count }, (_, index) => index);

function windowParts([u, wide], [low, high], pane) {
  const { frame } = ANNEX;
  const tall = high - low;
  const bar = (w, h, x, y) => box("annexSash", [w, h, 0.09], [x, y, 0.03]);
  return [
    box(pane, [wide, tall, 0.04], [u, low, 0.02]),
    bar(wide + frame, frame, u, low - frame / 2), bar(wide + frame, frame, u, high - frame / 2),
    ...[-0.5, 0, 0.5].filter((share) => share !== 0 || wide > 0.8).map((share) => bar(frame, tall, u + share * wide, low)),
  ];
}

function coolerParts(u) {
  const { cooler: [wide, high, deep], ledge } = ANNEX;
  const fans = [0.3, 0.72].map((share) => disc("annexFan", 0.24, 0.03, [u, ledge.y + ledge.thick + high * share, ledge.out - 0.2 + 0.015], 12));
  return [box("annexCooler", [wide, high, deep], [u, ledge.y + ledge.thick, ledge.out - 0.2 - deep / 2]), ...fans];
}

function cageParts(u) {
  const { cooler: [wide, high, deep], ledge, cage: { grow, bar, every } } = ANNEX;
  const [low, front] = [ledge.y + ledge.thick, ledge.out - 0.2 + grow];
  const side = wide / 2 + grow;
  const rails = [0.03, high * 0.5, high + grow].map((y) => box("annexCage", [side * 2, bar, bar], [u, low + y, front]));
  const uprights = range(Math.floor((side * 2) / every) + 1).map((index) => box("annexCage", [bar * 0.7, high + grow, bar * 0.7], [u - side + index * every, low, front]));
  const ends = [-side, side].flatMap((shift) => [0.03, high + grow].map((y) => box("annexCage", [bar, bar, deep + grow], [u + shift, low + y, front - (deep + grow) / 2])));
  return [...rails, ...uprights, ...ends];
}

function wireParts() {
  const { cables, cable, cableSteps, drops, belt } = ANNEX;
  const hung = ({ from, to, y, sag, out }) => {
    const at = (share) => [from + (to - from) * share, y - sag * 4 * share * (1 - share), out];
    return range(cableSteps).map((index) => beam("annexCable", at(index / cableSteps), at((index + 1) / cableSteps), [cable, cable]));
  };
  return [...cables.flatMap(hung), ...drops.map(([u, long]) => box("annexCable", [cable, long, cable], [u, belt[0] - long, 0.04]))];
}

function frontParts() {
  const { low, belt, columns, column, columnOut, canopy, pipes, pipe, ledge, coolers, high, trim } = ANNEX;
  const mid = (ledge.from + ledge.to) / 2;
  return [
    ...ANNEX.windows.flatMap((spec, index) => windowParts(spec, [ANNEX.sill, ANNEX.head], index % 3 === 1 ? "annexPaneDark" : "annexPane")),
    ...ANNEX.lowWindows.flatMap((spec) => windowParts(spec, [ANNEX.lowSill, ANNEX.lowHead], "annexPaneDark")),
    box("annexSteel", [low[0], 0.14, 0.5], [low[0] / 2, belt[0], 0.25]), box("annexSteel", [low[0], 0.14, 0.5], [low[0] / 2, belt[1] - 0.14, 0.25]), box("annexSteel", [low[0], belt[1] - belt[0], 0.12], [low[0] / 2, belt[0], 0.1]),
    ...columns.map((u) => box("annexSteel", [column, canopy.y, column], [u, 0, columnOut])),
    ...pipes.map((u) => box("lanePole", [pipe, canopy.y, pipe], [u, 0, 0.12])),
    box("annexSteel", [ledge.to - ledge.from, ledge.thick, ledge.out], [mid, ledge.y, ledge.out / 2]),
    ...coolers.flatMap(coolerParts), ...coolers.flatMap(cageParts), ...wireParts(),
    box("annexSash", [high.to - high.from, trim.high, trim.out], [(high.from + high.to) / 2, trim.y, trim.out / 2]),
    ...pipes.flatMap((u) => range(5).map((index) => box("annexSteel", [pipe * 1.7, 0.05, pipe * 1.5], [u, 0.8 + index * 2.1, 0.12]))),
  ];
}

function deckParts() {
  const { high, canopy, eave, deckRail: { lifts, bar, every } } = ANNEX;
  const [length, front] = [canopy.to - canopy.from, canopy.out - 0.12];
  const mid = (canopy.from + canopy.to) / 2;
  const top = canopy.y + canopy.thick;
  return [
    box("annexSoffit", [high.to - high.from + eave.out * 2, eave.thick, high.depth + eave.out * 2], [(high.from + high.to) / 2, eave.y, -high.depth / 2]),
    ...lifts.map((lift) => box("lanePole", [length, bar, bar], [mid, top + lift, front])),
    ...range(Math.floor(length / every) + 1).map((index) => box("lanePole", [bar, lifts.at(-1) + bar, bar], [canopy.from + index * every, top, front])),
  ];
}

function bodyParts() {
  const { low: [length, height, depth], high, canopy, west } = ANNEX;
  const wide = high.to - high.from;
  const skin = 0.06;
  return [
    box("annexGrey", [length, height, depth], [length / 2, 0, -depth / 2]),
    box("annexPale", [skin, height + 0.35, depth + 0.02], [-skin / 2, 0, -depth / 2]),
    box("annexGrey", [wide, high.y[1] - high.y[0], high.depth], [high.from + wide / 2, high.y[0], -high.depth / 2]),
    box("annexSoffit", [canopy.to - canopy.from, canopy.thick, depth + canopy.out * 2], [(canopy.from + canopy.to) / 2, canopy.y, -depth / 2]),
    ...deckParts(),
    box("annexSteel", [west.size, west.size, depth], [-west.size / 2 - skin, west.beam, -depth / 2]), ...west.columns.map((v) => box("annexSteel", [west.size, height, west.size], [-west.size / 2 - skin, 0, -v])),
    ...range(Math.floor((canopy.to - canopy.from) / canopy.ribs) + 1).map((index) => box("annexSteel", [0.12, 0.2, canopy.out], [canopy.from + index * canopy.ribs, canopy.y - 0.2, canopy.out / 2])),
  ];
}

function stairParts() {
  const { x, z: [z0, z1], top, width, steps, rail, landing } = ANNEX_STAIR;
  const at = (share) => [z0 + (z1 - z0) * share, top * share];
  const sides = [x - width / 2, x + width / 2];
  const slope = (side, lift, size) => beam("lanePole", [side, lift, z0], [side, top + lift, z1], size);
  const treads = range(steps).map((index) => at((index + 0.5) / steps)).map(([z, y]) => box("annexSteel", [width, 0.04, (z1 - z0) / steps + 0.03], [x, y, z]));
  const balusters = range(12).flatMap((index) => { const [z, y] = at(index / 11); return [box("lanePole", [0.05, rail, 0.05], [sides[0], y, z])]; });
  const flat = box("annexSteel", [width, 0.12, landing], [x, top - 0.12, z1 + landing / 2]);
  const braces = [0.6, 0.78].map((share) => { const [z, y] = at(share); return beam("shedGreen", [x, 0, z + 0.6], [x, y, z], [0.12, 0.12]); });
  return [...sides.flatMap((side) => [slope(side, 0, [0.06, 0.26])]), ...[0.5, 1].map((share) => slope(sides[0], rail * share, [0.05, 0.05])), ...treads, ...balusters, flat, ...braces, beam("lanePole", [sides[0], top + rail, z1], [sides[0], top + rail, z1 + landing], [0.05, 0.05])];
}

function fenceParts() {
  const { line: [a, b], height, slat, gap } = ANNEX_FENCE;
  const length = b[1] - a[1];
  const count = Math.floor(length / (slat + gap));
  return [...range(count).map((index) => box("laneIron", [0.03, height, slat], [a[0], 0.05, a[1] + index * (slat + gap)])), ...[0.4, height - 0.15].map((y) => box("laneIron", [0.05, 0.06, length], [a[0] + 0.04, y, (a[1] + b[1]) / 2]))];
}

function steelStairParts() {
  const { origin: [x, z], size: [wide, deep], top, floors, post, panel } = STEEL_STAIR;
  const corners = [[0, 0], [wide, 0], [0, -deep], [wide, -deep]];
  const frames = [...floors, top].flatMap((y) => [box("annexSteel", [wide, 0.2, deep], [wide / 2, y - 0.2, -deep / 2]), ...[0.55, 1.05].map((lift) => box("shedGreen", [wide, 0.06, 0.06], [wide / 2, y + lift, 0]))]);
  const flights = floors.map((y, index) => beam("annexSteel", [index % 2 ? wide - 0.4 : 0.4, y, -7.5], [index % 2 ? 0.4 : wide - 0.4, [...floors, top][index + 1], -7.5], [1.0, 0.16]));
  const back = box("annexGrey", [wide, top, 0.1], [wide / 2, 0, -deep + 0.3]);
  return [back, ...corners.map(([u, v]) => box("shedSteel", [post, top, post], [u, 0, v])), ...frames, ...flights, box("annexPanel", [wide * 0.45, panel[1] - panel[0], 0.05], [wide * 0.24, panel[0], 0.05])].map((item) => posed(item, { at: [x, 0, z] }));
}

export function annexPieces() {
  const { origin, yaw } = ANNEX;
  const building = [...bodyParts(), ...frontParts()].map((item) => posed(item, { yaw, at: [origin[0], 0, origin[1]] }));
  return [...building, ...stairParts(), ...fenceParts(), ...steelStairParts()];
}

const spin = laneFrame(ANNEX);

export function annexSolids() {
  const { low: [length, , depth] } = ANNEX;
  const { x, z, width } = ANNEX_STAIR;
  const { origin, size } = STEEL_STAIR;
  const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  return [[spin(0, 0), spin(length, 0), spin(length, depth), spin(0, depth)], rect(ANNEX_FENCE.line[0][0] - 0.1, z[0], x + width / 2, z[1] + 1.2), rect(origin[0], origin[1] - size[1], origin[0] + size[0], origin[1])];
}
