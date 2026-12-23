import { trackShape } from "./trackShape.js";
import { hash } from "../city/planMath.js";
import { ATHLETES, TRACK, VENUES } from "./venueConfig.js";
import { SCOREBOARD } from "./standDetailConfig.js";
import { KIT, PALM, STANDS, SURROUNDS } from "./venueKitConfig.js";
import { fieldPropsOf } from "./fieldPropsPlace.js";
import { grabSetOf } from "./grabPlace.js";
import { standStops } from "./standStops.js";
import { FCU_STAND, seatSpans } from "./fcuStandConfig.js";
import { bleacherStops, lideStops } from "./fieldYard.js";
import { movedKit } from "./kitMoves.js";
import { rubberShadeOf, rubberTone } from "./rubberTone.js";
import { landmarkSolids } from "./landmarkFootprint.js";
import { palmSpots } from "./campusGatePlan.js";
import { palmRowSpots } from "./palmRows.js";

const DEG = Math.PI / 180;
const FENCE_STEP = 1;
const FENCE_RADIUS = 0.35;
const NET_RADIUS = 0.45;

const closed = (ring) => [...ring, ring[0]];

const roadOf = (name, kind, line) => ({ class: kind, name: name || null, covered: false, oneway: false, deck: false, lanes: null, line });

export function standDepth(spec) {
  if (spec.style === "terrace") return spec.rows * STANDS.terrace.tread;
  if (spec.style === "campus") return FCU_STAND.depth;
  return spec.rows * STANDS.tread + STANDS[spec.style].back;
}

function placed(track, [u, w], faceDeg, frontIsBack) {
  const [x, z] = track.world(u, w);
  const facing = track.turned(Math.cos(faceDeg * DEG), Math.sin(faceDeg * DEG));
  const yaw = frontIsBack ? Math.atan2(-facing[0], -facing[1]) : Math.atan2(facing[0], facing[1]);
  const spot = (lx, lz) => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
  return { x, z, yaw, spot };
}

function standOf(track, spec) {
  const length = spec.length ?? spec.centre + 2 * spec.wing;
  const place = placed(track, spec.at, spec.faceDeg, true);
  const depth = standDepth(spec);
  return { ...spec, length, depth, x: place.x, z: place.z, yaw: place.yaw, ring: [place.spot(-length / 2, 0), place.spot(length / 2, 0), place.spot(length / 2, depth), place.spot(-length / 2, depth)] };
}

function terraceSpec(venue, track, { from, to, side, rows, color }) {
  const reach = track.radius + track.width + venue.apron.width + venue.apron.band + STANDS.terrace.gap;
  return { style: "terrace", at: [(from + to) / 2, side * reach], faceDeg: side < 0 ? 90 : -90, length: to - from, rows, color };
}

function arcOf(venue, track, { from, to, rows, color, pullIn = 0, back = null }) {
  const { tread, gap, stepMeters } = STANDS.terrace;
  const inner = track.width + venue.apron.width + venue.apron.band + gap - pullIn;
  const count = Math.ceil((to - from) / stepMeters);
  const stations = Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
  const edge = (offset) => stations.map((station) => track.rib(station, offset));
  return { rows, color, back, inner, stations, ring: [...edge(inner), ...edge(inner + rows * tread).reverse()] };
}

const along = (length, step, radius) => Array.from({ length: Math.floor(length / step) + 1 }, (_, index) => [-length / 2 + index * step, 0, radius]);
const pair = (half, radius) => [[-half, 0, radius], [half, 0, radius]];

