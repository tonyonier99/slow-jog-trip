import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { beam, box, metricGrid, piece, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { metricPlane } from "./chainLink.js";
import { COAST_GLASS_HALL as HALL } from "./coastGlassHallConfig.js";
import { shadedBy, weatherAt } from "./coastWeather.js";

const LOW = QUALITY.id === "low";
const { curve } = HALL;
const LENGTH = curve.straight + curve.round;
const turnOf = (t) => curve.heading + Math.max(0, t - curve.straight) / curve.radius;
const range = (from, to, step) => {
  const count = Math.max(1, Math.round((to - from) / step));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
};
const pairs = (list) => list.slice(1).map((next, index) => [list[index], next]);

function spot(t, out = 0) {
  const [from, to] = [curve.heading, turnOf(t)];
  const run = Math.min(t, curve.straight);
  const x = -Math.cos(from) * run - (Math.sin(to) - Math.sin(from)) * curve.radius;
  const z = Math.sin(from) * run - (Math.cos(to) - Math.cos(from)) * curve.radius;
  return [x - Math.sin(to) * out, z - Math.cos(to) * out];
}

const outward = (t) => [-Math.sin(turnOf(t)), 0, -Math.cos(turnOf(t))];
const facingOf = (ts) => ts.map(outward).reduce((sum, item) => sum.map((value, axis) => value + item[axis]));
const point = (t, out, y) => {
  const [x, z] = spot(t, out);
  return [x, y, z];
};
const TS = range(0, LENGTH, LOW ? curve.step * 2 : curve.step);
const TS_FINE = range(0, LENGTH, curve.step / 2);

function strip(material, ts, out, [low, high]) {
  return metricGrid(material, [ts.map((t) => point(t, out, low)), ts.map((t) => point(t, out, high))], facingOf(ts));
}

function shelf(material, ts, [near, far], y, facing) {
  return metricGrid(material, [ts.map((t) => point(t, near, y)), ts.map((t) => point(t, far, y))], [0, facing, 0]);
}

const curvedSlab = (material, ts, [near, far], [low, high]) => [strip(material, ts, far, [low, high]), shelf(material, ts, [near, far], high, 1), shelf(material, ts, [near, far], low, -1)];

const stained = (ts, out, [low, high]) => shadedBy(metricGrid(HALL.band.material, [low, (low + high) / 2, high].map((y) => ts.map((t) => point(t, out, y))), facingOf(ts)), (x, y, z) => weatherAt(Math.hypot(x, z) * 1.7, y, { top: high }));
const bandPieces = (range) => (LOW ? curvedSlab(HALL.band.material, TS, [-0.3, HALL.band.out], range) : [stained(TS_FINE, HALL.band.out, range), ...curvedSlab(HALL.band.material, TS, [-0.3, HALL.band.out], range).slice(1)]);

const outline = (out = 0) => [...TS.map((t) => spot(t, out)), ...HALL.back];

function plateOf(material, ring, y) {
  const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
  return piece(material, new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2).translate(0, y, 0));
}

function backWalls() {
  const ring = [spot(LENGTH), ...HALL.back];
  const centre = [-8, -4];
  return pairs(ring).map(([a, b]) => {
    const out = [(a[0] + b[0]) / 2 - centre[0], 0, (a[1] + b[1]) / 2 - centre[1]];
    return metricGrid("white", [[[a[0], 0, a[1]], [b[0], 0, b[1]]], [[a[0], HALL.bands[2][1], a[1]], [b[0], HALL.bands[2][1], b[1]]]], out);
  });
}

const paneOf = (row, index) => HALL.panes[Math.floor(hash(row * 31 + index, 17) * HALL.panes.length)];

function glassRow({ y, from }, row) {
  const { mullion, rails } = HALL;
  const ts = range(from, LENGTH, curve.step);
  const levels = LOW ? y : [y[0], ...rails.shares.map((share) => y[0] + (y[1] - y[0]) * share), y[1]];
  const cells = pairs(ts).flatMap(([a, b], index) => pairs(levels).map(([low, high], part) => metricGrid(paneOf(row + part * 3, index), [[point(a, 0, low), point(b, 0, low)], [point(a, 0, high), point(b, 0, high)]], outward((a + b) / 2))));
  const bars = ts.filter((_, index) => !LOW || index % 2 === 0).map((t) => beam(mullion.material, point(t, -0.02, (y[0] + y[1]) / 2), point(t, mullion.out, (y[0] + y[1]) / 2), [mullion.width, y[1] - y[0]]));
  const lines = LOW ? [] : rails.shares.map((share) => y[0] + (y[1] - y[0]) * share).map((level) => strip(mullion.material, TS.filter((t) => t >= from - 0.01), rails.out, [level - rails.thick / 2, level + rails.thick / 2]));
  return [...cells, ...bars, ...lines];
}

