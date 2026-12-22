// 規則見 docs/技術規範.md 第 9 節第 186 條：資電館全部零件、分塊外框（數字在 eecsHallConfig.js）。
import { EECS, EECS_COLORS } from "./eecsHallConfig.js";
import { drumModels, drumRing } from "./eecsHallDrum.js";
import { entryModels } from "./eecsHallEntries.js";
import { courtWalls, streetWalls, topBox } from "./eecsHallFaces.js";
import { block, faceOf, inside, quads, rangeOf, slope, tank, worldRing } from "./eecsHallParts.js";
import { yardModels } from "./eecsHallYard.js";

const C = EECS_COLORS;
const CEILING = EECS.box.y[0];

function towerFace(side, spec) {
  const face = faceOf(side, spec);
  const { fins, slits, plain, out, finOut } = spec;
  const row = CEILING / EECS.tower.slitRows;
  const panes = slits.flatMap((slit) => rangeOf(EECS.tower.slitRows).flatMap((index) => [
    face.pane(slit, [row * index + 0.5, row * (index + 1)], 0.1, C.slit),
    face.pane(slit, [row * index + 0.5, row * index + 0.58], 0.13, C.frame),
  ]));
  return [
    face.box([0, plain[0]], [0, CEILING], [-0.05, 0.08], C.concrete),
    face.box(plain, [0, CEILING], [-0.05, out], C.concrete),
    ...fins.map((fin) => face.box(fin, [0, CEILING], [0, finOut], C.column)),
    quads(panes),
  ];
}

// 樓梯間量體沒有窗的面（B08、B09、A47 都是素面清水牆）。
function blankFaces() {
  const { ring, northEnd, box } = EECS;
  const full = [0, CEILING];
  const [e0, e1] = [ring[9][0], box.x[1]];
  const [w0, w1] = [box.x[0], ring[12][0]];
  const front = ring[8][1];
  const inner = ring[10][1];
  return [
    block([e0, e1], full, [front, front + 0.12], C.concrete),
    block([w0, w1], full, [front, front + 0.12], C.concrete),
    block([e0 - 0.1, e0], full, [inner, front + 0.12], C.concrete),
    block([w1, w1 + 0.1], full, [inner, front + 0.12], C.concrete),
    block([ring[5][0], e1], full, [ring[6][1] - 0.12, ring[6][1]], C.concrete),
    block([northEnd.x[0], northEnd.x[1] + 0.4], [0, EECS.top + box.roof], [northEnd.z - 0.02, northEnd.z + 0.25], C.concrete),
    block([northEnd.x[0], northEnd.x[1] + 0.4], [0, northEnd.paint], [northEnd.z - 0.05, northEnd.z], C.paleBlue),
  ];
}

function roofModels() {
  const { raised, redRoof: { x: [x0, x1], z: [z0, z1], y: [y0, y1], lean }, tanks, top } = EECS;
  const red = [
    { points: [inside(x0, y0, z1), inside(x1, y0, z1), inside(x1, y1, z1 - lean), inside(x0, y1, z1 - lean)], color: C.redTile },
    { points: [inside(x0, y0, z0), inside(x1, y0, z0), inside(x1, y1, z1 - lean), inside(x0, y1, z1 - lean)], color: C.redTile },
  ];
  const lid = [top, top + EECS.box.roof];
  const { east, west, south, court } = EECS;
  const decks = [[[west.x, east.x], [court.back.z, south.z]], [[court.northEast.x, east.x], [east.z, court.back.z]], [[west.x, court.northWest.x], [west.z, court.back.z]]];
  return [
    ...decks.map(([xs, zs]) => block(xs, lid, zs, C.roof)),
    ...raised.map(({ x, z, top: height }) => block(x, [top, height], z, C.box)),
    slope(red),
    ...tanks.map((at) => tank(at, top, Object.freeze([2.4, 1.5, 2.4]), C.box, C.slat)),
  ];
}

const { east, west, westNorth } = EECS.tower;

const ALL = Object.freeze([
  ...streetWalls(),
  ...topBox(),
  ...courtWalls(),
  ...towerFace("east", east),
  ...towerFace("west", west),
  ...towerFace("north", westNorth),
  ...blankFaces(),
  ...roofModels(),
  ...drumModels(),
  ...entryModels(),
  ...yardModels(),
]);

// 窗框直條、冷氣、頂層窗的橫檔只在玩家走近時才建（facadeDetail.js 的細節格），遠看不送。
export const EECS_MODELS = Object.freeze(ALL.filter(({ fine }) => !fine));
export const EECS_FINE = Object.freeze(ALL.filter(({ fine }) => fine));

export const EECS_RINGS = Object.freeze({ main: worldRing(EECS.ring), wing: worldRing(EECS.wing), drum: worldRing(drumRing()) });
