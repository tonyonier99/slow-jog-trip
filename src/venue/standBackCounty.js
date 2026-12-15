import { box, plate } from "../city/landmarkParts.js";
import { letteringKey } from "./venueMaterials.js";
import { STAND_BACK } from "./edgeConfig.js";

const SIDES = Object.freeze([-1, 1]);
const FACE_GAP = 0.01;
const spread = (count, from, to) => Array.from({ length: count }, (_, index) => from + ((to - from) * index) / (count - 1));

function shutterPieces(front) {
  const { from, to, height, proud, housing } = STAND_BACK.shutter;
  const [width, middle] = [to - from, (from + to) / 2];
  return [
    box("shutter", [width, height, proud], [middle, 0, front + proud / 2]),
    box("steel", [width + housing[0] / 2, housing[1], housing[0]], [middle, height, front + housing[0] / 2]),
    ...SIDES.map((side) => box("steel", [proud * 2, height, proud * 2], [middle + side * (width / 2 + proud), 0, front + proud])),
  ];
}

function entryPieces(front) {
  const { from, to, steps, rise, tread, door, lintel } = STAND_BACK.entry;
  const [width, middle, top] = [to - from, (from + to) / 2, steps * rise];
  return [
    ...Array.from({ length: steps }, (_, index) => box("concrete", [width, (steps - index) * rise, tread], [middle, 0, front + tread * (index + 0.5)])),
    box("glassDoor", [door[0], door[1], FACE_GAP * 4], [middle, top, front + FACE_GAP * 2]),
    box("steel", [door[0] + lintel[0], lintel[1], lintel[2]], [middle, top + door[1], front + lintel[2] / 2]),
  ];
}

function vendingPieces(front) {
  const { x, size, glass, glassShift, glassLift, band } = STAND_BACK.vending;
  const ahead = front + size[2] + FACE_GAP;
  return [
    box("white", size, [x, 0, front + size[2] / 2]),
    box("glassDoor", [glass[0], glass[1], FACE_GAP * 2], [x - size[0] * glassShift, size[1] * glassLift, ahead]),
    box("frameRed", [size[0], size[1] * band[1], FACE_GAP * 2], [x, size[1] * band[0], ahead]),
  ];
}

function letteringPlate(centre) {
  const { face, band, lettering } = STAND_BACK;
  const { text, ground, ink, share, height, gap } = lettering;
  const [wide, tall] = [centre * share, band.height * height];
  const aspect = Math.round((wide / tall) * 100) / 100;
  return plate(letteringKey({ text, ground, ink, aspect }), [wide, tall], [0, band.lift + band.height / 2, face + band.proud + gap]);
}

function upperPieces(centre) {
  const { face, band, pilasters } = STAND_BACK;
  const bandTop = band.lift + band.height;
  return [
    box("wallWhite", [centre + band.proud * 2, band.height, band.proud], [0, band.lift, face + band.proud / 2]),
    letteringPlate(centre),
    ...spread(pilasters.count, -centre / 2 + pilasters.width / 2, centre / 2 - pilasters.width / 2).map((x) => box("column", [pilasters.width, pilasters.top - bandTop, pilasters.proud], [x, bandTop, face + pilasters.proud / 2])),
  ];
}

function eavePieces() {
  const { span, from, depth, lift, thick, fascia, rafterEvery, rafter } = STAND_BACK.eave;
  const count = Math.round(span / rafterEvery) + 1;
  return [
    box("concrete", [span, thick, depth], [0, lift, from + depth / 2]),
    box("concrete", [span, fascia, rafter[0]], [0, lift + thick - fascia, from + depth - rafter[0] / 2]),
    ...spread(count, -span / 2 + rafter[0], span / 2 - rafter[0]).map((x) => box("concrete", [rafter[0], rafter[1], depth], [x, lift - rafter[1], from + depth / 2])),
  ];
}

function planterPieces() {
  const { wingFace, planters, planter } = STAND_BACK;
  return planters.flatMap(({ from, to }) => [
    box("concrete", [to - from, planter.height, planter.depth], [(from + to) / 2, 0, wingFace + planter.depth / 2]),
    box("archDark", [to - from - planter.rim * 2, FACE_GAP * 2, planter.depth - planter.rim * 2], [(from + to) / 2, planter.height - FACE_GAP, wingFace + planter.depth / 2]),
  ]);
}

export function standBackPieces({ centre }) {
  const { face, skin } = STAND_BACK;
  const front = face + skin.proud;
  return [
    box("wallWhite", [centre, skin.height, skin.proud], [0, 0, face + skin.proud / 2]),
    ...shutterPieces(front),
    ...entryPieces(front),
    ...vendingPieces(front),
    ...upperPieces(centre),
    ...eavePieces(),
    ...planterPieces(),
  ];
}
