import { beam, box } from "../city/landmarkParts.js";
import { FCU_STAND, bays } from "./fcuStandConfig.js";
import { SIDES, flank, flat, front, lookOf, slab, slopingRail, straightRail } from "./fcuStandParts.js";
import { spread } from "./standDetailParts.js";

// 見 docs/技術規範.md 第 9 節第 198 條「看台正面」。
const { base, deck, half, depth, rail, balcony, frontStairs, endStairs, hall } = FCU_STAND;
const WHOLE = Object.freeze([-half, half]);

function holes([left, right]) {
  const { low, high, thick, hole: [width, height], pitch: [across, up], proud } = base.breeze;
  const rows = Math.floor((high - low) / up);
  const z = base.back - thick - proud;
  return Array.from({ length: rows }, (_, row) => {
    const shift = row % 2 ? across / 2 : 0;
    const count = Math.floor((right - left - across / 2) / across);
    const bottom = low + (row + 0.5) * up - height / 2;
    return Array.from({ length: count }, (_, index) => left + across / 4 + shift + index * across).map((x) => front("hole", [x, Math.min(right, x + width)], [bottom, bottom + height], z));
  }).flat();
}

const brickWall = (bay, top) => front("brick", bay, [0, top], base.back);

function breeze(bay) {
  const { low, high, thick } = base.breeze;
  return [brickWall(bay, base.brick), slab("wall", bay, [base.brick, base.brick + base.sill], [base.back - 0.14, base.back]), slab("wall", bay, [low, high], [base.back - thick, base.back]), ...holes(bay)];
}

function brickBay(bay) {
  const { size: [width, height], lift, bars } = base.window;
  const x = (bay[0] + bay[1]) / 2;
  const at = [x - width / 2, x + width / 2];
  return [brickWall(bay, base.beam.low), front("dark", at, [lift, lift + height], base.back - 0.02), ...spread(bars + 2, ...at).map((bar) => box(lookOf("wall"), [0.06, height, 0.05], [bar, lift, base.back - 0.04]))];
}

const shutter = (bay) => [slab("shutter", bay, [0, base.beam.low], [base.back - 0.05, base.back])];

function doorBay([left, right]) {
  const { from, width } = base.doorway;
  const [near, far] = [left + from, left + from + width];
  return [brickWall([left, near], base.beam.low), front("dark", [near, far], [0, base.beam.low], base.deep), slab("wall", [far, far + base.pillar[0]], [0, base.beam.low], [0, base.pillar[1]]), ...breeze([far + base.pillar[0], right])];
}

function hallBay([left, right]) {
  const { floor, steps, tread, high, frames, cheek } = hall;
  const rise = floor / steps;
  return [
    ...Array.from({ length: steps }, (_, index) => slab("rise", [left, right], [index * rise, (index + 1) * rise], [-tread * (steps - index), base.deep])),
    ...SIDES.map((side) => slab("wall", side < 0 ? [left - cheek, left] : [right, right + cheek], [0, floor * 0.7], [-tread * steps, 0])),
    front("glassDoor", [left, right], [floor, high], base.deep),
    ...spread(frames, left + 0.05, right - 0.05).map((x) => box(lookOf("rail"), [0.09, high - floor, 0.08], [x, floor, base.deep - 0.05])),
    slab("rail", [left, right], [high - 0.5, high - 0.42], [base.deep - 0.09, base.deep - 0.01]),
  ];
}

const FILLS = Object.freeze({ breeze, shutter, brick: brickBay, door: doorBay, hall: hallBay });

function wallLine() {
  const { low, high, out, depth: deep } = base.beam;
  const [width, thick] = base.pillar;
  const [capWide, capHigh, capOut] = base.cap;
  return [
    ...bays().flatMap(({ left, right, fill }) => FILLS[fill]([left + width / 2, right - width / 2])),
    ...base.pillars.flatMap((x) => [box(lookOf("wall"), [width, low, thick], [x, 0, thick / 2]), box(lookOf("wall"), [capWide, capHigh, capOut], [x, low, -capOut / 2 - out * 0.2])]),
    slab("wall", WHOLE, [low, high], [-out, deep]),
    flat("dark", WHOLE, 0.02, [base.back, base.deep]),
    front("dark", [WHOLE[0], base.pillars[7]], [0, low], base.deep + 0.02),
    front("dark", [base.pillars[8], WHOLE[1]], [0, low], base.deep + 0.02),
  ];
}

function endWalls() {
  return SIDES.flatMap((side) => {
    const x = side * half;
    return [flank("brick", x, [0, depth], [0, base.beam.low], side), flank("wall", x, [-base.beam.out, depth], [base.beam.low, deck], side), box(lookOf("wall"), [0.3, base.beam.low, 0.36], [x - side * 0.1, 0, depth - 0.18])];
  });
}

function frontRails() {
  const [from, to] = balcony.x;
  const z = -balcony.out + rail.bar;
  return [
    ...straightRail([-half, from], deck, rail.z, rail.height),
    ...straightRail([to, half], deck, rail.z, rail.height),
    slab("wall", [from, to], [deck - balcony.slab, deck], [-balcony.out, 0]),
    ...straightRail([from, to], deck, z, balcony.rail),
  ];
}

function flightOf(top, foot, across, spec) {
  const { steps, tread, stringer: [thick, tall], posts, rail: high } = spec;
  const at = (share) => top.map((value, axis) => value + (foot[axis] - value) * share);
  const alongX = Math.abs(foot[0] - top[0]) > Math.abs(foot[2] - top[2]);
  const size = Math.abs(across[1] - across[0]);
  const run = Math.max(Math.abs(foot[0] - top[0]), Math.abs(foot[2] - top[2])) / steps;
  const offset = (point, value) => (alongX ? [point[0], point[1], value] : [value, point[1], point[2]]);
  const middle = (across[0] + across[1]) / 2;
  return [
    ...Array.from({ length: steps }, (_, index) => {
      const [x, y, z] = offset(at((index + 0.5) / steps), middle);
      return box(lookOf("rise"), alongX ? [run, tread, size] : [size, tread, run], [x, y - tread, z]);
    }),
    ...across.flatMap((value) => [beam(lookOf("rail"), offset([top[0], top[1] - tall / 2, top[2]], value), offset([foot[0], foot[1] + tall * 0.2, foot[2]], value), [thick, tall]), ...slopingRail(offset(top, value), offset(foot, value), high, posts)]),
  ];
}

const frontFlights = () => frontStairs.x.flatMap(([top, foot]) => flightOf([top, deck, 0], [foot, 0, 0], frontStairs.z, frontStairs));

function endFlights() {
  const [from, to] = endStairs.x;
  const width = (to - from) / endStairs.flights;
  return Array.from({ length: endStairs.flights }, (_, index) => flightOf([0, deck, endStairs.z[0]], [0, 0, endStairs.z[1]], [from + width * index, from + width * (index + 1) - 0.12], endStairs)).flat();
}

export const standFront = () => [...wallLine(), ...endWalls(), ...frontRails(), ...frontFlights(), ...endFlights()];
