import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { beam, box, metricGrid, piece, posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { LENGTH, lightRail, outwardAt, pairs, point, range, reachAt, shelf, skirt, slabOf, spot, strip } from "./coastGlassCurve.js";
import { COAST_GLASS_HALL as HALL } from "./coastGlassHallConfig.js";
import { glassWingPieces } from "./coastGlassWing.js";
import { shadedBy, weatherAt } from "./coastWeather.js";

export { railPanel } from "./railPanel.js";

const LOW = QUALITY.id === "low";
const TS = range(0, LENGTH, LOW ? HALL.step * 2 : HALL.step);
const mid = ([a, b]) => (a + b) / 2;
const outward = (t) => {
  const [x, z] = outwardAt(t);
  return [x, 0, z];
};
const between = (from, to) => [from, ...TS.filter((t) => t > from + 0.2 && t < to - 0.2), to];

const stained = (item, top) => (LOW ? item : shadedBy(item, (x, y, z) => weatherAt((x - z) * 1.3, y, { top })));
const bandPieces = (y) => slabOf(HALL.band.material, TS, [-0.3, HALL.band.out], y).map((item) => stained(item, y[1]));

function plateOf(material, ring, y) {
  const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
  return piece(material, new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2).translate(0, y, 0));
}

function backWalls() {
  const ring = [spot(LENGTH), ...HALL.back, spot(0)];
  return pairs(ring).map(([a, b], index) => metricGrid(index === 0 ? HALL.nook.wall : "bandWhite", [0, HALL.bands[2][1]].map((y) => [[a[0], y, a[1]], [b[0], y, b[1]]]), [mid([a[0], b[0]]) - HALL.middle[0], 0, mid([a[1], b[1]]) - HALL.middle[1]]));
}

function nookPieces() {
  const { wall, slab, out, units, size, lift, pile, post: pillar } = HALL.nook;
  const [a, b] = [spot(LENGTH), HALL.back[0]];
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0]);
  const floors = [HALL.deck.top, ...HALL.bands.map(([, high]) => high)];
  const slabs = floors.map((y) => box(wall, [long, slab, out], [long / 2, y - slab, out / 2]));
  const coolers = floors.slice(0, -1).flatMap((y) => units.flatMap((along) => [0, 1].map((row) => box("coolerWhite", size, [along, y + lift + row * pile, size[2] / 2 + 0.05]))));
  const column = box(wall, [pillar.size, floors.at(-1), pillar.size], [pillar.at, 0, out]);
  return [...slabs, ...(LOW ? [] : coolers), column].map((item) => posed(item, { yaw, at: [a[0], 0, a[1]] }));
}

const paneOf = (row, index) => HALL.panes[Math.floor(hash(row * 31 + index, 17) * HALL.panes.length)];

function glassRow({ y, from, to }, row) {
  const { mullion, rails } = HALL;
  const end = to ?? LENGTH;
  const ts = range(from, end, HALL.step);
  const levels = LOW ? y : [y[0], ...rails.shares.map((share) => y[0] + (y[1] - y[0]) * share), y[1]];
  const cells = pairs(ts).flatMap(([a, b], index) => pairs(levels).map(([low, high], part) => metricGrid(paneOf(row + part * 3, index), [low, high].map((v) => [point(a, 0, v), point(b, 0, v)]), outward((a + b) / 2))));
  const bars = ts.filter((_, index) => !LOW || index % 2 === 0).map((t) => beam(mullion.material, point(t, -0.02, mid(y)), point(t, mullion.out, mid(y)), [mullion.width, y[1] - y[0]]));
  const lines = LOW ? [] : levels.slice(1, -1).flatMap((level) => skirt(mullion.material, ts, rails.out, [level - rails.thick / 2, level + rails.thick / 2]));
  return [...cells, ...bars, ...lines];
}

const railingOn = (ts, out, y) => pairs(ts).flatMap(([a, b]) => lightRail(point(a, reachAt(out, a) - 0.08, y), point(b, reachAt(out, b) - 0.08, y), HALL.railing));

