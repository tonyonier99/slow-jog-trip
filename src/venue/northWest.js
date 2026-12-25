import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { faceOn, gapsOf, platePiece } from "./laneHomes.js";
import { LOW, block, cornersOf, framedWindow, steps } from "./northKit.js";
import { FLATS_SIDE, NORTH_KERB, NORTH_SHOP, PANEL_YARD, PERGOLA } from "./northWestConfig.js";

const LOOK = Object.freeze({ frame: 0.08, proud: 0.05, ledge: Object.freeze([0.1, 0.22]), glass: "northDark", rim: "northConcrete", trim: "northConcrete" });

function shopWalls() {
  const { x, z, top, tone, ground, inner, rows, holes, side, sideRows } = NORTH_SHOP;
  const [front, north, back, south] = [faceOn([x[1], z[1]], [x[0], z[1]]), faceOn([x[1], z[0]], [x[1], z[1]]), faceOn([x[0], z[0]], [x[1], z[0]]), faceOn([x[0], z[1]], [x[0], z[0]])];
  const deep = z[1] - inner;
  return [
    front.pane(tone, [0, front.length], [ground, top]), back.pane(tone, [0, back.length], [0, top]),
    north.pane(tone, [0, north.length], [ground, top]), north.pane(tone, [0, north.length - deep], [0, ground]), south.pane(tone, [0, south.length], [ground, top]), south.pane(tone, [deep, south.length], [0, ground]),
    ...rows.flatMap((y) => holes.flatMap(([a, b]) => framedWindow(front, [x[1] - b, x[1] - a], y, LOOK))),
    ...sideRows.flatMap((y) => side.flatMap((hole) => framedWindow(north, [north.length - hole[1], north.length - hole[0]], y, LOOK))),
    platePiece("concrete", cornersOf(x, z), top - 0.5, 1), platePiece("northConcrete", cornersOf(x, [inner, z[1]]), ground, -1),
    ...[[x[1], z[1], x[0], z[1]], [x[1], z[0], x[1], z[1]]].map(([ax, az, bx, bz]) => beam("northConcrete", [ax, top, az], [bx, top, bz], [0.34, 0.16])),
  ];
}

function shopFront() {
  const { x, z, ground, inner, front, board, signs, piers, hood } = NORTH_SHOP;
  const room = faceOn([x[1], inner], [x[0], inner]);
  return [
    room.pane("northDark", [0, room.length], [0, ground]), faceOn([front.x[1], front.z], [front.x[0], front.z]).pane("northDark", [0, front.x[1] - front.x[0]], [0, ground]), faceOn([front.x[1], inner], [front.x[1], front.z]).pane("northDark", [0, front.z - inner], [0, ground]), ...piers.map((at) => block("northWhite", [at - 0.3, at + 0.3], [0, ground], [z[1] - 0.7, z[1]])),
    block("northBoard", board.x, board.y, [z[1] + 0.05, z[1] + board.out]), ...signs.map((sign) => block("northBlue", [sign.x - 0.12, sign.x + 0.12], sign.y, [z[1], z[1] + sign.out])),
    block("northConcrete", x, hood.y, [z[1], z[1] + hood.out]), block("northRust", [front.x[1] + 0.8, front.x[1] + 2.6], [0, 1.9], [inner + 0.6, inner + 1.2]), block("northWhite", [front.x[1] + 4, front.x[1] + 5.2], [0, 1.4], [inner + 0.8, inner + 1.5]),
  ];
}

function flatsSide() {
  const { x, z, floors, bays, rib, out, slab } = FLATS_SIDE;
  if (LOW) return [];
  const face = faceOn([x[1], z], [x[0], z]);
  const ribs = steps(x, (x[1] - x[0]) / bays).map((at) => block("northConcrete", [Math.max(x[0], at - rib / 2), Math.min(x[1], at + rib / 2)], [4.4, 14.8], [z, z + out]));
  return [...ribs, ...floors.flatMap((y) => [face.pane("northDark", [0, face.length], y, 0.03), block("northConcrete", x, [y[0] - slab, y[0]], [z, z + out]), block("northConcrete", x, [y[1], y[1] + slab / 2], [z, z + out]), ...steps(x, 1.5).map((at) => block("northBand", [at - 0.03, at + 0.03], y, [z + 0.04, z + 0.08]))])];
}