const FOOTPRINTS = Object.freeze({
  goal: () => [...pair(KIT.goal.width / 2, NET_RADIUS), [-KIT.goal.width / 2, -KIT.goal.depth, NET_RADIUS], [0, -KIT.goal.depth, NET_RADIUS], [KIT.goal.width / 2, -KIT.goal.depth, NET_RADIUS]],
  // 見 docs/技術規範.md 第 9 節第 136 條「走得穿的物件」：小球門整個框（前、中、後三排）都擋，原本只有兩根門柱與後面一點，走得進網子裡。
  smallGoal: () => KIT.smallGoal.rows.flatMap((share) => along(KIT.smallGoal.width, KIT.smallGoal.fill, KIT.smallGoal.radius).map(([lx, , radius]) => [lx, -KIT.smallGoal.depth * share, radius])),
  rugbyPosts: () => pair(KIT.rugbyPosts.gap / 2, KIT.rugbyPosts.radius),
  hurdle: () => pair(KIT.hurdle.width / 2 - 0.15, KIT.hurdle.radius),
  highJump: () => [[0, -KIT.highJump.mat[2] / 2, KIT.highJump.radius]],
  poleVault: () => [[0, -KIT.poleVault.mat[2] / 2, KIT.poleVault.radius]],
  bars: () => Array.from({ length: KIT.bars.heights.length + 1 }, (_, index) => [(index - KIT.bars.heights.length / 2) * KIT.bars.gap, 0, KIT.bars.radius]),
  bench: () => pair(KIT.bench.length / 3, KIT.bench.radius),
  lightPole: () => [[0, 0, KIT.lightPole.radius]],
  scoreboard: () => [-1, 1].map((side) => [side * (SCOREBOARD.width / 2 - SCOREBOARD.legInset), -(SCOREBOARD.depth + SCOREBOARD.leg) / 2, SCOREBOARD.footing.size]),
  flagpole: () => [[0, 0, KIT.flagpole.radius]],
  bleacher: bleacherStops,
  fence: (item) => along(item.length, FENCE_STEP, FENCE_RADIUS),
  cauldron: () => along(KIT.cauldron.base[0] - 4, 2.5, KIT.cauldron.radius * 0.65),
});

function kitOf(venue, track, venueId) {
  const runwayColor = rubberTone(venue.colors.track, rubberShadeOf(venueId, "track"));
  return venue.kit.map((item) => {
    const place = placed(track, item.at, item.faceDeg, false);
    const circles = (FOOTPRINTS[item.kind]?.(item) ?? []).map(([lx, lz, radius]) => {
      const [x, z] = place.spot(lx, lz);
      return { x, z, radius };
    });
    return { ...item, runwayColor, x: place.x, z: place.z, yaw: place.yaw, circles };
  });
}

function spotsOf(venue, track) {
  return venue.people.spots.map((spot) => {
    const { x, z, yaw } = placed(track, spot.at, spot.faceDeg, false);
    return { kind: spot.kind, x, y: 0, z, yaw };
  });
}

function dancersOf(venue, track) {
  const { at, faceDeg, rows, columns, gap } = venue.people.dancers;
  const place = placed(track, at, faceDeg, false);
  return Array.from({ length: rows * columns }, (_, index) => {
    const [x, z] = place.spot((index % columns - (columns - 1) / 2) * gap, -Math.floor(index / columns) * gap);
    return { kind: "dance", x, y: 0, z, yaw: place.yaw };
  });
}

function rowShape(stand) {
  if (stand.style === "terrace") return { ...STANDS.terrace, base: 0 };
  if (stand.style === "campus") return { ...FCU_STAND.seats, base: FCU_STAND.deck };
  return { tread: STANDS.tread, riser: STANDS[stand.style].riser, base: STANDS[stand.style].base };
}

// 見 docs/技術規範.md 第 9 節第 198 條「看台上的人」：逢甲看台只坐兩翼，沿幾段座位排開；其他看台照舊整條。
function seatAcross(stand, share) {
  if (stand.style !== "campus") return (share - 0.5) * (stand.length - 2 * ATHLETES.seat.margin);
  const spans = seatSpans();
  const [left, right] = spans[Math.min(spans.length - 1, Math.floor(share * spans.length))];
  return left + (right - left) * (share * spans.length - Math.floor(share * spans.length));
}

function seatsOf(venue, stands) {
  return Array.from({ length: venue.people.seats }, (_, index) => {
    const stand = stands[Math.floor(hash(index, 31) * stands.length)];
    const { tread, riser, base, front = 0 } = rowShape(stand);
    const row = 1 + Math.floor(hash(index, 37) * (stand.rows - 1));
    const across = seatAcross(stand, hash(index, 41));
    const lz = front + row * tread - ATHLETES.seat.in;
    return {
      kind: hash(index, 43) < 0.35 ? "sitTalk" : "sit",
      x: stand.x + across * Math.cos(stand.yaw) + lz * Math.sin(stand.yaw),
      y: base + row * riser,
      z: stand.z - across * Math.sin(stand.yaw) + lz * Math.cos(stand.yaw),
      yaw: stand.yaw + Math.PI,
    };
  });
}