function balconies() {
  const { out, thick, spots, material } = HALL.balcony;
  return spots.flatMap(({ from, to, y }) => {
    const ts = range(from, to, HALL.step / 2);
    return [
      ...slabOf(material, ts, [0, out], [y - thick, y]),
      ...railingOn(range(from, to, HALL.step), out, y),
      ...[from, to].flatMap((t) => [...lightRail(point(t, 0, y), point(t, out - 0.08, y), HALL.railing), beam(material, point(t, 0, y - thick / 2), point(t, out, y - thick / 2), [0.06, thick])]),
    ];
  });
}

function porchPieces() {
  const { porch, deck, bands } = HALL;
  const y = [deck.top, bands[0][0]];
  return [
    ...porch.ends.flatMap(([from, to]) => {
      const ts = between(from, to ?? LENGTH);
      return [...skirt(porch.material, ts, -porch.back, y), shelf(porch.material, ts, [-porch.back, 0], y[1], -1), shelf(deck.material, ts, [-porch.back, 0], y[0], 1)];
    }),
    ...porch.columns.map((t) => post(HALL.band.material, porch.radius, y[1] - y[0], point(t, -0.3, y[0]), LOW ? 6 : 12)),
  ];
}

const deckPieces = () => [...slabOf(HALL.deck.material, TS, [-0.4, HALL.deck.out], [HALL.deck.top - HALL.deck.thick, HALL.deck.top]).map((item) => stained(item, HALL.deck.top)), ...railingOn(range(0, LENGTH, HALL.step * 2), HALL.deck.out, HALL.deck.top)];

function basePieces() {
  const { base: { grey, cream, windows }, deck } = HALL;
  const under = [0, deck.top - deck.thick];
  const inset = (by) => deck.out.map(([t, out]) => [t, out - by]);
  const wall = (part, ts) => skirt(part.material, ts, inset(part.inset), under).map((item) => stained(item, under[1]));
  const opening = ({ from, to, y }) => {
    const ts = range(from, to, 1);
    const reach = (t, more) => reachAt(deck.out, t) + (from < cream.to ? -cream.inset : -grey.inset) + more;
    const lines = LOW ? [] : [y[0], y[0] + (y[1] - y[0]) * 0.66, y[1]];
    return [
      ...pairs(ts).map(([a, b]) => metricGrid("glassAquaDeep", y.map((v) => [point(a, reach(a, 0.02), v), point(b, reach(b, 0.02), v)]), outward((a + b) / 2))),
      ...ts.map((t) => beam("bandWhite", point(t, reach(t, 0), mid(y)), point(t, reach(t, 0.09), mid(y)), [0.09, y[1] - y[0] + 0.1])),
      ...lines.flatMap((v) => pairs(ts).map(([a, b]) => beam("bandWhite", point(a, reach(a, 0.05), v), point(b, reach(b, 0.05), v), [0.09, 0.08]))),
    ];
  };
  return [...wall(cream, between(0, cream.to)), ...wall(grey, between(grey.from, LENGTH)), ...windows.flatMap(opening)];
}

function stairPieces() {
  const { from, to, top, foot, width, gap, guard, thick, material } = HALL.stair;
  const ts = range(from, to, 1);
  const level = (t) => top + ((foot - top) * (t - from)) / (to - from);
  const wall = (shift) => pairs(ts).map(([a, b]) => beam(material, point(a, reachAt(HALL.deck.out, a) + shift, level(a) + guard / 2 - 0.35), point(b, reachAt(HALL.deck.out, b) + shift, level(b) + guard / 2 - 0.35), [thick, guard + 0.5]));
  const steps = pairs(ts).map(([a, b]) => beam(material, point(a, reachAt(HALL.deck.out, a) + gap, level(a)), point(b, reachAt(HALL.deck.out, b) + gap, level(b)), [width, 0.3]));
  return [...wall(gap - width / 2), ...wall(gap + width / 2), ...steps];
}

