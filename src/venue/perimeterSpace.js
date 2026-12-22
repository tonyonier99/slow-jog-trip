import { ROADS } from "../city/cityConfig.js";
import { distanceToSegment, insideRing, segmentsOf } from "../city/planMath.js";
import { SPACE } from "./perimeterConfig.js";
import { landmarkClearings } from "./landmarkFootprint.js";

const closed = (ring) => [...ring, ring[0]];
const nearLine = (x, z, line, reach) => segmentsOf(line).some(([a, b]) => distanceToSegment(x, z, a, b) < reach);
const nearRing = (x, z, ring, clear) => insideRing(x, z, ring) || nearLine(x, z, closed(ring), clear);
const nearCircle = (x, z, circle, clear) => Math.hypot(circle.x - x, circle.z - z) < circle.radius + clear;

function plannedRings(layout, plan) {
  const areas = plan.areas.filter((area) => SPACE.areaKinds.includes(area.kind));
  return [...layout.solids, ...plan.landmarks.flatMap(landmarkClearings), ...[...plan.buildings, ...plan.courts, ...plan.pools, ...plan.landmarks, ...areas].map((item) => item.ring)];
}

function plannedCircles(layout, plan) {
  const points = plan.points.filter((point) => Object.hasOwn(SPACE.pointRadius, point.kind));
  return [...layout.fixtures, ...points.map(({ kind, at: [x, z] }) => ({ x, z, radius: SPACE.pointRadius[kind] }))];
}

function plannedLines(plan) {
  const roads = plan.roads.map((road) => ({ line: road.line, reach: ROADS[road.class].width / 2 }));
  return [...roads, ...plan.walls.map(({ line }) => ({ line, reach: SPACE.wallReach }))];
}

function spaceOf(layout, { rings, circles, lines }) {
  const { track, venue } = layout;
  const paved = track.width + venue.apron.width + venue.apron.band;
  const blocked = (x, z, clear) =>
    track.locate(x, z).offset < paved + clear ||
    rings.some((ring) => nearRing(x, z, ring, clear)) ||
    circles.some((circle) => nearCircle(x, z, circle, clear)) ||
    lines.some(({ line, reach }) => nearLine(x, z, line, reach + clear));
  const adding = (more) => spaceOf(layout, { rings: [...rings, ...(more.rings ?? [])], circles: [...circles, ...(more.circles ?? [])], lines });
  return Object.freeze({ blocked, adding });
}

export const createSpace = (layout, plan) => spaceOf(layout, { rings: plannedRings(layout, plan), circles: plannedCircles(layout, plan), lines: plannedLines(plan) });
