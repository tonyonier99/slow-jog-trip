// 規則見 docs/技術規範.md 第 9 節第 89 條。
import { box, lathe, posed, post } from "../city/landmarkParts.js";
import { pointsAlong } from "../city/planMath.js";
import { PLAZA_KIT, PLAZA_MODELS } from "./campusPlazaConfig.js";
import { daisRing } from "./daisPlan.js";

const K = PLAZA_KIT;
const NONE = Object.freeze([]);
const kinds = (site, name) => site[name] ?? NONE;
const placed = (pieces, { at, yaw }) => pieces.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));

function benchPieces() {
  const { length, seat, depth, slats, slat, back, leg, legInset, frame, wood } = K.bench;
  const legX = length / 2 - legInset;
  const legs = [-1, 1].flatMap((side) => [box(frame, [leg[0], seat, depth], [side * legX, 0, 0]), box(frame, [leg[0], back[1] - seat, leg[0]], [side * legX, seat, -depth / 2 + leg[0] / 2])]);
  const seatSlats = Array.from({ length: slats }, (_, index) => box(wood, [length, slat[1], slat[0]], [0, seat, -depth / 2 + slat[0] / 2 + ((depth - slat[0]) * index) / (slats - 1)]));
  const backSlats = back.map((y) => box(wood, [length, slat[0], slat[1]], [0, y - slat[0], -depth / 2]));
  return [...legs, ...seatSlats, ...backSlats];
}

function binPieces([x, z]) {
  const { radius, height, lid, sides, body, top } = K.bin;
  return [post(body, radius, height, [x, 0, z], sides), post(top, radius + 0.02, lid, [x, height, z], sides)];
}

function lampPieces([x, z], look = K.lamp.look) {
  const { height, pole, plinth, cup, glow, sides } = K.lamp;
  return [lathe(look, plinth, [x, 0, z], sides), lathe(look, [[pole[0], 0], [pole[1], height]], [x, 0, z], sides), lathe(look, cup, [x, height, z], sides), post("lamp", glow[0], glow[1], [x, height - glow[1], z], sides)];
}

function treeRingPieces([x, z]) {
  const { radius, height, soil, sides, look, soilLook } = K.treeRing;
  return [post(look, radius, height, [x, 0, z], sides), post(soilLook, soil, 0.02, [x, height, z], sides)];
}

const studPieces = ([x, z]) => [lathe(K.stud.look, K.stud.profile, [x, 0, z], K.stud.sides)];
const postPieces = ([x, z]) => [lathe(K.post.look, K.post.profile, [x, 0, z], K.post.sides)];

const drawn = (site, name) => (PLAZA_MODELS.kinds[name] ? NONE : kinds(site, name));

export function plazaPieces(site) {
  return [
    ...drawn(site, "benches").flatMap((spot) => placed(benchPieces(), spot)),
    ...drawn(site, "bins").flatMap(binPieces),
    ...kinds(site, "lamps").flatMap((spot) => lampPieces(spot, site.lampLook)),
    ...kinds(site, "treeRings").flatMap(treeRingPieces),
    ...kinds(site, "studs").flatMap(studPieces),
    ...kinds(site, "posts").flatMap(postPieces),
  ];
}

export function plazaPoints(site) {
  return [...kinds(site, "benches").map(({ at }) => at), ...kinds(site, "bins"), ...kinds(site, "lamps"), ...kinds(site, "treeRings"), ...kinds(site, "studs"), ...kinds(site, "posts"), ...kinds(site, "pots"), ...kinds(site, "stops"), ...kinds(site, "stepPads").map(({ at }) => at), ...kinds(site, "daises").flatMap(daisRing)];
}

const circle = ([x, z], radius) => ({ x, z, radius });

function benchStops({ at, yaw }) {
  const [reach, radius] = K.bench.stops;
  return [-1, 1].map((side) => circle([at[0] + side * reach * Math.cos(yaw), at[1] - side * reach * Math.sin(yaw)], radius));
}

export function plazaObstacles(gates) {
  return [
    ...gates.benches.flatMap(benchStops),
    ...gates.bins.map((point) => circle(point, K.bin.stop)),
    ...gates.lamps.map((point) => circle(point, K.lamp.stop)),
    ...gates.treeRings.map((point) => circle(point, K.treeRing.stop)),
    ...gates.studs.map((point) => circle(point, K.stud.stop)),
    ...gates.posts.map((point) => circle(point, K.post.stop)),
    ...gates.pots.map((point) => circle(point, K.pot.stop)),
    ...gates.stops.map((point) => circle(point, K.stopRadius)),
    ...gates.edgeStops.flatMap((line) => pointsAlong(line, K.edge.every).map((point) => circle(point, K.edge.radius))),
  ];
}

export const plazaGlows = (gates) => gates.lamps.map(([x, z]) => ({ x, y: K.lamp.height - K.lamp.glow[1], z, share: 1 }));
