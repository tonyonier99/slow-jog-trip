import { insideRing, pointsAlong, ringCenter } from "../city/planMath.js";
import { BOLLARD, BOOTH_STYLES, CAMPUS_GATES, GATE_STOPS, GUARD_DRUM, PYLON, SITE_KINDS, SLIDING_GATE } from "./campusGateConfig.js";
import { groundGlows, groundObstacles, groundPads, groundSolids, hedgeRuns } from "./campusGroundsPlan.js";
import { schoolObstacles, schoolSolids } from "./schoolFrontPlan.js";

// 規則見 docs/技術規範.md 第 9 節第 35、37 條。
const NONE = Object.freeze({ replaces: Object.freeze([]), noInfill: Object.freeze([]), palms: null, sites: Object.freeze([]) });
const INFILL_USE = "infill";

const venueGates = (venueId) => (Object.hasOwn(CAMPUS_GATES, venueId) ? CAMPUS_GATES[venueId] : NONE);

export const sitesOf = (venueId) => venueGates(venueId).sites;

export function gatesOf(venueId) {
  const gates = venueGates(venueId);
  return { ...gates, ...Object.fromEntries(SITE_KINDS.map((kind) => [kind, gates.sites.flatMap((site) => site[kind])])) };
}

export function toWorld({ at, yaw }, [x, z]) {
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  return [at[0] + x * cos + z * sin, at[1] - x * sin + z * cos];
}

const rect = (spot, [x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((point) => toWorld(spot, point));

const disc = ([cx, cz], radius, sides) => Array.from({ length: sides }, (_, index) => (index / sides) * 2 * Math.PI).map((angle) => [cx + Math.sin(angle) * radius, cz + Math.cos(angle) * radius]);

function pylonRings(spot) {
  const [width, depth] = PYLON.base;
  const grow = PYLON.plinth.grow;
  const { length, thick, back } = PYLON.wing;
  const near = -width / 2 - grow;
  return [rect(spot, [near, width / 2 + grow], [-depth / 2 - grow, depth / 2 + grow]), rect(spot, [near - length, near], [-thick / 2 - back, thick / 2 - back])];
}

const drumRing = (spot) => disc(spot.at, GUARD_DRUM.radius + GUARD_DRUM.cap.out, GATE_STOPS.drumSides);

function boothRing(spot) {
  const [width, depth] = BOOTH_STYLES[spot.style ?? "north"].size;
  return rect(spot, [-width / 2, width / 2], [-depth / 2, depth / 2]);
}

export function canopyColumns(spot) {
  const { size, shift, columnIn } = GUARD_DRUM.canopy;
  const x = shift[0] - size[0] / 2 + columnIn;
  return [-1, 1].map((side) => toWorld(spot, [x, shift[1] + side * (size[2] / 2 - columnIn)]));
}

export function bollardSpots({ from, to, count }) {
  return Array.from({ length: count }, (_, index) => {
    const share = count > 1 ? index / (count - 1) : 0;
    return [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
  });
}

export function palmSpots(venueId) {
  const { palms } = gatesOf(venueId);
  return palms ? bollardSpots(palms).map((spot) => [...spot, ...(palms.scale ? [palms.scale] : [])]) : [];
}

const circle = ([x, z], radius) => ({ x, z, radius });

function slideStops({ from, to }) {
  const posts = [from, to].map((point) => circle(point, Math.max(SLIDING_GATE.post[0], SLIDING_GATE.post[2]) / 2 + GATE_STOPS.rail));
  return [...posts, ...pointsAlong([from, to], GATE_STOPS.step).map((point) => circle(point, GATE_STOPS.rail))];
}

export function gateSolids(venueId) {
  const gates = gatesOf(venueId);
  return [...gates.pylons.flatMap(pylonRings), ...gates.drums.map(drumRing), ...gates.booths.map(boothRing), ...groundSolids(gates), ...schoolSolids(venueId)];
}

export const gateGlows = (venueId) => groundGlows(gatesOf(venueId));

export const gatePads = (venueId) => groundPads(gatesOf(venueId));

export const siteHedges = (site) => hedgeRuns(site);

export function gateObstacles(venueId) {
  const gates = gatesOf(venueId);
  return [
    ...gates.drums.flatMap(canopyColumns).map((point) => circle(point, GATE_STOPS.column)),
    ...gates.slides.flatMap(slideStops),
    ...gates.bollards.flatMap(bollardSpots).map((point) => circle(point, BOLLARD.radius + GATE_STOPS.bollard)),
    ...groundObstacles(gates),
    ...schoolObstacles(venueId),
  ];
}

function hiddenBy(venueId) {
  const { replaces, noInfill } = gatesOf(venueId);
  return (building) => replaces.includes(building.name) || (building.use === INFILL_USE && noInfill.some((ring) => insideRing(...ringCenter(building.ring), ring)));
}

export function withoutHidden(plan, venueId) {
  const { replaces, noInfill } = gatesOf(venueId);
  if (replaces.length + noInfill.length === 0) return plan;
  const hidden = hiddenBy(venueId);
  return { ...plan, buildings: plan.buildings.map((building, order) => ({ ...building, order: building.order ?? order })).filter((building) => !hidden(building)) };
}
