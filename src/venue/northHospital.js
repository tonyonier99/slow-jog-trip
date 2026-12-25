import { beam } from "../city/landmarkParts.js";
import { faceOn, platePiece, roofPieces } from "./laneHomes.js";
import { HOSPITAL_ANNEX, HOSPITAL_FRONT, HOSPITAL_PORCH, HOSPITAL_RAILS, HOSPITAL_REAR, HOSPITAL_SHAFTS, HOSPITAL_TOWER, HOSPITAL_WINDOW, HOSPITAL_WING, HOSPITAL_YARD } from "./northHospitalConfig.js";
import { LOW, archedGable, block, cornersOf, framedWindow, railPieces, rowsOfWindows, steps } from "./northKit.js";

const roofOf = (home) => roofPieces({ ...home, hut: home.hut ?? { x: [home.ring[0][0] + 1, home.ring[0][0] + 1.1], z: [home.ring[0][1] + 1, home.ring[0][1] + 1.1], high: 0.1 } });
const wallsOf = (home) => home.walls.flatMap((wall) => rowsOfWindows(wall, HOSPITAL_WINDOW));
const plain = (material, x, y, z) => cornersOf(x, z).map((from, index, ring) => faceOn(from, ring[(index + 1) % 4])).map((face) => face.pane(material, [0, face.length], y));

function wingPieces() {
  const { soffit, lid } = HOSPITAL_WING;
  return [...wallsOf(HOSPITAL_WING), ...roofOf(HOSPITAL_WING), ...wallsOf(HOSPITAL_TOWER), ...roofOf(HOSPITAL_TOWER), platePiece("northBand", cornersOf(soffit.x, soffit.z), soffit.y, -1), platePiece("concrete", cornersOf(lid.x, lid.z), lid.y, 1), ...(LOW ? [] : HOSPITAL_RAILS.runs.flatMap((run) => railPieces(run, HOSPITAL_RAILS)))];
}

function shaftPieces({ axis, at, out, spots, y }) {
  const { wide, deep, every, gap, lip } = HOSPITAL_SHAFTS;
  const depth = [Math.min(at, at + out * deep), Math.max(at, at + out * deep)];
  const reach = (spot, grow) => [spot - wide / 2 - grow, spot + wide / 2 + grow];
  const put = (spot, level, grow) => (axis === "x" ? block("northShaft", reach(spot, grow), level, [depth[0] - grow, depth[1]]) : block("northShaft", [depth[0] - grow, depth[1]], level, reach(spot, grow)));
  if (LOW) return spots.map((spot) => put(spot, y, 0));
  const levels = Array.from({ length: Math.ceil((y[1] - y[0]) / every) }, (_, index) => [y[0] + index * every, Math.min(y[1], y[0] + (index + 1) * every - gap)]);
  return spots.flatMap((spot) => levels.flatMap((level) => [put(spot, level, 0), put(spot, [level[1] - 0.22, level[1]], lip)]));
}

function annexPieces() {
  const { x, z, high, cap, windows, y, side } = HOSPITAL_ANNEX;
  const look = { ...HOSPITAL_WINDOW, glass: "northGlass", trim: "northWhite" };
  const front = faceOn([x[0], z[0]], [x[1], z[0]]);
  const flank = faceOn([x[0], z[1]], [x[0], z[0]]);
  return [
    block("northWhite", x, [0, high], z), block("northBand", [x[0] - cap[0], x[1] + cap[0]], [high, high + cap[1]], [z[0] - cap[0], z[1]]),
    ...windows.flatMap(([a, b]) => framedWindow(front, [a - x[0], b - x[0]], y, look)), ...side.flatMap(([a, b]) => framedWindow(flank, [z[1] - b, z[1] - a], y, look)),
  ];
}

