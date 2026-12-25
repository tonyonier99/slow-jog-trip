import { BUSINESS_HALL } from "./businessHallConfig.js";
import { businessNorthModels } from "./businessHallNorth.js";
import { cooler, cutWall, fixed, pair, panel, panes, part } from "./businessHallParts.js";

const H = BUSINESS_HALL;
const C = H.colors;
const F = H.floors;
const T = H.tints;
const S = H.south;
const mid = ([a, b]) => (a + b) / 2;

const punchedIn = ([x0, x1]) => {
  const { width, gap, first } = S.punched;
  const count = x1 - x0 > first + width * 2 ? 2 : 1;
  const start = mid([x0, x1]) - (count * width + (count - 1) * gap) / 2;
  return Array.from({ length: count }, (_, index) => pair(start + index * (width + gap), start + index * (width + gap) + width));
};
const PUNCHED = S.bays.flatMap(punchedIn);

function southWall() {
  const { ground, deep, punched, slits } = S;
  const slitRow = (y) => ({ y: [y + slits.sill, y + slits.head], holes: [slits.span] });
  const rows = [
    { y: ground.y, holes: S.bays },
    ...deep.levels.map((y, index) => ({ y: [index === 0 ? S.rust.y[0] : y + deep.sill, y + deep.head], holes: S.bays })),
    ...punched.levels.map((y) => ({ y: [y + punched.sill, y + punched.head], holes: PUNCHED })),
  ];
  const west = pair(S.span[0], S.bays[0][0]);
  return [
    cutWall("south", pair(west[1], S.span[1]), pair(0, F.parapetTop), H.depth.south, rows),
    cutWall("south", west, pair(0, F.parapetTop), H.depth.south, slits.levels.map(slitRow)),
    ...slits.levels.map((y) => panes("south", slits.span, pair(y + slits.sill, y + slits.head), S.pane.t, 1, [{ upTo: 1, tints: T.transom }], C.frame)),
  ];
}

function louvers(bay, y) {
  const { low, thick, out, fins, fin } = S.louver;
  const width = (bay[1] - bay[0]) / fins;
  const post = (index) => panel("south", pair(bay[0] + index * width - fin / 2, bay[0] + index * width + fin / 2), pair(y + low + thick, y + S.deep.head), out, C.ledge, { fullOnly: true });
  return [panel("south", bay, pair(y + low, y + low + thick), out, C.ledge), ...Array.from({ length: fins - 1 }, (_, index) => post(index + 1))];
}

function deepBay(bay, index) {
  const { deep, pane, rust, ground } = S;
  const cols = Math.round((bay[1] - bay[0]) / pane.every);
  const strip = (y) => panes("south", bay, pair(y + deep.sill, y + deep.head), pane.t, cols, [{ upTo: 0.66, tints: T.south }, { upTo: 1, tints: T.transom }], C.frame);
  const colour = index < S.rustBays ? C.rust : C.wall;
  return [
    ...deep.levels.flatMap((y) => [strip(y), ...louvers(bay, y)]),
    panel("south", bay, rust.y, rust.t, colour),
    panel("south", bay, ground.rust, rust.t, colour),
    panes("south", bay, pair(ground.rust[1], ground.y[1]), pane.t, cols, [{ upTo: 1, tints: T.lobby }], C.frame),
  ];
}

function southCoolers() {
  const { coolers, deep, punched, rustCoolers, rustLift, towers } = S;
  const sides = ([x0, x1]) => (x1 - x0 > S.punched.first * 4 ? [x0 + coolers.gable, x1 - coolers.gable] : [x0 + coolers.gable]);
  return [
    ...deep.levels.slice(1).flatMap((y) => S.bays.flatMap((bay) => sides(bay).map((x) => cooler("south", x, y + deep.sill + coolers.lift, { ...coolers, t: -0.25 })))),
    ...punched.levels.flatMap((y, row) => PUNCHED.filter((_, index) => (index + row) % 4 !== 3).map(([x0]) => cooler("south", x0 + coolers.gable, y + punched.sill, { ...coolers, t: -0.1 }))),
    ...rustCoolers.flatMap((shares, bay) => shares.map((share) => cooler("south", S.bays[bay][0] + share * (S.bays[bay][1] - S.bays[bay][0]), rustLift, { ...coolers, t: S.rust.t[1] }))),
    ...towers.at.map((x) => cooler("south", x, towers.y, { ...towers, t: S.rust.t[1] })),
  ];
}

