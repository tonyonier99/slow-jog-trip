import { box, metricGrid, plate } from "../city/landmarkParts.js";
import { letteringKey, paintKey } from "./venueMaterials.js";
import { STAND_BACK } from "./standBackConfig.js";
import { spread } from "./standDetailParts.js";

const FACE = STAND_BACK.wingFace;
const OUT = Object.freeze([0, 0, 1]);

function flatShape(material, corners, z) {
  const [a, b, c, d = c] = corners.map(([x, y]) => [x, y, z]);
  return metricGrid(material, [[a, b], [d, c]], OUT);
}

function bannerPieces({ text, x, shift, words }) {
  const { size, low, proud, face, ink, stroke, lift, layer, shapes } = STAND_BACK.bannerLook;
  const [left, front] = [x - size[0] / 2, FACE + proud];
  const aspect = Math.round((words[0] / words[1]) * 100) / 100;
  return [
    box(paintKey(face), [size[0], size[1], proud], [x, low, FACE + proud / 2]),
    ...shapes.map(({ color, points }, index) => flatShape(paintKey(color), points.map(([u, v]) => [left + u * size[0], low + v * size[1]]), front + layer * (index + 1))),
    plate(letteringKey({ text, ground: null, ink, aspect, stroke, matte: true }), words, [x + shift, low + lift, front + layer * (shapes.length + 2)]),
  ];
}

function doorPieces() {
  const { x, size, level, frame } = STAND_BACK.wing.door;
  return [
    box("glassDoor", [size[0], size[1], 0.06], [x, level, FACE + 0.03]),
    ...[-0.5, 0, 0.5].map((share) => box("steel", [frame, size[1], 0.1], [x + share * size[0], level, FACE + 0.05])),
    ...[level, level + size[1]].map((y) => box("steel", [size[0] + frame, frame, 0.1], [x, y, FACE + 0.05])),
  ];
}

function entryStair(x) {
  const { stair, door: { level } } = STAND_BACK.wing;
  const { wide, rise, tread, deck, cheek, lip, color } = stair;
  const material = paintKey(color);
  const count = Math.round(level / rise);
  const [z0, z1] = [FACE + deck, FACE + deck + tread * (count - 1)];
  const top = level + lip;
  const cheeks = [-1, 1].flatMap((side) => {
    const [a, b] = [x + side * (wide / 2), x + side * (wide / 2 + cheek)];
    const flank = (at, face) => metricGrid(material, [[[at, 0, FACE], [at, 0, z0], [at, 0, z1]], [[at, top, FACE], [at, top, z0], [at, lip * 0.6, z1]]], [face, 0, 0]);
    return [flank(a, -side), flank(b, side), metricGrid(material, [[[a, top, FACE], [b, top, FACE]], [[a, top, z0], [b, top, z0]], [[a, lip * 0.6, z1], [b, lip * 0.6, z1]]], [0, 1, 0.3]), box(material, [cheek, lip * 0.6, 0.02], [(a + b) / 2, 0, z1])];
  });
  return [
    box("concrete", [wide, level, deck], [x, 0, FACE + deck / 2]),
    ...Array.from({ length: count - 1 }, (_, index) => box("concrete", [wide, (count - 1 - index) * rise, tread], [x, 0, z0 + tread * (index + 0.5)])),
    ...cheeks,
  ];
}

function southWing(barredWindow) {
  const { windows, wing, trim } = STAND_BACK;
  const { shutter, meters, poster } = wing;
  return [
    box(STAND_BACK.shutter.material, [shutter.size[0], shutter.size[1], 0.05], [shutter.x, shutter.level, FACE + 0.025]),
    box("archDark", [shutter.size[0], shutter.gap, 0.08], [shutter.x, shutter.level + shutter.size[1], FACE + 0.04]),
    ...wing.windows.flatMap((x) => barredWindow(x, wing.lift, wing.size, windows)),
    ...meters.xs.map((x) => box(paintKey(meters.color), meters.size, [x, meters.lift, FACE + meters.size[2] / 2])),
    box("frameRed", [poster.size[0], poster.size[1], 0.03], [poster.x, poster.lift, FACE + 0.015]),
    box(trim, [STAND_BACK.bannerLook.size[0], 0.06, 0.12], [STAND_BACK.banners[0].x, STAND_BACK.bannerLook.low - 0.1, FACE + 0.06]),
    ...doorPieces(),
    ...wing.stair.xs.flatMap(entryStair),
  ];
}

function northWing() {
  const { height, proud, color, seam, every, seamWidth, vents, vent, ventLift, ventColor } = STAND_BACK.cladding;
  const { x } = STAND_BACK.banners[1];
  const wide = STAND_BACK.bannerLook.size[0];
  const seams = spread(Math.round(wide / every) + 1, x - wide / 2, x + wide / 2).slice(1, -1);
  return [
    box(paintKey(color), [wide, height, proud], [x, 0, FACE + proud / 2]),
    ...seams.map((at) => box(paintKey(seam), [seamWidth, height, proud], [at, 0, FACE + proud / 2 + 0.006])),
    ...vents.map((at) => box(paintKey(ventColor), [vent[0], vent[1], 0.05], [at, ventLift, FACE + proud + 0.025])),
  ];
}

function fencePieces() {
  const { from, to, z, height, every, bar, rail, post, postEvery } = STAND_BACK.fence;
  const [middle, length] = [(from + to) / 2, to - from];
  return [
    ...[0.12, height - rail].map((y) => box("steel", [length, rail, rail], [middle, y, z])),
    ...spread(Math.round(length / every) + 1, from, to).map((x) => box("steel", [bar, height - 0.05, bar], [x, 0.05, z])),
    ...spread(Math.round(length / postEvery) + 1, from, to).map((x) => box("steel", [post, height + 0.05, post], [x, 0, z])),
  ];
}

export const standBackWingPieces = (barredWindow) => [...STAND_BACK.banners.flatMap(bannerPieces), ...southWing(barredWindow), ...northWing(), ...fencePieces()];