function railingOn(ts, out, y) {
  const { height, bar, material, bars } = HALL.railing;
  return pairs(ts).flatMap(([a, b]) => {
    const [p, q] = [point(a, out, y), point(b, out, y)];
    return railPanel(p, q, { height, bar, material, bars });
  });
}

export function railPanel(p, q, { height, bar, material, bars }) {
  const run = Math.hypot(q[0] - p[0], q[2] - p[2]);
  const yaw = Math.atan2(-(q[2] - p[2]), q[0] - p[0]);
  const plane = metricPlane(run, height).rotateY(yaw).translate((p[0] + q[0]) / 2, p[1] + height / 2, (p[2] + q[2]) / 2);
  return [piece(bars, plane), beam(material, [p[0], p[1] + height, p[2]], [q[0], q[1] + height, q[2]], [bar, bar])];
}

function balconies() {
  const { out, thick, spots, material } = HALL.balcony;
  return spots.flatMap(({ from, to, y }) => {
    const ts = range(from, to, curve.step / 2);
    return [
      ...curvedSlab(material, ts, [0, out], [y - thick, y]),
      ...railingOn(range(from, to, curve.step), out - 0.06, y),
      ...[from, to].flatMap((t) => railPanel(point(t, 0, y), point(t, out - 0.06, y), HALL.railing)),
    ];
  });
}

function deckPieces() {
  const { deck, porch } = HALL;
  const long = pairs(range(0, LENGTH, curve.radius / 4)).flat().filter((t, index, list) => index === 0 || t !== list[index - 1]);
  return [
    ...curvedSlab(deck.material, TS, [-0.4, deck.out], [deck.top - deck.thick, deck.top]),
    ...railingOn(long, deck.out - 0.08, deck.top),
    strip(porch.material, TS.filter((t) => t <= porch.to + 0.5), -porch.back, [deck.top, HALL.bands[0][0]]),
    shelf(porch.material, TS.filter((t) => t <= porch.to + 0.5), [-porch.back, 0], HALL.bands[0][0], -1),
  ];
}

function basePieces() {
  const { base, deck } = HALL;
  const split = base.cream.to;
  const under = [0, deck.top - deck.thick];
  const cream = TS.filter((t) => t <= split + 0.1);
  const rest = [cream.at(-1), ...TS.filter((t) => t > split + 0.1)];
  const opening = ({ from, to, y }) => {
    const ts = range(from, to, 1.4);
    return [...pairs(ts).map(([a, b], index) => strip(paneOf(9, index), [a, b], -base.inset + 0.05, y)), ...ts.map((t) => beam("white", point(t, -base.inset, (y[0] + y[1]) / 2), point(t, -base.inset + 0.12, (y[0] + y[1]) / 2), [0.1, y[1] - y[0] + 0.12]))];
  };
  return [strip(base.cream.material, cream, -base.inset, under), strip(base.material, rest, -base.inset, under), ...opening(base.window), ...opening({ ...base.door })];
}

function stairPieces() {
  const { stair, ramp, deck, railing } = HALL;
  const middle = (from, to, share) => from + (to - from) * share;
  const top = [stair.from, deck.top - 0.1];
  const foot = [stair.to, stair.foot];
  const side = (out) => beam(stair.material, point(top[0], out, top[1] + stair.parapet / 2 - 0.3), point(foot[0], out, foot[1] + stair.parapet / 2 - 0.3), [0.16, stair.parapet + 0.5]);
  const walk = beam(stair.material, point(top[0], stair.out, top[1]), point(foot[0], stair.out, foot[1]), [stair.width, stair.thick]);
  const ends = [0, 0.5, 1].map((share) => [middle(ramp.from, ramp.to, share), middle(ramp.low, ramp.high, share)]);
  const flights = pairs(ends).flatMap(([a, b]) => [
    beam(ramp.curb, point(a[0], ramp.out, a[1]), point(b[0], ramp.out, b[1]), [ramp.width, ramp.thick]),
    ...pickets([a, b], ramp.out + ramp.width / 2, railing.height),
    metricGrid(stair.material, [[point(a[0], ramp.out + ramp.width / 2, 0), point(b[0], ramp.out + ramp.width / 2, 0)], [point(a[0], ramp.out + ramp.width / 2, a[1]), point(b[0], ramp.out + ramp.width / 2, b[1])]], outward(a[0])),
  ]);
  return [walk, side(stair.out - stair.width / 2), side(stair.out + stair.width / 2), ...flights];
}

