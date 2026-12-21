import { beam, box, disc, metricGrid, plate, posed } from "../city/landmarkParts.js";
import { letteringKey } from "./venueMaterials.js";
import { STAND_BACK } from "./edgeConfig.js";
import { QUALITY } from "../quality.js";

// 規則見 docs/技術規範.md 第 9 節第 36、41、54、57 條。
const SIDES = Object.freeze([-1, 1]);
const FACE_GAP = 0.01;
const spread = (count, from, to) => Array.from({ length: count }, (_, index) => from + ((to - from) * index) / (count - 1));
const podiumTop = () => STAND_BACK.steps.count * STAND_BACK.steps.rise;

function stepPieces(block, front) {
  const { count, rise, tread, podium } = STAND_BACK.steps;
  return [
    box("concrete", [block, podiumTop(), podium], [0, 0, front + podium / 2]),
    ...Array.from({ length: count - 1 }, (_, index) => box("concrete", [block, (count - 1 - index) * rise, tread], [0, 0, front + podium + tread * (index + 0.5)])),
  ];
}

function shutterPieces(front) {
  const { width, height, proud, housing } = STAND_BACK.shutter;
  const floor = podiumTop();
  return [
    box(STAND_BACK.shutter.material, [width, height, proud], [0, floor, front + proud / 2]),
    box("steel", [width + housing[0] / 2, housing[1], housing[0]], [0, floor + height, front + housing[0] / 2]),
    ...SIDES.map((side) => box("steel", [proud * 2, height, proud * 2], [side * (width / 2 + proud), floor, front + proud])),
  ];
}

function portholePieces(front) {
  const { xs, radius, ring, depth, lift, sides, bar } = STAND_BACK.portholes;
  const y = podiumTop() + lift;
  const z = front + depth / 2;
  return xs.flatMap((x) => [
    disc(STAND_BACK.trim, radius + ring, depth, [x, y, z], sides),
    disc("archDark", radius, depth + FACE_GAP * 2, [x, y, z], sides),
    box("steel", [radius * 2, bar, bar], [x, y - bar / 2, front + depth + bar / 2]),
    box("steel", [bar, radius * 2, bar], [x, y - radius, front + depth + bar / 2]),
  ]);
}

function signPieces(front) {
  const { x, size } = STAND_BACK.sign;
  return [box("frameRed", size, [x, podiumTop(), front + STAND_BACK.steps.podium / 2])];
}

function letteringPlates(block) {
  const { face, band, lettering } = STAND_BACK;
  const { text, ground, ink, share, shift, height, gap, shadow } = lettering;
  const [wide, tall] = [block * share, band.height * height];
  const aspect = Math.round((wide / tall) * 100) / 100;
  const [y, z] = [band.lift + band.height / 2, face + band.proud];
  const letters = plate(letteringKey({ text, ground, ink, aspect }), [wide, tall], [shift, y, z + gap]);
  if (QUALITY.id === "low") return [letters];
  return [plate(letteringKey({ text, ground, ink: shadow.ink, aspect, matte: true }), [wide, tall], [shift + shadow.drop[0], y + shadow.drop[1], z + shadow.gap]), letters];
}

function bandPieces(block) {
  const { face, band, trim } = STAND_BACK;
  const wide = block + band.proud * 2;
  return [
    box(trim, [wide, band.height, band.proud], [0, band.lift, face + band.proud / 2]),
    box("archDark", [wide, band.soffit[0], band.soffit[1]], [0, band.lift - band.soffit[0], face + band.soffit[1] / 2]),
    ...letteringPlates(block),
  ];
}

function muralPieces(block) {
  const { face, mural, trim } = STAND_BACK;
  const { low, high, inset, frame, proud } = mural;
  const half = block / 2 - inset;
  const z = face + proud;
  return [
    box(trim, [half * 2, high - low + frame * 2, proud], [0, low - frame, face + proud / 2]),
    metricGrid("mosaic", [[[-half + frame, low, z + FACE_GAP], [half - frame, low, z + FACE_GAP]], [[-half + frame, high, z + FACE_GAP], [half - frame, high, z + FACE_GAP]]], [0, 0, 1]),
  ];
}

