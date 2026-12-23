// 規則見 docs/技術規範.md 第 9 節第 199 條：草坪零件的形體（外觀與碰撞讀同一份 lawnParkSiteConfig.js）。
import { beam, box, metricGrid, piece, posed, post } from "../city/landmarkParts.js";
import { pointsAlong, segmentsOf } from "../city/planMath.js";
import { metricShape } from "./courtSurface.js";
import { PARK, PLAZA_BEDS } from "./lawnParkSiteConfig.js";

const closed = (ring) => [...ring, ring[0]];
const spotOn = ([x, z], radius, angle) => [x + Math.cos(angle) * radius, z + Math.sin(angle) * radius];
const anglesOf = ({ from, to }) => {
  const count = Math.max(2, Math.round((to - from) / PARK.seat.step));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
};

export const seatLine = (seat) => anglesOf(seat).map((angle) => spotOn(seat.at, seat.radius, angle));

const curveWall = (look, seat, radius, [low, high], outward) => {
  const row = (y) => anglesOf(seat).map((angle) => {
    const [x, z] = spotOn(seat.at, radius, angle);
    return [x, y, z];
  });
  const middle = (seat.from + seat.to) / 2;
  return metricGrid(look, [row(low), row(high)], [Math.cos(middle) * outward, 0, Math.sin(middle) * outward]);
};

function seatTop(look, seat, inner, outer, y) {
  const row = (radius) => anglesOf(seat).map((angle) => {
    const [x, z] = spotOn(seat.at, radius, angle);
    return [x, y, z];
  });
  return metricGrid(look, [row(inner), row(outer)], [0, 1, 0]);
}

function seatPieces(seat) {
  const { look, width, height, courses, groove } = PARK.seat;
  const [inner, outer] = [seat.radius - width / 2, seat.radius + width / 2];
  const course = height / courses;
  const layers = Array.from({ length: courses }, (_, index) => {
    const back = index % 2 === 1 ? groove : 0;
    const span = [index * course, (index + 1) * course];
    return [curveWall(look, seat, outer - back, span, 1), curveWall(look, seat, inner + back, span, -1)];
  }).flat();
  const ends = [seat.from, seat.to].map((angle) => {
    const [a, b] = [spotOn(seat.at, inner, angle), spotOn(seat.at, outer, angle)];
    return beam(look, [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [0.04, height]);
  });
  return [...layers, seatTop(look, seat, inner, outer, height), ...ends];
}

function slabPieces({ line, size: [wide, deep], every, look = PARK.slab.look }) {
  const { thick } = PARK.slab;
  return segmentsOf(line).flatMap(([a, b]) => {
    const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
    return pointsAlong([a, b], every).map(([x, z]) => posed(box(look, [wide, thick, deep], [0, 0, 0]), { yaw, at: [x, 0, z] }));
  });
}

function circlePieces() {
  const { at: [x, z], radius, thick, sides, look } = PARK.circle;
  return [post(look, radius, thick, [x, 0, z], sides)];
}

const wallOn = ([a, b], { look, width, height }, base = 0) => beam(look, [a[0], base + height / 2, a[1]], [b[0], base + height / 2, b[1]], [width, height]);

export const roseRing = () => [...PARK.rose.curve, [PARK.rose.west, PARK.rose.curve.at(-1)[1]]];

function rosePieces() {
  const { curve, kerb, soil } = PARK.rose;
  return [...segmentsOf(curve).map((leg) => wallOn(leg, kerb)), piece(soil.look, metricShape(roseRing(), soil.lift, 1))];
}

function benchPieces({ at: [x, z], yaw }) {
  const { size: [length, thick, depth], top, foot, inset, look } = PARK.bench;
  const feet = [-1, 1].map((side) => box(look, [foot[0], top - thick, foot[1]], [side * (length / 2 - inset), 0, 0]));
  return [box(look, [length, thick, depth], [0, top - thick, 0]), ...feet].map((item) => posed(item, { yaw, at: [x, 0, z] }));
}

const curbPieces = () => PARK.curbs.flatMap((ring) => segmentsOf(closed(ring)).map((leg) => wallOn(leg, PARK.curb)));

export const parkPieces = () => [...curbPieces(), ...PARK.seats.flatMap(seatPieces), ...PARK.slabs.flatMap(slabPieces), ...circlePieces(), ...rosePieces(), ...PARK.benches.flatMap(benchPieces)];

const potRing = ([x, z]) => {
  const half = PLAZA_BEDS.pot.size / 2;
  return [[x - half, z - half], [x + half, z - half], [x + half, z + half], [x - half, z + half]];
};

function brickRing(ring, height, look, top) {
  const { wall, cap } = PLAZA_BEDS;
  const legs = segmentsOf(closed(ring));
  const rim = { look: cap.look, width: wall.width + cap.over * 2, height: cap.height };
  return [...legs.map((leg) => wallOn(leg, { ...wall, height })), ...legs.map((leg) => wallOn(leg, rim, height)), piece(look, metricShape(ring, top, 1))];
}

export const plazaBedPieces = () => [
  ...PLAZA_BEDS.beds.flatMap(({ ring, look }) => brickRing(ring, PLAZA_BEDS.wall.height, look, PLAZA_BEDS.top)),
  ...PLAZA_BEDS.pots.flatMap((spot) => brickRing(potRing(spot), PLAZA_BEDS.pot.height, "trodden", PLAZA_BEDS.pot.height - 0.04)),
];

export const potSolids = () => PLAZA_BEDS.pots.map(potRing);