export function layoutOf(venueId) {
  if (!Object.hasOwn(VENUES, venueId)) throw new Error(`沒有「${venueId}」這個場地的設定`);
  const venue = VENUES[venueId];
  const track = trackShape(venue.track);
  const stands = [...venue.stands, ...(venue.terraces ?? []).map((spec) => terraceSpec(venue, track, spec))].map((spec) => standOf(track, spec));
  const arcs = (venue.arcs ?? []).map((spec) => arcOf(venue, track, spec));
  const kit = kitOf({ ...venue, kit: movedKit(venueId, venue.kit) }, track, venueId);
  const rows = palmRowSpots(venueId);
  const planted = (list) => (list ?? []).map(([u, w, scale]) => [...track.world(u, w), ...(scale ? [scale] : [])]);
  const palms = [...planted(venue.palms), ...palmSpots(venueId), ...rows.fan];
  const coconuts = [...planted(venue.coconuts), ...rows.coconut];
  const props = fieldPropsOf(venueId, track);
  const things = grabSetOf(venueId, track);
  const shelves = things.shelves.flatMap((shelf) => shelf.circles);
  const standing = [...spotsOf(venue, track), ...dancersOf(venue, track)];
  return Object.freeze({
    venue,
    track,
    stands,
    arcs,
    kit,
    palms,
    coconuts,
    props,
    things,
    spots: [...standing, ...seatsOf(venue, stands)],
    shuttles: venue.people.shuttles.map(({ from, to }) => ({ from: track.world(...from), to: track.world(...to) })),
    solids: [...[...stands, ...arcs].map((item) => item.ring), ...stands.flatMap(standStops), ...(venue.lide ? lideStops() : [])],
    fixtures: [...kit.flatMap((item) => item.circles.map((circle) => ({ ...circle, kind: item.kind }))), ...[...palms, ...coconuts].map(([x, z]) => ({ x, z, radius: PALM.radius, kind: "palm" })), ...props.flatMap((item) => item.circles), ...shelves],
    glows: kit.filter((item) => item.kind === "lightPole").map(({ x, z, height }) => ({ x, z, y: height ?? KIT.lightPole.height, share: KIT.lightPole.glowShare })),
    obstacles: [...kit.flatMap((item) => item.circles), ...[...palms, ...coconuts].map(([x, z]) => ({ x, z, radius: PALM.radius })), ...props.flatMap((item) => item.circles), ...shelves, ...standing.map(({ x, z }) => ({ x, z, radius: ATHLETES.body }))],
    roads: venue.surroundings.loops.map(({ name, offset, kind }) => roadOf(name, kind, closed(track.ring(offset, TRACK.stepMeters * 2)))),
  });
}

export const surroundSolids = (plan) => [...plan.landmarks.flatMap(landmarkSolids), ...plan.pools.map((item) => item.ring)];

export function wallStops(plan) {
  return plan.walls.flatMap(({ kind, line }) => {
    const { radius, step } = kind === "wall" ? SURROUNDS.wall : SURROUNDS.fence;
    return line.slice(1).flatMap((to, index) => {
      const from = line[index];
      const count = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / step));
      return Array.from({ length: count + 1 }, (_, at) => ({ x: from[0] + ((to[0] - from[0]) * at) / count, z: from[1] + ((to[1] - from[1]) * at) / count, radius }));
    });
  });
}

export function startOf(layout, lane = layout.venue.start.lane) {
  const { x, z, yaw } = layout.track.at((lane - 0.5) * layout.track.laneWidth, layout.venue.start.along);
  return { x, z, yaw };
}

const lanesFrom = (first, lanes) => Array.from({ length: lanes * 2 }, (_, index) => first + (index % 2 === 1 ? 1 : -1) * Math.ceil(index / 2)).filter((lane) => lane >= 1 && lane <= lanes);

export function freeStartOf(layout, taken) {
  const spots = lanesFrom(layout.venue.start.lane, layout.track.lanes).map((lane) => startOf(layout, lane));
  return spots.find((spot) => taken.every((other) => Math.hypot(other.x - spot.x, other.z - spot.z) > TRACK.startClear)) ?? spots[0];
}
