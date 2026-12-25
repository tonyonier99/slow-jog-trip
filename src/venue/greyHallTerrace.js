import { beam, box, disc, frustum, posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { GREY_HALL as HALL } from "./greyHallConfig.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const WHITE = HALL.white;

const deckPieces = () => HALL.decks.flatMap(({ x, z, top }) => [
  box(HALL.deck.body, [size(x), top - HALL.deck.lip, size(z)], [mid(x), 0, mid(z)]),
  box(HALL.deck.top, [size(x) + HALL.deck.lip, HALL.deck.lip, size(z) + HALL.deck.lip], [mid(x), top - HALL.deck.lip, mid(z)]),
]);

function railPieces({ from, to }) {
  const { height, every, post: wide, bar, lifts } = HALL.rail;
  const count = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / every));
  const spots = Array.from({ length: count + 1 }, (_, index) => [0, 1].map((axis) => from[axis] + ((to[axis] - from[axis]) * index) / count));
  return [
    ...spots.map(([x, z]) => box(HALL.dark, [wide, height, wide], [x, HALL.floor, z])),
    ...lifts.map((lift) => beam(HALL.dark, [from[0], HALL.floor + lift, from[1]], [to[0], HALL.floor + lift, to[1]], [bar, bar])),
  ];
}

function parasolPieces([x, z, foot]) {
  const { pole, rise, half, lip, lamp } = HALL.parasol;
  const wide = [half * 2, half * 2];
  return [
    post(HALL.dark, 0.03, pole, [x, foot, z], 6),
    box(WHITE, [wide[0], lip, wide[1]], [x, foot + pole - lip, z]),
    frustum(WHITE, wide, [0.1, 0.1], rise, [x, foot + pole, z]),
    box(lamp.color, [lamp.size, lamp.size, lamp.size], [x + half / 2, foot + pole - lamp.drop, z]),
  ];
}

function tablePieces([x, z]) {
  const { top, height, seat, back, away, wood } = HALL.table;
  const base = HALL.floor;
  const chairs = [-1, 1].flatMap((side) => [
    box(HALL.dark, [0.42, seat, 0.42], [x + side * away, base, z]),
    box(HALL.dark, [0.05, back - seat, 0.42], [x + side * (away + 0.2), base + seat, z]),
  ]);
  return [box(wood, [top, 0.05, top], [x, base + height - 0.05, z]), box(HALL.dark, [0.07, height - 0.05, 0.07], [x, base, z]), ...chairs];
}

const shutParasols = () => HALL.shut.at.map(([x, z]) => frustum(WHITE, [HALL.shut.wide, HALL.shut.wide], [0.06, 0.06], HALL.shut.high, [x, HALL.floor + HALL.shut.low, z]));

function awningPieces() {
  const { x, z, y, thick, posts } = HALL.awning;
  return [box(HALL.dark, [size(x), thick, size(z)], [mid(x), y, mid(z)]), ...posts.map((at) => box(HALL.dark, [0.08, y - 5.6, 0.08], [at, 5.6, z[0] + 0.1]))];
}

function tankPieces() {
  const { x, zs, radius, length, lift, panel } = HALL.tanks;
  return zs.flatMap((z) => [
    posed(disc("mqSteel", radius, length, [0, 0, 0], 14), { yaw: Math.PI / 2, at: [x, lift, z] }),
    beam(panel.color, [panel.x[0], panel.low, z], [panel.x[1], panel.high, z], [panel.wide, 0.06]),
  ]);
}

function fixturePieces() {
  const { drain, counter } = HALL;
  return [
    box("mqSteel", [drain.size, drain.high, drain.size], [drain.at[0], 0, drain.at[1]]),
    box(counter.color, counter.size, [counter.at[0], HALL.floor, counter.at[1]]),
  ];
}

function rockPieces() {
  const { sides, bulge, crown, turn } = HALL.rock;
  return HALL.rocks.flatMap(([x, z, wide], index) => [
    posed(post("mqRock", wide * bulge.foot, wide * bulge.high, [0, 0, 0], sides, wide), { yaw: index * turn, at: [x, 0, z] }),
    posed(post("mqRock", wide, wide * crown.high, [0, wide * bulge.high, 0], sides, wide * crown.top), { yaw: index * turn, at: [x, 0, z] }),
  ]);
}

export function greyTerracePieces() {
  if (LOW) return deckPieces();
  return [...deckPieces(), ...HALL.rails.flatMap(railPieces), ...HALL.parasols.flatMap(parasolPieces), ...shutParasols(), ...HALL.tables.flatMap(tablePieces), ...awningPieces(), ...tankPieces(), ...fixturePieces(), ...rockPieces()];
}