function southModels() {
  const { piers, pipe, punched, pane } = S;
  const windowOf = (span, y) => panes("south", span, pair(y + punched.sill, y + punched.head), pane.t + 0.3, 3, [{ upTo: 0.62, tints: T.south }, { upTo: 1, tints: T.transom }], C.frame);
  return [
    ...southWall(),
    part("south", piers.span, { kind: "piers", y: pair(0, F.parapetTop), every: piers.every, width: piers.width, out: piers.out, color: C.wall }),
    ...S.bays.flatMap(deepBay),
    ...punched.levels.flatMap((y) => PUNCHED.map((span) => windowOf(span, y))),
    ...southCoolers(),
    ...S.pipes.map((x) => panel("south", pair(x - pipe.size / 2, x + pipe.size / 2), pair(0, F.roof), pipe.out, C.pipe, { fullOnly: true })),
  ];
}

function drumModels() {
  const { drum, joints } = H.notch;
  const near = H.faces.notch.near;
  const column = (y, radius, color, extra = {}) => fixed({ kind: "columns", near, span: pair(0, 0), at: [drum.x - near[0]], t: drum.z - near[1], radius, y, sides: drum.sides, color, ...extra });
  const count = Math.floor(drum.top / joints.every);
  const rings = Array.from({ length: count }, (_, index) => column(pair((index + 1) * joints.every, (index + 1) * joints.every + joints.thick), drum.radius + joints.proud, C.blockRing, { fullOnly: true }));
  return [column(pair(0, drum.top), drum.radius, C.blockGlass), ...rings];
}

function notchModels() {
  const N = H.notch;
  const front = N.wallZ - H.faces.notch.near[1];
  const beam = (y) => panel("notch", N.span, pair(y - N.beams.below, y + N.beams.above), pair(front - N.beams.depth, front), C.wall);
  const slot = (span, y) => panes("notch", span, pair(y + N.slot.sill, y + N.slot.head), 0.04, 1, [{ upTo: 1, tints: T.lobby }], C.frame);
  return [
    ...drumModels(),
    ...N.beams.levels.map(beam),
    panel("notch", N.span, pair(F.roof - N.beams.below, F.parapetTop), pair(front - N.beams.depth, front), C.wall),
    ...N.slots.flatMap((span) => N.slot.levels.map((y) => slot(span, y))),
  ];
}

function southEastModels() {
  const E = H.southEast;
  const band = (y) => pair(y + E.sill, y + E.head);
  return [
    cutWall("southEast", E.span, pair(0, F.parapetTop), H.depth.south, E.levels.map((y) => ({ y: band(y), holes: [E.window] }))),
    ...E.levels.map((y) => panes("southEast", E.window, band(y), -0.35, 2, [{ upTo: 1, tints: T.transom }], C.frame)),
  ];
}

function westModels() {
  const W = H.west;
  const rows = W.rows.map((kind, index) => ({ y: pair(W.first - index * W.pitch - W.head, W.first - index * W.pitch), holes: W[kind] }));
  return [
    cutWall("west", W.span, pair(0, F.parapetTop), H.depth.west, rows),
    ...rows.flatMap(({ y, holes }) => holes.map((hole) => panes("west", hole, y, W.t, 2, [{ upTo: 1, tints: T.transom }], C.frame))),
  ];
}

