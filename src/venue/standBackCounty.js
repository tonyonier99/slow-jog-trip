import { box, disc, metricGrid, plate } from "../city/landmarkParts.js";
import { letteringKey } from "./venueMaterials.js";
import { STAND_BACK } from "./edgeConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 36、41、54 條。
const SIDES = Object.freeze([-1, 1]);
const FACE_GAP = 0.01;
const spread = (count, from, to) => Array.from({ length: count }, (_, index) => from + ((to - from) * index) / (count - 1));
const podiumTop = () => STAND_BACK.steps.count * STAND_BACK.steps.rise;

function stepPieces(centre, front) {
  const { count, rise, tread, podium } = STAND_BACK.steps;
  return [
    box("concrete", [centre, podiumTop(), podium], [0, 0, front + podium / 2]),
    ...Array.from({ length: count - 1 }, (_, index) => box("concrete", [centre, (count - 1 - index) * rise, tread], [0, 0, front + podium + tread * (index + 0.5)])),
  ];
}

function shutterPieces(front) {
  const { width, height, proud, housing } = STAND_BACK.shutter;
  const floor = podiumTop();
  return [
    box("shutter", [width, height, proud], [0, floor, front + proud / 2]),
    box("steel", [width + housing[0] / 2, housing[1], housing[0]], [0, floor + height, front + housing[0] / 2]),
    ...SIDES.map((side) => box("steel", [proud * 2, height, proud * 2], [side * (width / 2 + proud), floor, front + proud])),
  ];
}

function portholePieces(front) {
  const { xs, radius, glass, lift, ring, sides } = STAND_BACK.portholes;
  const y = podiumTop() + lift;
  return xs.flatMap((x) => [disc("archDark", radius, ring, [x, y, front + ring / 2], sides), disc("window", glass, ring * 1.4, [x, y, front + ring / 2], sides)]);
}

function signPieces(front) {
  const { x, size } = STAND_BACK.sign;
  return [box("frameRed", size, [x, podiumTop(), front + STAND_BACK.steps.podium / 2])];
}

function letteringPlate(centre) {
  const { face, band, lettering } = STAND_BACK;
  const { text, ground, ink, share, height, gap } = lettering;
  const [wide, tall] = [centre * share, band.height * height];
  const aspect = Math.round((wide / tall) * 100) / 100;
  return plate(letteringKey({ text, ground, ink, aspect }), [wide, tall], [0, band.lift + band.height / 2, face + band.proud + gap]);
}

function bandPieces(centre) {
  const { face, band } = STAND_BACK;
  const [depth, tall] = band.groove;
  return [
    box("wallWhite", [centre + band.proud * 2, band.height, band.proud], [0, band.lift, face + band.proud / 2]),
    ...band.grooves.map((share) => box("steel", [centre + band.proud * 2, tall, depth], [0, band.lift + band.height * share, face + band.proud])),
    letteringPlate(centre),
  ];
}

function muralPieces(centre) {
  const { face, mural } = STAND_BACK;
  const { low, high, inset, frame, proud } = mural;
  const half = centre / 2 - inset;
  const z = face + proud;
  return [
    box("concrete", [centre - inset, high - low + frame * 2, proud], [0, low - frame, face + proud / 2]),
    metricGrid("mosaic", [[[-half + frame, low, z + FACE_GAP], [half - frame, low, z + FACE_GAP]], [[-half + frame, high, z + FACE_GAP], [half - frame, high, z + FACE_GAP]]], [0, 0, 1]),
  ];
}

function columnXs(total, centre) {
  const { width, every } = STAND_BACK.columns;
  const first = centre / 2 + width / 2;
  const count = Math.floor((total / 2 - first) / every) + 1;
  return Array.from({ length: count }, (_, index) => first + index * every).flatMap((x) => [-x, x]);
}

function columnPieces(total, centre) {
  const { face, columns, eave } = STAND_BACK;
  return columnXs(total, centre).map((x) => {
    const top = Math.abs(x) <= eave.span / 2 ? eave.lift : columns.low;
    return box("column", [columns.width, top, columns.proud + columns.back], [x, 0, face + (columns.proud - columns.back) / 2]);
  });
}

function eavePieces() {
  const { span, from, depth, lift, thick, fascia, rafterEvery, rafter, material } = STAND_BACK.eave;
  const count = Math.round(span / rafterEvery) + 1;
  return [
    box(material, [span, thick, depth], [0, lift, from + depth / 2]),
    box(material, [span, fascia, rafter[0]], [0, lift + thick - fascia, from + depth - rafter[0] / 2]),
    ...spread(count, -span / 2 + rafter[0], span / 2 - rafter[0]).map((x) => box(material, [rafter[0], rafter[1], depth], [x, lift - rafter[1], from + depth / 2])),
  ];
}

function planterPieces() {
  const { wingFace, planters, planter } = STAND_BACK;
  return planters.flatMap(({ from, to }) => [
    box("concrete", [to - from, planter.height, planter.depth], [(from + to) / 2, 0, wingFace + planter.depth / 2]),
    box("archDark", [to - from - planter.rim * 2, FACE_GAP * 2, planter.depth - planter.rim * 2], [(from + to) / 2, planter.height - FACE_GAP, wingFace + planter.depth / 2]),
  ]);
}

export function standBackPieces({ centre, length }) {
  const { face, skin } = STAND_BACK;
  const front = face + skin.proud;
  return [
    box("wallWhite", [centre, skin.height, skin.proud], [0, 0, face + skin.proud / 2]),
    box("wallWhite", [centre, STAND_BACK.eave.lift - STAND_BACK.mural.high, skin.proud], [0, STAND_BACK.mural.high, face + skin.proud / 2]),
    ...stepPieces(centre, front),
    ...shutterPieces(front),
    ...portholePieces(front),
    ...signPieces(front),
    ...bandPieces(centre),
    ...muralPieces(centre),
    ...columnPieces(length, centre),
    ...eavePieces(),
    ...planterPieces(),
  ];
}
