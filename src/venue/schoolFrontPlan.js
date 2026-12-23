import { schoolStreetObstacles } from "./schoolStreetPlan.js";
import { SIDE_GATE_STOPS, SIDE_GATES } from "./schoolSideGateConfig.js";
import { courtStops } from "./schoolCourtConfig.js";
import { bowStops } from "./schoolBowStops.js";
import { flagStops } from "./schoolYard.js";
import { GATE_PILLAR, GATE_POST, GUARD_HUT, PARKED_GATE, SCHOOL_FENCE, SCHOOL_FRONT, SCHOOL_SIGN } from "./schoolFrontConfig.js";
import { corridorSolid, pergolaPosts } from "./coastPergola.js";
import { PERGOLA, PLAZA_LAMP } from "./coastPergolaConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 41、54 條。
const circle = ([x, z], radius) => ({ x, z, radius });

export function hallFrame({ at, toward }) {
  const length = Math.hypot(toward[0] - at[0], toward[1] - at[1]);
  const ux = [(toward[0] - at[0]) / length, (toward[1] - at[1]) / length];
  return { at, length, yaw: Math.atan2(-ux[1], ux[0]), ux, uz: [-ux[1], ux[0]] };
}

export const toWorld = (frame, [x, z]) => [frame.at[0] + x * frame.ux[0] + z * frame.uz[0], frame.at[1] + x * frame.ux[1] + z * frame.uz[1]];

const rectRing = (frame, [x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((point) => toWorld(frame, point));

export function hallSolids(hall) {
  const frame = hallFrame(hall);
  // 見 docs/技術規範.md 第 9 節第 171 條「第三輪」：外框不是長方形的樓自己列碰撞圈（區域座標）。
  if (hall.solids) return hall.solids.map((ring) => ring.map((point) => toWorld(frame, point)));
  if (hall.kind !== "pool") return [rectRing(frame, [-(hall.front ?? 0), frame.length], [0, hall.depth])];
  return [hall.hall, hall.annex, hall.shed].map(({ x, z }) => rectRing(frame, x, z));
}

function stopsOn([a, b], every = SCHOOL_FENCE.stopEvery, radius = SCHOOL_FENCE.radius) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const count = Math.max(1, Math.ceil(length / every));
  return Array.from({ length: count + 1 }, (_, index) => index / count).map((share) => circle([a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share], radius));
}

export function fenceSegments({ line }) {
  return line.slice(1).map((point, index) => [line[index], point]);
}

export function inward([a, b]) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
}

const shifted = ([a, b], by) => {
  const [nx, nz] = inward([a, b]);
  return [[a[0] + nx * by, a[1] + nz * by], [b[0] + nx * by, b[1] + nz * by]];
};

const fenceDepth = (fence) => (fence.kind === "planter" ? SCHOOL_FENCE.planter.width : 0);

export const fenceStops = (fence) => fenceSegments(fence).flatMap((segment) => [...stopsOn(segment), ...(fenceDepth(fence) > 0 ? stopsOn(shifted(segment, fenceDepth(fence))) : [])]);

export function hedgeRuns(venueId) {
  const school = schoolOf(venueId);
  if (!school) return [];
  // 見 docs/技術規範.md 第 9 節第 171 條：單段圍牆設 hedge: false 就不種綠籬；沒設照種類決定。
  return school.fences.filter((fence) => !SCHOOL_FENCE.bare.includes(fence.kind) && fence.hedge !== false).map((fence) => {
    const inset = fenceDepth(fence) > 0 ? fenceDepth(fence) / 2 : SCHOOL_FENCE.hedge.inset;
    return fenceSegments(fence).map((segment) => shifted(segment, inset)).flatMap(([a, b], index) => (index === 0 ? [a, b] : [b]));
  });
}

const pillarStops = (pillar) => [circle(pillar.at, GATE_PILLAR.radius)];

const parkedStops = ({ from, to }) => stopsOn([from, to], PARKED_GATE.stopEvery, PARKED_GATE.radius);

function hutRing({ at, yaw }) {
  const [width, depth] = GUARD_HUT.size;
  const frame = { at, ux: [Math.cos(yaw), -Math.sin(yaw)], uz: [Math.sin(yaw), Math.cos(yaw)] };
  return rectRing(frame, [-width / 2, width / 2], [-depth / 2, depth / 2]);
}

export const schoolOf = (venueId) => (Object.hasOwn(SCHOOL_FRONT, venueId) ? SCHOOL_FRONT[venueId] : null);

export function schoolSolids(venueId) {
  const school = schoolOf(venueId);
  return school ? [...school.halls.flatMap(hallSolids), ...school.huts.map(hutRing), ...(school.corridors ?? []).map(corridorSolid)] : [];
}

// 規則見 docs/技術規範.md 第 9 節第 143 條（側門、入口雨遮圓柱、中庭大樹等補件的碰撞圓）。
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function sideGateStops(venueId) {
  const { pier, wing, wingShares, planterShares, planterPad } = SIDE_GATE_STOPS;
  return (SIDE_GATES[venueId] ?? []).flatMap((gate) => [
    circle(gate.pier.at, pier),
    ...wingShares.map((t) => circle(lerp(gate.wing.from, gate.wing.to, t), wing)),
    ...planterShares.map((t) => circle(lerp(gate.planter.from, gate.planter.to, t), gate.planter.width / 2 + planterPad)),
  ]);
}

export function schoolObstacles(venueId) {
  const school = schoolOf(venueId);
  return school ? [...(school.stops ?? []).map(({ at, radius }) => circle(at, radius)), ...[...courtStops(venueId), ...bowStops(venueId)].map(({ at, radius }) => circle(at, radius)), ...sideGateStops(venueId), ...school.fences.flatMap(fenceStops), ...school.pillars.flatMap(pillarStops), ...(school.posts ?? []).map((post) => circle(post.at, GATE_POST.radius)), ...school.parked.flatMap(parkedStops), ...(school.signs ?? []).map((sign) => circle(sign.at, SCHOOL_SIGN.radius)), ...(school.pergolas ?? []).flatMap(pergolaPosts).map(([x, , z]) => circle([x, z], PERGOLA.stop)), ...(school.flags ?? []).flatMap(flagStops), ...(school.plazaLamps ?? []).map((at) => circle(at, PLAZA_LAMP.stop)), ...(school.gatePiers ?? []).map(({ at }) => circle(at, SCHOOL_FENCE.gatePier.radius)), ...schoolStreetObstacles(venueId)] : [];
}
