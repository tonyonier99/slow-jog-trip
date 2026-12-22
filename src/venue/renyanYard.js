import { beam, piece, post } from "../city/landmarkParts.js";
import { pointsAlong } from "../city/planMath.js";
import { metricShape } from "./courtSurface.js";
import { DAIS_RISE, YARD, YARD_EDGE, bedRing } from "./renyanYardConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 175 條「第三輪：前廣場」：台階西側的斜坡與欄杆、圓頭綠籬花台、台階東側的圓角灰矮牆與平台上的紅磚高花台。
const { ramp: R, hedgeBed: W, greyBed: G, tier: T } = YARD;
const RAMP_SOUTH = YARD_EDGE + R.width;
const edgesOf = (ring) => ring.map((point, index) => [point, ring[(index + 1) % ring.length]]);
const rise = (x) => DAIS_RISE * Math.min(1, Math.max(0, (x - R.from) / (R.to - R.from)));

function wallRing(ring, { look, height, thick }, base = 0) {
  return edgesOf(ring).map(([a, b]) => beam(look, [a[0], base + height / 2, a[1]], [b[0], base + height / 2, b[1]], [thick, height]));
}

const soilOf = (ring, { look, lift }) => piece(look, metricShape(ring, lift, 1));

function railAlong(points, { look, height, every, post: radius, bar, sides }) {
  const legs = points.slice(1).map((to, index) => [points[index], to]);
  return legs.flatMap(([a, b]) => {
    const stops = [...pointsAlong([[a[0], a[2]], [b[0], b[2]]], every), [b[0], b[2]]];
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const levelAt = ([x, z]) => a[1] + ((b[1] - a[1]) * Math.hypot(x - a[0], z - a[2])) / length;
    const rail = (lift) => beam(look, [a[0], a[1] + lift, a[2]], [b[0], b[1] + lift, b[2]], [bar, bar]);
    return [...stops.map((stop) => post(look, radius, height, [stop[0], levelAt(stop), stop[1]], sides)), rail(height), rail(height * 0.5)];
  });
}

function rampPieces() {
  const mid = YARD_EDGE + R.width / 2;
  const south = RAMP_SOUTH + R.wall / 2;
  const deck = (x0, x1) => beam(R.deckLook, [x0, rise(x0) - 0.06, mid], [x1, rise(x1) - 0.06, mid], [R.width, 0.12]);
  const step = (R.to - R.from) / 5;
  const cuts = Array.from({ length: 5 }, (_, index) => [R.from + index * step, R.from + (index + 1) * step]);
  const wallTop = (x) => rise(x) + 0.12;
  const walls = [...cuts, [R.to, R.end]].flatMap(([x0, x1]) => {
    const high = (wallTop(x0) + wallTop(x1)) / 2;
    return [
      beam(R.wallLook, [x0, high / 2, south], [x1, high / 2, south], [R.wall, high]),
      beam(R.capLook, [x0, wallTop(x0) + R.cap, south], [x1, wallTop(x1) + R.cap, south], [R.wall + 0.06, R.cap * 1.6]),
    ];
  });
  const top = (x) => wallTop(x) + R.cap * 1.6;
  return [deck(R.from, R.to), deck(R.to, R.end), ...walls, ...railAlong([[R.from, top(R.from), south], [R.to, top(R.to), south], [R.end, top(R.end), south]], R.rail)];
}

function tierPieces() {
  const ring = [[T.west, T.north], [T.east, T.north], [T.east, T.south], [T.west, T.south]];
  const high = T.top - DAIS_RISE;
  return [
    ...wallRing(ring, { look: T.wallLook, height: high, thick: T.thick }, DAIS_RISE),
    ...wallRing(ring, { look: T.capLook, height: T.cap, thick: T.thick + 0.08 }, T.top),
    soilOf(ring, T.soil),
    ...railAlong([[T.west, T.top + T.cap, T.south], [T.east, T.top + T.cap, T.south]], { ...R.rail, height: 0.75 }),
  ];
}

export function yardPieces() {
  const [west, east] = [bedRing(W, W.kerb.thick / 2, 1), bedRing(G, G.wall.thick / 2, -1)];
  return [
    ...rampPieces(),
    ...wallRing(west, W.kerb),
    ...wallRing(east, G.wall),
    ...wallRing(east, { look: "granite", height: 0.05, thick: G.wall.thick + 0.06 }, G.wall.height),
    ...tierPieces(),
  ];
}
