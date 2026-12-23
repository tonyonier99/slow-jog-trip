import { beam, box, disc, metricGrid, plate } from "../city/landmarkParts.js";
import { letteringKey, paintKey } from "./venueMaterials.js";
import { STAND_BACK } from "./standBackConfig.js";
import { standBackWingPieces } from "./standBackWings.js";
import { QUALITY } from "../quality.js";

// 規則見 docs/技術規範.md 第 9 節第 36、41、54、57、197 條。
const SIDES = Object.freeze([-1, 1]);
const FACE_GAP = 0.01;
const FACE = STAND_BACK.face;
const podiumTop = () => STAND_BACK.steps.count * STAND_BACK.steps.rise;
export const columnXs = () => Array.from({ length: STAND_BACK.columns.count }, (_, index) => (index - (STAND_BACK.columns.count - 1) / 2) * STAND_BACK.bay);

function wallPieces({ length, centre }) {
  const { wall, wallTop, coping, upper } = STAND_BACK;
  const middle = (upper.from + upper.to) / 2;
  return [
    box(wall, [centre, wallTop, 0.3], [0, 0, FACE - 0.15]),
    box(coping.material, [length + coping.proud, coping.height, 0.3 + coping.proud], [0, wallTop, FACE - 0.15 + coping.proud / 2]),
    box(wall, [upper.to - upper.from, upper.high - upper.low, upper.thick], [middle, upper.low, FACE - upper.back]),
  ];
}

function columnPieces(roofUnder) {
  const { width, proud, back, material } = STAND_BACK.columns;
  return columnXs().map((x) => box(material, [width, roofUnder(FACE + proud), proud + back], [x, 0, FACE + (proud - back) / 2]));
}

function stepPieces() {
  const { count, rise, tread, podium, half, deck } = STAND_BACK.steps;
  return [
    box("concrete", [deck * 2, podiumTop(), podium], [0, 0, FACE + podium / 2]),
    ...Array.from({ length: count - 1 }, (_, index) => box("concrete", [half * 2, (count - 1 - index) * rise, tread], [0, 0, FACE + podium + tread * (index + 0.5)])),
    ...SIDES.map((side) => box("concrete", [0.3, podiumTop() * 0.8, tread * count], [side * (half + 0.15), 0, FACE + podium + (tread * count) / 2])),
  ];
}

// 平台兩側的車道斜坡，沿著看台往下降到廣場；靠路那側有一道矮緣石（D04 照片 x 150～210）。
function rampPieces() {
  const { deck, podium } = STAND_BACK.steps;
  const { reach, width, kerb } = STAND_BACK.ramp;
  const [near, far, top] = [FACE + podium - width, FACE + podium, podiumTop()];
  return SIDES.flatMap((side) => {
    const [high, low] = [side * deck, side * (deck + reach)];
    return [
      metricGrid("concrete", [[[high, top, near], [low, 0.02, near]], [[high, top, far], [low, 0.02, far]]], [0, 1, 0]),
      ...[[near, -1], [far, 1]].map(([z, face]) => metricGrid("concrete", [[[high, 0, z], [low, 0, z]], [[high, top, z], [low, 0.02, z]]], [0, 0, face])),
      beam("concrete", [high, top + kerb[1] / 2, far], [low, kerb[1] / 2, far], kerb),
    ];
  });
}

function shutterPieces() {
  const { width, height, proud, housing, material } = STAND_BACK.shutter;
  const floor = podiumTop();
  return [
    box(material, [width, height, proud], [0, floor, FACE + proud / 2]),
    box("archDark", [width + 0.1, housing[1], housing[0]], [0, floor + height, FACE + housing[0] / 2]),
  ];
}

function portholePieces() {
  const { xs, radius, ring, depth, lift, sides, bar } = STAND_BACK.portholes;
  const [y, z] = [podiumTop() + lift - radius, FACE + depth / 2];
  return xs.flatMap((x) => [
    disc(STAND_BACK.trim, radius + ring, depth, [x, y, z], sides),
    disc("archDark", radius, depth + FACE_GAP * 2, [x, y, z], sides),
    box("steel", [radius * 2, bar, bar], [x, y - bar / 2, FACE + depth + bar / 2]),
    box("steel", [bar, radius * 2, bar], [x, y - radius, FACE + depth + bar / 2]),
  ]);
}

