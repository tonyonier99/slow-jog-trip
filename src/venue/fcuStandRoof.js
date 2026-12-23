import { beam, box, metricGrid, plate } from "../city/landmarkParts.js";
import { FCU_STAND } from "./fcuStandConfig.js";
import { SIDES, flank, flat, front, lookOf, slab } from "./fcuStandParts.js";
import { spread } from "./standDetailParts.js";
import { TITLE } from "./venueMaterials.js";

// 見 docs/技術規範.md 第 9 節第 198 條「看台屋頂」。
const { roof, house, deck, lamps } = FCU_STAND;
const topAt = (z) => roof.top[0] + ((roof.top[1] - roof.top[0]) * (z - roof.front)) / (roof.wall - roof.front);
const WIDE = Object.freeze([-roof.half, roof.half]);

function rib(x) {
  const [near, far] = [roof.front + roof.lip[0], roof.wall];
  const under = (z) => topAt(z) - roof.thick;
  const drop = (z, share) => under(z) - (roof.rib.deep[0] + (roof.rib.deep[1] - roof.rib.deep[0]) * share);
  const [half, material] = [roof.rib.width / 2, lookOf("rib")];
  const side = (at) => metricGrid(material, [[[at, under(near), near], [at, under(far), far]], [[at, drop(near, 0), near], [at, drop(far, 1), far]]], [Math.sign(at - x), 0, 0]);
  return [side(x - half), side(x + half), metricGrid(material, [[[x - half, drop(near, 0), near], [x + half, drop(near, 0), near]], [[x - half, drop(far, 1), far], [x + half, drop(far, 1), far]]], [0, -1, 0])];
}

function canopy() {
  const [near, far] = [roof.front, roof.wall];
  const under = (z) => topAt(z) - roof.thick;
  const [left, right] = WIDE;
  const ribs = Math.round((2 * roof.half) / roof.rib.every);
  const [lipDeep, lipHigh] = roof.lip;
  return [
    metricGrid("roof", [[[left, topAt(near), near], [right, topAt(near), near]], [[left, topAt(far), far], [right, topAt(far), far]]], [0, 1, 0]),
    metricGrid(lookOf("ceiling"), [[[left, under(near), near], [right, under(near), near]], [[left, under(far), far], [right, under(far), far]]], [0, -1, 0]),
    slab("wall", WIDE, [topAt(near) - lipHigh, topAt(near) + 0.12], [near, near + lipDeep]),
    ...spread(ribs + 1, left + roof.rib.width / 2, right - roof.rib.width / 2).flatMap(rib),
    ...SIDES.map((side) => beam(lookOf("wall"), [side * roof.half, topAt(near) - 0.12, near], [side * roof.half, topAt(far) - 0.12, far], [0.24, 0.3])),
    ...lamps.at.map((x) => box(lookOf("lamp"), lamps.size, [x, topAt(near) + lamps.lift, near + lipDeep / 2])),
  ];
}

function rearBlock() {
  const [low, high] = roof.rear;
  const wide = [-house.half, house.half];
  const { z, low: doorLow, high: doorHigh } = house.side;
  return [
    front("wall", wide, [deck, house.high], roof.wall),
    ...SIDES.flatMap((side) => [flank("wall", side * house.half, [roof.wall, roof.back], [0, low], side), flank("dark", side * (house.half + 0.02), z, [doorLow, doorHigh], side)]),
    metricGrid(lookOf("wall"), [[[wide[0], 0, roof.back], [wide[1], 0, roof.back]], [[wide[0], low, roof.back], [wide[1], low, roof.back]]], [0, 0, 1]),
    slab("wall", WIDE, [low, high], [roof.wall + 0.02, roof.back + 0.6]),
  ];
}

function houseFront(title) {
  const { banner, speakers, doors } = house;
  const [width, height] = banner.size;
  const face = roof.wall;
  return [
    plate(`${TITLE}${title}`, [width, height], [banner.x, banner.lift + height / 2, face - 0.06], Math.PI),
    slab("dark", [banner.x - width / 2 - 0.1, banner.x + width / 2 + 0.1], [banner.lift - 0.14, banner.lift], [face - 0.08, face]),
    ...speakers.at.map((x) => box(lookOf("speaker"), speakers.size, [x, speakers.lift, face - speakers.size[2] / 2])),
    ...doors.at.flatMap((x) => [slab("rail", [x - doors.size[0] / 2, x + doors.size[0] / 2], [doors.lift, doors.lift + doors.size[1]], [face - 0.04, face])]),
  ];
}

export const standRoof = (title) => [...canopy(), ...rearBlock(), ...houseFront(title), flat("roof", WIDE, roof.rear[1] + 0.01, [roof.wall, roof.back + 0.6])];
