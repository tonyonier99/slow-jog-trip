// 規則見 docs/技術規範.md 第 9 節第 190 條：工學館四周的可走面、擋邊、實體、綠籬（尺寸從 city/engHallConfig.js、engGroundsConfig.js 換算成世界座標）。
import { ENG_GROUNDS } from "../city/engGroundsConfig.js";
import { ENG } from "../city/engHallConfig.js";
import { worldOf } from "../city/engHallParts.js";

const list = (items) => Object.freeze(items.map((item) => Object.freeze(item)));
const mid = ([a, b]) => (a + b) / 2;
const reach = ([a, b]) => Object.freeze([-Math.abs(b - a) / 2, Math.abs(b - a) / 2]);
const rect = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(worldOf);

const E = ENG.eastEntry;
const WALL_X = ENG.pivot[0];
const FOOT = E.landing + E.stairs.count * E.stairs.run;

function pads() {
  const deck = [WALL_X + ENG.out.ring, WALL_X + E.landing];
  const flight = [WALL_X + E.landing, WALL_X + FOOT];
  return [
    { at: worldOf([mid(deck), mid(E.z)]), yaw: ENG.tilt, x: reach(deck), z: reach(E.z), low: E.floor, high: E.floor, steps: 0, lowSide: 1 },
    { at: worldOf([mid(flight), mid(E.z)]), yaw: ENG.tilt + Math.PI / 2, x: reach(E.z), z: reach(flight), low: 0, high: E.floor, steps: E.stairs.count, lowSide: 1 },
  ];
}

const railStops = () => E.z.map((z) => [worldOf([WALL_X, z]), worldOf([WALL_X + FOOT, z])]);

// 地勢高的兩翼，一樓走廊外緣是矮台基，走不上去。
function plinthSolids() {
  const { out } = ENG.plinth;
  return ENG.walls.filter(({ base }) => base).flatMap(({ side, x, z, bays, bay, gaps = [] }) => {
    const length = bays * bay;
    const runs = gaps.length ? [[0, gaps[0] * bay], [(gaps[0] + 1) * bay, length]] : [[0, length]];
    return runs.map(([a, b]) => (side === "east" ? rect([x + ENG.out.ground, x + out], [z + a, z + b]) : rect([x + a, x + b], [z - out, z - ENG.out.ground])));
  });
}

function yardSolids() {
  const { brickYard: { x, z, back }, kidneys } = ENG_GROUNDS;
  const { pier } = ENG.blank;
  const { x: porch, out, post } = ENG.southEntry;
  const wallZ = ENG.walls.find(({ side }) => side === "south").z;
  const posts = [[porch[0], porch[0] + post], [porch[1] - post, porch[1]]].map((xs) => rect(xs, [wallZ + out - post - 0.1, wallZ + out - 0.1]));
  return [rect([x, back], z), rect(pier.x, pier.z), ...kidneys.outlines.map((points) => points.map(worldOf)), ...posts];
}

function hedgeSolids() {
  return Object.values(ENG_GROUNDS.hedge).flatMap(({ box, lines }) => lines.flatMap((line) => line.slice(1).map(([x1, z1], index) => {
    const [x0, z0] = line[index];
    const length = Math.hypot(x1 - x0, z1 - z0);
    const [nx, nz] = [(-(z1 - z0) / length) * (box.width / 2), ((x1 - x0) / length) * (box.width / 2)];
    return [[x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz], [x0 + nx, z0 + nz]];
  })));
}

function bedSolid() {
  const { at: [x, z], radius } = ENG_GROUNDS.bed;
  const sides = 20;
  return Array.from({ length: sides }, (_, index) => (index / sides) * Math.PI * 2).map((angle) => [x + Math.cos(angle) * radius, z + Math.sin(angle) * radius]);
}

function potPlants() {
  const { xs, z, height, plant: { scale, reach: half } } = ENG_GROUNDS.pots;
  return xs.map((x) => ({ line: [worldOf([x - half, z]), worldOf([x + half, z])], scale, lift: height - 0.1 }));
}

const hedges = () => [...Object.values(ENG_GROUNDS.hedge).flatMap(({ box, tint, cards = null, lines }) => lines.map((line) => ({ line, box, tint, cards, scale: 1, lift: 0 }))), ...ENG_GROUNDS.shrubs];

const engCrownSites = () => Object.values(ENG_GROUNDS.crowns).map((crowns) => ({ view: ENG_GROUNDS.crownView, crowns, stops: Object.freeze(crowns.map(({ at }) => at)) }));

const southSite = () => ({
  view: ENG_GROUNDS.view.south,
  stepPads: list(pads()),
  edgeStops: list(railStops()),
  solids: list([...plinthSolids(), ...yardSolids(), ...hedgeSolids(), bedSolid()]),
  hedges: list(hedges()),
  plates: list([{ key: "engName", at: worldOf([WALL_X + ENG.out.band + 0.04, mid(E.z)]), yaw: ENG.tilt + Math.PI / 2 }]),
  stops: list(ENG_GROUNDS.flags.map(({ at }) => at)),
});

const northSite = () => ({
  view: ENG_GROUNDS.view.north,
  hedges: list(potPlants()),
  stops: list(ENG_GROUNDS.pots.xs.map((x) => worldOf([x, ENG_GROUNDS.pots.z]))),
});

export const engGroundSites = () => [southSite(), northSite(), ...engCrownSites()].map((site) => Object.freeze(site));
