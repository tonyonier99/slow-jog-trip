import { LANDMARK_SHAPES as SHAPES } from "./landmarkConfig.js";
import { pagodaPodium } from "./landmarkLayout.js";
import { box, posed, post } from "./landmarkParts.js";
import { steps, tiledRoof } from "./landmarkRoof.js";
import { balcony, brackets, columns, frieze, friezeDepth, latticeFace, railing, stairs } from "./landmarkTimber.js";

const P = SHAPES.pagoda;
const T = SHAPES.timber;
const QUARTERS = Object.freeze([0, 1, 2, 3].map((turn) => (turn * Math.PI) / 2));

function face(half, floor, top) {
  const third = half / 3;
  const high = top - friezeDepth();
  const front = half + T.lattice.inset;
  const pane = (from, to) => latticeFace("green", [from + T.column, to - T.column], [floor + T.lattice.sill, high], front, 1, T.lattice.shallow);
  return [
    ...latticeFace("lacquer", [-third + T.column, third - T.column], [floor, floor + (high - floor) * P.door], front, 1, T.lattice.shallow),
    ...pane(-half, -third),
    ...pane(third, half),
  ];
}

function storey(index, floor, side) {
  const half = (side * (1 - P.taper * index)) / 2;
  const height = P.columnHeight[Math.min(index, 1)];
  const top = floor + height;
  const wallTop = top + P.bracket;
  const reach = half + P.overhang[0] - P.overhang[1] * index;
  const last = index === P.storeys - 1;
  const roof = { kind: "hip", half: [reach, reach], base: wallTop - T.eave.drop, rise: last ? P.roof.topRise : P.roof.rise, curve: P.roof.curve, lift: P.roof.lift, body: [half, half], soffit: wallTop };
  const pieces = [
    box("plaster", [half * 2 - T.column, height, half * 2 - T.column], [0, floor, 0]),
    ...columns([-half, -half / 3, half / 3, half], [-half, half], floor, height),
    ...columns([-half, half], [-half / 3, half / 3], floor, height),
    ...frieze([half, half], top),
    ...brackets([half, half], top, P.bracket),
    ...QUARTERS.flatMap((yaw) => face(half, floor, top).map((item) => posed(item, { yaw }))),
    ...(index > 0 ? balcony([half, half], floor, P.balcony) : []),
    ...tiledRoof(roof),
  ];
  return { pieces, floor: roof.base + P.roof.gap, peak: roof.base + roof.rise };
}

function spire(y) {
  const { height, pole, base, bowl, rings, ringFrom, ringStep, ringRadius, ringThick, flame, jewel } = P.spire;
  const crown = y + ringFrom + rings * ringStep;
  return [
    box("gold", [base[0], base[1], base[0]], [0, y - base[1] / 2, 0]),
    post("gold", bowl[0], bowl[1], [0, y + base[1] / 2, 0], 16, bowl[0] * 0.4),
    post("gold", pole, height, [0, y, 0], 8),
    ...steps(rings - 1).map((t, index) => post("gold", ringRadius[0] + (ringRadius[1] - ringRadius[0]) * t, ringThick, [0, y + ringFrom + index * ringStep, 0], 20)),
    box("gold", [flame[2], flame[1], flame[0]], [0, crown, 0]),
    box("gold", [flame[0], flame[1], flame[2]], [0, crown, 0]),
    post("gold", jewel, jewel * 2, [0, y + height, 0], 12, jewel * 0.2),
  ];
}

export function pagoda(fit) {
  const podium = pagodaPodium(fit);
  const side = Math.min(fit.width, fit.depth) * P.sideShare;
  const tower = Array.from({ length: P.storeys }, (_, index) => index).reduce(
    (built, index) => {
      const made = storey(index, built.floor, side);
      return { pieces: [...built.pieces, ...made.pieces], floor: made.floor, peak: made.peak };
    },
    { pieces: [], floor: P.podium.height, peak: 0 },
  );
  return [
    box("stone", [podium[0] * 2, P.podium.height, podium[1] * 2], [0, 0, 0]),
    ...stairs("stone", P.podium.stairs, P.podium.height, podium[1]),
    ...railing(podium.map((value) => value - T.railing.post), P.podium.height, P.podium.stairs.width),
    ...tower.pieces,
    ...spire(tower.peak),
  ];
}