function porchPieces() {
  const { x, z, beam: level, posts, post, foot, board } = HOSPITAL_PORCH;
  const legs = posts.flatMap((at) => [block("northRust", [at - post / 2, at + post / 2], [foot, level[0]], [z[0], z[0] + post]), block("northBand", [at - post / 2 - 0.06, at + post / 2 + 0.06], [0, foot], [z[0] - 0.06, z[0] + post + 0.06])]);
  const back = faceOn([x[0], z[1] - 0.05], [x[1], z[1] - 0.05]);
  return [...legs, block("northBeige", x, level, z), block("northBand", board.x, board.y, [z[0] - 0.06, z[0]]), back.pane("northDark", [0, back.length], [0, level[0]]), block("northBand", [x[0] - 0.2, x[1] + 0.2], [level[1], level[1] + 0.25], [z[0] - 0.25, z[1]])];
}

function frontPieces() {
  const { x, z, top, gable, ribbons, mullion, canopy } = HOSPITAL_FRONT;
  const { door } = canopy;
  const glass = ribbons.flatMap((ribbon) => [block("northGlass", ribbon.x, ribbon.y, [z[0] - 0.05, z[0]]), ...(LOW ? [] : steps(ribbon.x, mullion).map((at) => block("northShaft", [at - 0.06, at + 0.06], ribbon.y, [z[0] - 0.12, z[0]])))]);
  const posts = canopy.posts.map((at) => block("northShaft", [at - 0.35, at + 0.35], [0, canopy.y[0]], [canopy.z[0] + 0.2, canopy.z[0] + 0.9]));
  return [
    ...wallsOf(HOSPITAL_FRONT), platePiece("concrete", cornersOf(x, z), top, 1), archedGable("northSalmon", gable.x, top, gable.rise, z[0] - 0.02, gable.steps), block("northBand", [x[0], x[1]], [top - 0.3, top], [z[0] - 0.15, z[0]]),
    ...glass, block("northShaft", canopy.x, canopy.y, canopy.z), ...posts, block("northDark", door.x, [0, door.high], [z[0] - 0.08, z[0]]),
  ];
}

function rearPieces() {
  const { x, z, top, rows, every } = HOSPITAL_REAR;
  const face = faceOn([x[0], z[0]], [x[1], z[0]]);
  const spots = steps([1.6, face.length - 1.6], every);
  return [...plain("northPanel", x, [0, top], z), platePiece("concrete", cornersOf(x, z), top, 1), ...rows.flatMap((y) => (LOW ? [face.pane("northDark", [1, face.length - 1], y, 0.05)] : spots.map((at) => face.pane("northDark", [at - 1, at + 1], y, 0.05))))];
}

function yardPieces() {
  if (LOW) return [];
  const { shelter, sign, kerb, fence } = HOSPITAL_YARD;
  const { x, z, high, roof, post, back } = shelter;
  const legs = [x[0], x[1] - post].flatMap((at) => [z[0], z[1] - post].map((to) => block("northDark", [at, at + post], [0, high], [to, to + post])));
  const ring = cornersOf(kerb.x, kerb.z);
  const curb = ring.map(([ax, az], index) => { const [bx, bz] = ring[(index + 1) % 4]; return beam("northBand", [ax, kerb.high / 2, az], [bx, kerb.high / 2, bz], [kerb.size, kerb.high]); });
  return [...legs, block("northPanel", [x[0] - 0.3, x[1] + 0.3], [high, high + roof], [z[0] - 0.5, z[1] + 0.2]), block("northGlass", x, back, [z[1] - 0.06, z[1]]), block("northConcrete", [x[0] + 0.6, x[1] - 0.6], [0.38, 0.46], [z[1] - 0.6, z[1] - 0.2]), block("northTeal", sign.x, sign.y, sign.z), ...curb, ...railPieces({ from: [fence.x[0], fence.z], to: [fence.x[1], fence.z], y: 0 }, { high: fence.y[1], every: 0.6, bar: 0.05 })];
}

export const northHospitalPieces = () => [...wingPieces(), ...HOSPITAL_SHAFTS.runs.flatMap(shaftPieces), ...annexPieces(), ...porchPieces(), ...frontPieces(), ...rearPieces(), ...yardPieces()];
