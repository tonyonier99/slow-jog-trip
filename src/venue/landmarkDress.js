import { box } from "../city/landmarkParts.js";
import { spread } from "./standDetailParts.js";
import { LANDMARK_DRESS } from "./standDressConfig.js";
import { CAMPUS } from "./venueKitConfig.js";
import { paintKey } from "./venueMaterials.js";

const SIDES = Object.freeze([-1, 1]);
const GYM = LANDMARK_DRESS.gym;

function glassGrid(width, depth, height) {
  const [face, deep] = GYM.mullion;
  const along = (span) => spread(Math.max(2, Math.round(span / GYM.mullionEvery) + 1), -span / 2, span / 2);
  return SIDES.flatMap((side) => [
    ...along(width).map((x) => box("columnGrey", [face, height, deep], [x, 0, side * (depth / 2 + deep / 2)])),
    ...along(depth).map((z) => box("columnGrey", [deep, height, face], [side * (width / 2 + deep / 2), 0, z])),
    ...GYM.transoms.flatMap((level) => [
      box("columnGrey", [width, face, deep], [0, level, side * (depth / 2 + deep / 2)]),
      box("columnGrey", [deep, face, depth], [side * (width / 2 + deep / 2), level, 0]),
    ]),
  ]);
}

function gymDoors(width, depth) {
  const { count, width: wide, height } = GYM.doors;
  const deep = GYM.mullion[1] * 2;
  return spread(count, -width / 4, width / 4).map((x) => box("archDark", [wide, height, deep], [x, 0, depth / 2 + deep / 2]));
}

export function gymDress(fit) {
  const { height, glass, column } = CAMPUS.gym;
  const [width, depth] = [fit.width - 1, fit.depth - 4 * column];
  const [band, proud] = GYM.band;
  const levels = spread(Math.max(2, Math.floor((height - glass) / GYM.bandEvery)), glass + GYM.bandEvery, height - GYM.bandEvery);
  return [
    ...glassGrid(width, depth, glass),
    ...gymDoors(width, depth),
    ...levels.map((level) => box("roofWhite", [fit.width + 2 * proud, band, fit.depth + 2 * proud], [0, level, 0])),
  ];
}

export function towerDress(fit, height) {
  const { tanks, tank, plinth, penthouse, penthouseAt, color } = LANDMARK_DRESS.tower;
  const material = paintKey(color);
  return [
    ...tanks.flatMap(([across, deep]) => [
      box("concrete", [tank[0] + plinth, plinth, tank[2] + plinth], [across * fit.width, height, deep * fit.depth]),
      box(material, tank, [across * fit.width, height + plinth, deep * fit.depth]),
    ]),
    box(material, [penthouse[0], penthouse[1], fit.depth * penthouse[2]], [penthouseAt[0] * fit.width, height, penthouseAt[1] * fit.depth]),
  ];
}