function kerbPieces() {
  const { cabinets, pylon, stones } = NORTH_KERB;
  const path = LOW ? [] : steps(stones.z, stones.every).map((at, index) => block("northDark", [stones.x + (index % 2) * 0.08, stones.x + 0.62 + (index % 2) * 0.08], [0, stones.high], [at, at + stones.long]));
  const lids = cabinets.map(({ x, z, y }) => block("northConcrete", [x[0] - 0.05, x[1] + 0.05], [y[1], y[1] + 0.06], [z[0] - 0.05, z[1] + 0.05]));
  return [...cabinets.map(({ x, z, y }) => block("northPanel", x, y, z)), ...lids, ...path, block("northPanel", [pylon.x[0] + 0.1, pylon.x[1] - 0.1], [0, pylon.y[0]], [pylon.z[0] + 0.7, pylon.z[1] - 0.7]), block("northTeal", pylon.x, pylon.y, pylon.z), block("northRust", [pylon.x[0] - 0.01, pylon.x[1] + 0.01], pylon.foot, [pylon.z[0] - 0.01, pylon.z[1] + 0.01])];
}

function yardPieces() {
  const { from, to, wall, post, every, green, rib, roof, frame, thick } = PANEL_YARD;
  const face = faceOn(to, from);
  const at = (s) => { const share = s / face.length; return [to[0] + (from[0] - to[0]) * share, to[1] + (from[1] - to[1]) * share]; };
  const posts = steps([0, face.length], every).map((s) => { const [x, z] = at(s); return box("northConcrete", [post, wall + 0.1, post], [x, 0, z]); });
  const joints = LOW ? [] : [0.62, 1.24, 1.86].map((y) => face.pane("northDark", [0, face.length], [y, y + 0.02], thick / 2 + 0.01));
  const ribs = LOW ? [] : gapsOf([0, face.length], []).flatMap((run) => steps(run, rib)).map((s) => face.pane("northDark", [s, s + 0.06], green, thick / 2 + 0.01));
  const eave = [face.pane("northPanel", [0, face.length], [0, wall], thick / 2), face.pane("northGreen", [0, face.length], green, thick / 2), ...joints, ...ribs];
  const [a, b] = [at(0), at(face.length)];
  const lift = (p, y, back) => [p[0], y, p[1] - back];
  const sheet = metricGrid("northRoof", [[lift(a, roof.low, -roof.over), lift(b, roof.low, -roof.over)], [lift(a, roof.high, roof.deep), lift(b, roof.high, roof.deep)]], [0, 1, 0]);
  const poles = steps([0, face.length], frame.every).map(at).map(([x, z]) => box("northRoof", [frame.bar, frame.y - roof.low, frame.bar], [x, roof.low, z - 3]));
  const struts = LOW ? [] : steps([0, face.length - frame.every], frame.every).map((s) => beam("northRoof", lift(at(s), roof.low + 0.4, 3), lift(at(s + frame.every), frame.y, 3), [frame.bar, frame.bar]));
  return [...posts, ...eave, sheet, ...poles, ...struts, beam("northRoof", lift(a, frame.y, 3), lift(b, frame.y, 3), [frame.bar, frame.bar])];
}

function pergolaPieces() {
  if (LOW) return [];
  const { x, z, post, high, slats, arch } = PERGOLA;
  const legs = [x[0], x[1]].flatMap((ax) => [z[0], z[1]].map((az) => box("northRust", [post, high, post], [ax, 0, az])));
  const beams = [z[0], z[1]].map((az) => beam("northRust", [x[0] - 0.5, high, az], [x[1] + 0.5, high, az], [0.2, 0.28]));
  const boards = steps(x, (x[1] - x[0]) / slats).map((ax) => beam("northRust", [ax, high + 0.2, z[0] - 0.6], [ax, high + 0.2, z[1] + 0.6], [0.09, 0.2]));
  const bows = [[x[0] - 0.3, (x[0] + x[1]) / 2 - 0.1], [(x[0] + x[1]) / 2 + 0.1, x[1] + 0.3]].map((run) => {
    const xs = steps(run, (run[1] - run[0]) / arch.steps);
    const level = (ax) => high + 0.35 + arch.rise * Math.sin((Math.PI * (ax - run[0])) / (run[1] - run[0]));
    return metricGrid("northRust", [z[0] - 0.5, z[1] + 0.5].map((az) => xs.map((ax) => [ax, level(ax), az])), [0, 1, 0]);
  });
  return [...legs, ...beams, ...boards, ...bows];
}

export const northWestPieces = () => [...shopWalls(), ...shopFront(), ...flatsSide(), ...kerbPieces(), ...yardPieces(), ...pergolaPieces()];