function letteringPlates() {
  const { portico, lettering } = STAND_BACK;
  const { text, ground, ink, size, shift, lift, gap, shadow } = lettering;
  const aspect = Math.round((size[0] / size[1]) * 100) / 100;
  const [y, z] = [portico.low + lift, FACE + portico.reach];
  const letters = plate(letteringKey({ text, ground, ink, aspect }), size, [shift, y, z + gap]);
  if (QUALITY.id === "low") return [letters];
  return [plate(letteringKey({ text, ground, ink: shadow.ink, aspect, matte: true }), size, [shift + shadow.drop[0], y + shadow.drop[1], z + shadow.gap]), letters];
}

function porticoPieces() {
  const { portico, trim, sign, steps } = STAND_BACK;
  const { half, low, height, reach, soffit } = portico;
  return [
    box(trim, [half * 2, height, reach], [0, low, FACE + reach / 2]),
    box("archDark", [half * 2 - 0.3, soffit, reach - 0.2], [0, low - soffit, FACE + reach / 2 - 0.05]),
    box("frameRed", sign.size, [sign.x, podiumTop(), FACE + steps.podium / 2]),
    ...letteringPlates(),
  ];
}

function muralPieces() {
  const { mural, trim } = STAND_BACK;
  const { low, high, half, frame, proud } = mural;
  const z = FACE + proud;
  return [
    box(trim, [(half + frame) * 2, high - low + frame, proud + 0.4], [0, low, FACE + (proud - 0.4) / 2]),
    metricGrid("mosaic", [[[-half, low, z + FACE_GAP], [half, low, z + FACE_GAP]], [[-half, high, z + FACE_GAP], [half, high, z + FACE_GAP]]], [0, 0, 1]),
  ];
}

export function barredWindow(x, lift, [width, height], { bars, bar, frame, proud }) {
  const xs = Array.from({ length: bars }, (_, index) => x - width / 2 + (width * (index + 1)) / (bars + 1));
  return [
    box("window", [width, height, proud], [x, lift, FACE + proud / 2]),
    ...SIDES.map((side) => box("archDark", [frame, height, proud * 2], [x + side * (width / 2 + frame / 2), lift, FACE + proud])),
    ...[lift - frame, lift + height].map((y) => box("archDark", [width + frame * 2, frame, proud * 2.4], [x, y, FACE + proud * 1.2])),
    ...xs.map((bx) => box("archDark", [bar, height, bar], [bx, lift, FACE + proud + bar / 2])),
  ];
}

function planterPieces() {
  const { wingFace, planters, planter } = STAND_BACK;
  const { depth, height, rim } = planter;
  return planters.flatMap(({ from, to }) => [
    box("concrete", [to - from, height, rim], [(from + to) / 2, 0, wingFace + depth - rim / 2]),
    ...[from + rim / 2, to - rim / 2].map((x) => box("concrete", [rim, height, depth], [x, 0, wingFace + depth / 2])),
    box("archDark", [to - from - rim * 2, height * 0.8, depth - rim], [(from + to) / 2, 0, wingFace + (depth - rim) / 2]),
  ]);
}

export function standBackPieces(stand, roofUnder) {
  const { windows, pipe } = STAND_BACK;
  return [
    ...wallPieces(stand),
    ...columnPieces(roofUnder),
    ...stepPieces(),
    ...rampPieces(),
    ...shutterPieces(),
    ...portholePieces(),
    ...porticoPieces(),
    ...muralPieces(),
    ...windows.xs.flatMap((x) => barredWindow(x, windows.lift, windows.size, windows)),
    box(paintKey(pipe.color), [pipe.size, STAND_BACK.wallTop, pipe.size], [pipe.x, 0, FACE + pipe.size / 2]),
    ...planterPieces(),
    ...standBackWingPieces(barredWindow),
  ];
}