function columnXs(total, block) {
  const { width, every } = STAND_BACK.columns;
  const first = block / 2 + width / 2;
  const count = Math.floor((total / 2 - first) / every) + 1;
  return Array.from({ length: count }, (_, index) => first + index * every).flatMap((x) => [-x, x]);
}

function columnPieces(total, block) {
  const { face, columns, eave } = STAND_BACK;
  const { flank } = columns;
  const main = columnXs(total, block).map((x) => {
    const top = Math.abs(x) <= eave.span / 2 ? eave.lift : columns.low;
    return box(columns.material, [columns.width, top, columns.proud + columns.back], [x, 0, face + (columns.proud - columns.back) / 2]);
  });
  const flanks = SIDES.map((side) => box(columns.material, [flank.width, eave.lift, flank.proud], [side * flank.x, 0, face + flank.proud / 2]));
  return [...main, ...flanks];
}

function eavePieces() {
  const { span, from, depth, lift, thick, fascia, rafterEvery, rafter, material, face } = STAND_BACK.eave;
  const count = Math.round(span / rafterEvery) + 1;
  return [
    box(material, [span, thick, depth], [0, lift, from + depth / 2]),
    box(face, [span, fascia, rafter[0]], [0, lift + thick - fascia, from + depth - rafter[0] / 2]),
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

function shelterPieces() {
  const { wingFace, shelter } = STAND_BACK;
  const { from, to, reach, high, low, ribs, rib, material } = shelter;
  const slope = Math.atan2(high - low, reach);
  const sheet = metricGrid(material, [[[from, high, wingFace], [to, high, wingFace]], [[from, low, wingFace + reach], [to, low, wingFace + reach]]], [0, Math.cos(slope), Math.sin(slope)]);
  const xs = spread(ribs, from, to);
  return [sheet, ...xs.flatMap((x) => [beam("steel", [x, high, wingFace], [x, low, wingFace + reach], [rib, rib]), box("steel", [rib, low, rib], [x, 0, wingFace + reach])])];
}

function skinPieces(block) {
  const { face, skin, wall, mural, eave } = STAND_BACK;
  return [
    box(wall, [block, skin.height, skin.proud], [0, 0, face + skin.proud / 2]),
    box(wall, [block, eave.lift - skin.height, skin.proud * 0.5], [0, skin.height, face + skin.proud / 4]),
    box(wall, [block, eave.lift - mural.high, skin.proud], [0, mural.high, face + skin.proud / 2]),
  ];
}

function accentPieces({ x, lift, size }, front) {
  const { accent, accents } = STAND_BACK.bannerLook;
  const height = size[1] * accent.height;
  return accents.map(({ material, at, width, tilt }) => posed(box(material, [size[0] * width, height, accent.thick], [0, -height / 2, 0]), { tilt, at: [x + size[0] * at, lift + size[1] / 2, front + accent.thick / 2] }));
}

function bannerPieces() {
  const { wingFace, banners, bannerLook } = STAND_BACK;
  const { share, shift } = bannerLook.text;
  return (banners ?? []).flatMap((banner) => {
    const { text, x, lift, size, ground, ink, proud } = banner;
    const words = [size[0] * share[0], size[1] * share[1]];
    const aspect = Math.round((words[0] / words[1]) * 100) / 100;
    const face = wingFace + proud;
    return [
      box("archDark", [size[0] + proud, size[1] + proud, proud], [x, lift - proud / 2, wingFace + proud / 2]),
      box(bannerLook.face, [size[0], size[1], FACE_GAP], [x, lift, face + FACE_GAP / 2]),
      plate(letteringKey({ text, ground, ink, aspect, matte: true }), words, [x + size[0] * shift, lift + size[1] / 2, face + FACE_GAP * 2]),
      ...accentPieces(banner, face + FACE_GAP),
    ];
  });
}

export function standBackPieces({ length }) {
  const { face, skin, block } = STAND_BACK;
  const front = face + skin.proud;
  return [
    ...skinPieces(block),
    ...stepPieces(block, front),
    ...shutterPieces(front),
    ...portholePieces(front),
    ...signPieces(front),
    ...bannerPieces(),
    ...bandPieces(block),
    ...muralPieces(block),
    ...columnPieces(length, block),
    ...eavePieces(),
    ...planterPieces(),
    ...shelterPieces(),
  ];
}