const roadBlock = (material, [s0, s1], [y0, y1], [o0, o1]) => box(material, [s1 - s0, y1 - y0, o1 - o0], [90 - (s0 + s1) / 2, y0, (o0 + o1) / 2 - 33]);
function grandStair() {
  const { s, o, y, steps, landing, material, side, rail, stringer, bank } = HALL.grand;
  const count = LOW ? steps / 2 : steps;
  const treads = range(s[0], s[1], (s[1] - s[0]) / count);
  const level = (at) => y[0] + ((y[1] - y[0]) * (at - s[0])) / (s[1] - s[0]);
  const edge = (at, lift, across) => [90 - at, level(at) + lift, across - 33];
  const cheek = (across) => metricGrid(material, [s.map((at) => edge(at, -stringer, across)), s.map((at) => edge(at, 0.12, across))], [0, 0, -1]);
  const slope = metricGrid(bank.material, [s.map((at) => [90 - at, bank.base, bank.foot - 33]), s.map((at) => edge(at, -stringer * 0.6, o[0] - 0.04))], [0, 1, -1]);
  return [
    ...pairs(treads).map(([a, b]) => roadBlock(material, [a, b], [0, level(b)], o)),
    roadBlock(side, [s[1], landing], [0, y[1]], o),
    stained(cheek(o[0] - 0.02), y[1]),
    slope,
    ...[o[0], mid(o)].map((across) => beam("bandWhite", edge(s[0], rail, across), edge(s[1], rail, across), [0.07, 0.07])),
    ...range(s[0], s[1], LOW ? 4.8 : 1.6).map((at) => box("bandWhite", [0.06, rail, 0.06], edge(at, 0, o[0]))),
    ...lightRail([90 - s[1], y[1], o[0] - 33], [90 - landing, y[1], o[0] - 33], HALL.railing),
  ];
}

function roofPieces() {
  const { roof, bands } = HALL;
  const floor = bands[2][1];
  const { posts, core } = roof;
  const ring = [...TS.map((t) => spot(t, reachAt(roof.out, t))), ...HALL.back];
  const doors = range(1.5, LENGTH - 1.5, core.door.every).map((t) => strip(core.door.material, [t - core.door.wide / 2, t + core.door.wide / 2], -core.inset + 0.03, core.door.y));
  return [
    plateOf(roof.material, ring, roof.y + roof.thick),
    plateOf(HALL.deck.material, [...TS.map((t) => spot(t)), ...HALL.back], floor - 0.02),
    shelf(roof.soffit, TS, [-core.inset, roof.out], roof.y, -1),
    ...skirt(roof.material, TS, roof.out, [roof.y, roof.y + roof.thick]).map((item) => stained(item, roof.y + roof.thick)),
    ...skirt(core.material, TS, -core.inset, [floor, roof.y]),
    ...(LOW ? [] : doors),
    ...range(2, LENGTH - 1, posts.every).map((t) => post(roof.material, posts.radius, roof.y - floor, point(t, -posts.inset, floor), LOW ? 6 : 12)),
    ...railingOn(range(0, LENGTH, HALL.step * 2), 0.1, floor),
  ];
}

function finPieces() {
  const { fin } = HALL;
  const [near, far] = [point(0, fin.out, mid(fin.y)), point(0, -fin.deep, mid(fin.y))];
  return [beam(fin.material, near, far, [fin.thick, fin.y[1] - fin.y[0]])];
}

const lampPieces = () => HALL.lamps.spots.flatMap(([s, o, y]) => {
  const { height, radius, globe, material } = HALL.lamps;
  return [post(material, radius, height, [90 - s, y, o - 33], 8, radius * 0.7), post("hallGlobe", globe * 0.7, globe * 2, [90 - s, y + height, o - 33], 8, globe)];
});

export function coastGlassHallPieces() {
  return [...HALL.glass.flatMap(glassRow), ...HALL.bands.flatMap(bandPieces), ...backWalls(), ...nookPieces(), ...balconies(), ...porchPieces(), ...deckPieces(), ...basePieces(), ...stairPieces(), ...grandStair(), ...roofPieces(), ...finPieces(), ...lampPieces(), ...glassWingPieces()];
}