function pickets([a, b], out, height) {
  const count = LOW ? 6 : 26;
  const spots = Array.from({ length: count + 1 }, (_, index) => index / count).map((share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share]);
  const [p, q] = [point(a[0], out, a[1] + height), point(b[0], out, b[1] + height)];
  return [beam("white", p, q, [0.08, 0.08]), ...spots.map(([t, y]) => box("white", [0.05, height, 0.05], point(t, out, y)))];
}

function roofPieces() {
  const { roof, bands, railing } = HALL;
  const floor = bands[2][1];
  const ring = outline(roof.out);
  const posts = range(1.2, LENGTH - 1, roof.posts.every);
  const ribs = range(0.6, LENGTH - 0.4, roof.beams.every);
  const under = roof.y - roof.beams.size[1] / 2;
  return [
    plateOf(roof.material, ring, roof.y + roof.thick),
    ...curvedSlab(roof.soffit, TS, [-roof.core.inset, roof.out], [roof.y, roof.y + 0.02]),
    strip(roof.material, TS, roof.out, [roof.y, roof.y + roof.thick]),
    strip(roof.core.material, TS, -roof.core.inset, [floor, roof.y]),
    plateOf("hallSoffit", outline(0), floor),
    ...posts.map((t) => post(roof.material, roof.posts.radius, roof.y - floor, point(t, -roof.posts.inset, floor), 8)),
    ...ribs.map((t) => beam(roof.material, point(t, -roof.core.inset, under), point(t, roof.out - 0.15, under), roof.beams.size)),
    ...railingOn(range(0, LENGTH, curve.radius / 4), -0.1, floor - railing.height * 0.25),
  ];
}

function finPieces() {
  const { fin, deck } = HALL;
  const height = fin.top - deck.top + deck.thick;
  const [near, far] = [spot(0, fin.out), spot(0, -fin.deep)];
  const y = deck.top - deck.thick + height / 2;
  return [beam(fin.material, [near[0], y, near[1]], [far[0], y, far[1]], [fin.thick, height])];
}

function wingStairs() {
  const { stair, floors, material } = HALL.wing;
  const levels = [0, ...floors];
  return pairs(levels).flatMap(([low, high], index) => {
    const flip = index % 2 === 0;
    const [near, far] = [stair.start, stair.start + stair.run];
    const [za, zb] = flip ? [far, near] : [near, far];
    const outer = stair.x + stair.width / 2;
    return [
      beam(material, [stair.x, low, za], [stair.x, high - 0.1, zb], [stair.width, stair.thick]),
      ...[outer, outer - stair.width].map((x) => beam(material, [x, low + 0.55, za], [x, high + 0.45, zb], stair.guard)),
      box(material, [stair.width + 0.7, 0.2, stair.landing], [stair.x - 0.3, high - 0.2, zb + (flip ? -1 : 1) * stair.landing / 2]),
    ];
  });
}

function wingPieces() {
  const { x, z, floors, slab, rail, column, columnEvery, wall, top, material } = HALL.wing;
  const [wide, deep] = [x[1] - x[0], z[1] - z[0]];
  const centre = [(x[0] + x[1]) / 2, (z[0] + z[1]) / 2];
  const columns = range(z[0] + 0.4, z[1] - 0.4, columnEvery);
  return [
    box(wall, [0.3, top, deep], [x[0], 0, centre[1]]),
    ...floors.map((y) => box(material, [wide, slab, deep], [centre[0], y - slab, centre[1]])),
    ...floors.map((y) => box(material, [rail[0], rail[1], deep], [x[1] - rail[0] / 2, y, centre[1]])),
    box(material, [wide + 0.6, slab, deep + 0.6], [centre[0], top - slab, centre[1]]),
    ...columns.map((at) => box(material, [column, top, column], [x[1] - 0.5, 0, at])),
    ...wingStairs(),
  ];
}

function lampPieces() {
  const { spots, height, radius, globe, material } = HALL.lamps;
  return spots.flatMap(([x, z]) => [post(material, radius, height, [x, 0, z], 8, radius * 0.7), post("hallGlobe", globe * 0.7, globe * 2, [x, height, z], 8, globe)]);
}

export function coastGlassHallPieces() {
  const { bands, glass } = HALL;
  return [
    ...glass.flatMap(glassRow),
    ...bands.flatMap(bandPieces),
    ...backWalls(),
    ...balconies(),
    ...deckPieces(),
    ...basePieces(),
    ...stairPieces(),
    ...roofPieces(),
    ...finPieces(),
    ...wingPieces(),
    ...lampPieces(),
  ];
}
