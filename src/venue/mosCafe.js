import { posed, post } from "../city/landmarkParts.js";
import { MOS_CAFE as C } from "./mosCafeConfig.js";
import { rod } from "./mosGateKit.js";
import { quadMesh, slab } from "./mosParts.js";
import { EMBLEM_CELL, toneCell } from "./mosShopArt.js";
import { artBox, artMesh, frontFace, range, roomFaces, shelves, toneBox } from "./mosShopKit.js";
import { MOS_SHOPS } from "./mosShopsConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 224 條「南段咖啡店」：斜切的門面，每一段在自己的座標（x 沿牆、z 朝外）做好再轉過去。
const [FLOOR, TOP] = C.y;
const lengthOf = ({ from, to }) => Math.hypot(to[0] - from[0], to[1] - from[1]);

function along(segment, pieces) {
  const { from, to } = segment;
  return pieces.map((item) => posed(item, { yaw: Math.atan2(-(to[1] - from[1]), to[0] - from[0]), at: [from[0], 0, from[1]] }));
}

const wall = (segment) => along(segment, [slab(segment.look, [0, lengthOf(segment)], C.y, [-C.thick, 0])]);

function roomPieces(long) {
  const { deep, tones, lampRows, lamp, counter, shelf, tables, table, glow } = C.room;
  const lamps = lampRows.flatMap((z) => range(Math.floor(long / lamp.every)).map((index) => [(index + 0.5) * lamp.every, z]));
  const { size, y } = table;
  return [
    artMesh([
      ...roomFaces({ x: [0, long], y: [FLOOR, C.doors.head], z: [-deep, -0.06], tones }),
      ...lamps.flatMap(([x, z]) => toneBox([x - lamp.wide / 2, x + lamp.wide / 2], lamp.y, [z - lamp.wide / 2, z + lamp.wide / 2], "warm")),
      ...artBox(counter.x, counter.y, counter.z, toneCell("wood"), toneCell("shelf")),
      frontFace(glow.x, glow.y, glow.z, toneCell("warm")),
      ...(MOS_SHOPS.full ? shelves(shelf) : []),
      ...tables.flatMap(([x, z]) => toneBox([x - size / 2, x + size / 2], [y - 0.05, y], [z - size / 2, z + size / 2], "wood")),
    ]),
    ...lamps.map(([x, z]) => rod("mosInk", [x, lamp.y[1], z], [x, C.doors.head, z], 0.008, 3)),
    ...tables.map(([x, z]) => post("mosInk", 0.03, y - FLOOR, [x, FLOOR, z], 6)),
  ];
}

function doorPieces() {
  const { doors } = C;
  const { sill, transom, head, bar, deep, look, over, shares, leaves, pull } = doors;
  const long = lengthOf(doors);
  const spots = shares.map((share) => share * long);
  const rail = (x, y, tall = bar) => slab(look, x, [y, y + tall], [-deep, 0]);
  const hands = leaves.map((leaf) => (leaf === leaves[0] ? spots[leaf + 1] - 0.13 : spots[leaf] + 0.13));
  return [
    slab(over, [0, long], [head, TOP], [-C.thick, 0]),
    ...spots.map((x) => slab(look, [x - bar / 2, x + bar / 2], [FLOOR, head], [-deep, 0.01])),
    rail([0, long], FLOOR, sill), rail([0, long], transom), rail([0, long], head - bar),
    quadMesh("mosShopGlass", [{ points: [[0, FLOOR, -0.05], [long, FLOOR, -0.05], [long, head, -0.05], [0, head, -0.05]], toward: [0, 0, 1] }]),
    ...hands.map((x) => rod("mosSteel", [x, pull.y[0], pull.out], [x, pull.y[1], pull.out], pull.radius, 6)),
    ...roomPieces(long),
  ];
}

function darkPieces(segment) {
  const long = lengthOf(segment);
  const { wide, y } = C.emblem;
  const seams = range(Math.floor(long / 0.62)).map((index) => slab("mosSlate", [(index + 1) * 0.62 - 0.004, (index + 1) * 0.62 + 0.004], [FLOOR + C.plinth, C.darkTop], [-0.02, 0.005]));
  const badge = segment.emblem ? [slab("mosInk", [long / 2 - wide / 2, long / 2 + wide / 2], y, [0, 0.03]), artMesh([frontFace([long / 2 - wide / 2, long / 2 + wide / 2], y, 0.034, EMBLEM_CELL)])] : [];
  return [
    slab("mosInk", [0, long], [FLOOR + C.plinth, C.darkTop], [-C.thick, 0]),
    slab("mosPier", [0, long], [FLOOR, FLOOR + C.plinth], [-C.thick, 0.02]),
    slab("mosPier", [0, long], [C.darkTop, TOP], [-C.thick, 0]),
    ...seams, ...badge,
  ];
}

export const cafePieces = () => [...C.walls.flatMap(wall), ...along(C.doors, doorPieces()), ...C.dark.flatMap((segment) => along(segment, darkPieces(segment)))];
export const cafeRing = (back) => [...C.walls.map(({ from }) => from), C.doors.from, ...C.dark.map(({ from }) => from), C.dark.at(-1).to, [C.dark.at(-1).to[0], back]];