function eastWindow(y) {
  const { column, sill, head } = H.east;
  const { louver, tiny } = column;
  const short = [{ ...louver, span: column.span }, tiny].find(({ levels }) => levels.includes(y));
  const rows = short ? [{ upTo: 1, tints: T.transom }] : [{ upTo: column.light, tints: T.pale }, { upTo: 1, tints: T.east }];
  const span = short?.span ?? column.span;
  const band = short ? pair(y + short.low, y + short.high) : pair(y + sill, y + head);
  const fill = (part0, part1) => panel("east", part0, part1, pair(-H.depth.east, 0), C.wall);
  const filler = short ? [fill(column.span, pair(y + sill, band[0])), fill(column.span, pair(band[1], y + head))] : [];
  const sides = span === column.span ? [] : [fill(pair(column.span[0], span[0]), band), fill(pair(span[1], column.span[1]), band)];
  return [panes("east", span, band, column.t, column.cols, rows, C.frame), ...filler, ...sides];
}

function slotModels() {
  const { slot, levels, sill, head } = H.east;
  const tray = (y) => panel("east", slot.span, pair(y + slot.rustY[0], y + slot.rustY[1]), slot.rustOut, C.rust);
  const rail = (y) => panel("east", slot.span, pair(y + slot.rail[0], y + slot.rail[1]), pair(slot.railT - 0.08, slot.railT), C.recess);
  return [
    ...levels.map((y) => part("east", slot.span, { kind: "face", y: pair(y + sill, y + head), t: -H.depth.east + 0.03, color: C.recess })),
    ...levels.map((y) => (slot.rust.includes(y) ? tray(y) : rail(y))),
  ];
}

function bannerModels() {
  const { span, y, t, stops } = H.east.banner;
  const step = (y[1] - y[0]) / stops.length;
  return stops.map((color, index) => part("east", span, { kind: "face", y: pair(y[0] + index * step, y[0] + (index + 1) * step), t, color }));
}

function eastModels() {
  const { span, levels, sill, head, ground, column, slot, slits, foot } = H.east;
  const rows = [{ y: ground.y, holes: ground.holes }, ...levels.map((y) => ({ y: pair(y + sill, y + head), holes: [column.span, slot.span] }))];
  return [
    cutWall("east", span, pair(0, F.parapetTop), H.depth.east, rows),
    panel("flank", H.flank, pair(0, F.parapetTop), pair(-0.1, 0.03), C.wallNorth),
    panel("east", pair(span[0], ground.holes[0][0]), pair(0, foot), pair(-0.1, 0.03), C.foot),
    ...levels.flatMap(eastWindow),
    ...slotModels(),
    ...bannerModels(),
    ...ground.holes.map((hole) => part("east", hole, { kind: "face", y: ground.y, t: -H.depth.east + 0.03, color: C.dark })),
    ...ground.sills.map((hole) => panel("east", hole, pair(0, ground.sill), pair(-H.depth.east, 0), C.wall)),
    ...slits.levels.map((y) => part("east", slits.span, { kind: "face", y: pair(y + slits.low, y + slits.high), t: 0.03, color: C.deep })),
  ];
}

function roofModels() {
  const { roofRail: R, roofKit: K } = H;
  const rail = ({ face, span }) => part(face, span, { kind: "guard", levels: [F.parapetTop], t: -R.inset, height: R.height, bar: R.bar, post: R.bar, every: R.every, mid: 0.5, color: C.steel, fullOnly: true });
  const tank = ({ x, t }) => part("south", pair(x, x), { kind: "tank", t, y: F.roof, size: K.tank.size, legs: K.tank.legs, leg: K.tank.leg, color: K.tank.color, legColor: K.tank.legColor, fullOnly: true });
  return [
    ...R.spans.map(rail),
    panel("south", K.plantRoom.span, K.plantRoom.y, K.plantRoom.out, C.wall, { fullOnly: true }),
    ...K.tanks.map(tank),
  ];
}

export const businessHallModels = () => Object.freeze([...southModels(), ...notchModels(), ...southEastModels(), ...westModels(), ...eastModels(), ...businessNorthModels(), ...roofModels()]);
