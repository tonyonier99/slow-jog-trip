import { beam, box, metricGrid, posed, post } from "../city/landmarkParts.js";
import { SHED, laneFrame } from "./southLaneConfig.js";

// 立體停車棚：H 型鋼柱、兩層樓板、綠欄杆、弧形浪板屋頂、棚內機車。規則見 docs/技術規範.md 第 9 節第 203 條「立體停車棚」。
const range = (count) => Array.from({ length: count }, (_, index) => index);
const spread = (every) => range(Math.floor(SHED.length / every + 1e-6) + 1).map((index) => index * every);
const roofAt = (share) => SHED.roof.eave + SHED.roof.rise * Math.sin(Math.PI * share);

function columnParts(u, v) {
  const { flange, web, plate } = SHED.column;
  const height = roofAt(v / SHED.depth);
  const side = (shift) => box("shedSteel", [flange, height, plate], [u, 0, -v + shift]);
  return [side(-flange / 2), side(flange / 2), box("shedSteel", [web, height, flange], [u, 0, -v])];
}

function deckParts(y) {
  const { length, depth, deck, edge, joist } = SHED;
  const joists = spread(joist.every).map((u) => box("shedJoist", [joist.size[0], joist.size[1], depth], [u, y - deck - joist.size[1], -depth / 2]));
  const rims = [0, depth].map((v) => box("shedSteel", [length, edge[1], edge[0]], [length / 2, y - edge[1] + 0.04, -v]));
  const ends = [0, length].map((u) => box("shedSteel", [edge[0], edge[1], depth], [u, y - edge[1] + 0.04, -depth / 2]));
  return [box("shedDeck", [length, deck, depth], [length / 2, y - deck, -depth / 2]), ...joists, ...rims, ...ends];
}

function railParts(y) {
  const { length, depth, rail: { lifts, bar, post: stand, every } } = SHED;
  const top = lifts.at(-1) + bar;
  const runs = lifts.flatMap((lift) => [
    ...[0, depth].map((v) => box("shedGreen", [length, bar, bar], [length / 2, y + lift, -v])),
    ...[0, length].map((u) => box("shedGreen", [bar, bar, depth], [u, y + lift, -depth / 2])),
  ]);
  const posts = spread(every).flatMap((u) => [0, depth].map((v) => box("shedGreen", [stand, top, stand], [u, y, -v])));
  return [...runs, ...posts];
}

function roofParts() {
  const { length, depth, roof: { out, slices, purlins, purlin, thick } } = SHED;
  const rowAt = (share, lift) => [-out, length + out].map((u) => [u, roofAt(share) + lift, out - share * (depth + out * 2)]);
  const rows = range(slices + 1).map((index) => index / slices);
  const skin = (lift, facing) => metricGrid("shedRoof", rows.map((share) => rowAt(share, lift)), [0, facing, 0]);
  const ribs = range(purlins + 1).map((index) => index / purlins).map((share) => box("shedRib", [length, purlin, purlin], [length / 2, roofAt(share) - purlin, -share * depth]));
  const ties = spread(SHED.bay).flatMap((u) => [
    beam("shedRib", [u, SHED.roof.eave - 0.35, 0], [u, SHED.roof.eave - 0.35, -depth], [SHED.brace, SHED.brace]),
    ...[-1, 1].map((side) => beam("shedRib", [u, SHED.roof.eave - 0.35, -depth / 2], [u, roofAt(0.5 + side * 0.25), -depth * (0.5 + side * 0.25)], [SHED.brace, SHED.brace])),
  ]);
  return [skin(thick, 1), skin(0, -1), ...ribs, ...ties];
}

function bikeParts(u, v, index) {
  const { wheel, looks } = SHED.bikes;
  const paint = looks[index % looks.length];
  const roll = (shift) => posed(post("bikeDark", wheel, 0.12, [0, -0.06, 0], 6), { tilt: Math.PI / 2, at: [u, wheel, -v + shift] });
  return [
    roll(-0.62), roll(0.62),
    box(paint, [0.32, 0.3, 0.75], [u, 0.38, -v - 0.32]),
    box("bikeDark", [0.28, 0.12, 0.7], [u, 0.7, -v - 0.25]),
    box(paint, [0.34, 0.55, 0.14], [u, 0.35, -v + 0.42]),
    box("bikeDark", [0.62, 0.08, 0.1], [u, 1.0, -v + 0.4]),
  ];
}

const bikes = () => SHED.bikes.rows.flatMap((v, row) => spread(SHED.bikes.every).filter((u, index) => u % SHED.bay > 0.5 && u % SHED.bay < SHED.bay - 0.5 && (index * 7 + row * 3) % 11 !== 0).flatMap((u, index) => bikeParts(u, v, index * 3 + row)));

export function shedPieces() {
  const { origin, yaw, length, depth, bay, rows, decks } = SHED;
  const local = [
    box("shedFloor", [length, 0.06, depth], [length / 2, 0, -depth / 2]),
    ...spread(bay).flatMap((u) => rows.flatMap((v) => columnParts(u, v))),
    ...decks.flatMap((y) => [...deckParts(y), ...railParts(y)]),
    ...roofParts(), ...bikes(),
  ];
  return local.map((item) => posed(item, { yaw, at: [origin[0], 0, origin[1]] }));
}

const toWorld = laneFrame(SHED);

export const shedSolids = () => SHED.bikes.rows.map((v) => [toWorld(0, v - 0.9), toWorld(SHED.length, v - 0.9), toWorld(SHED.length, v + 0.9), toWorld(0, v + 0.9)]);
