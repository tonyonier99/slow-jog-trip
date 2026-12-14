import { insideRing, openRing, ringArea, ringCenter } from "../city/planMath.js";
import { BASKETBALL, COURT_LAYOUT, TENNIS, VOLLEYBALL } from "./surroundConfig.js";
import { boxPoint, orientedBox } from "./courtFrame.js";

export const SPECS = Object.freeze({ basketball: BASKETBALL, tennis: TENNIS, volleyball: VOLLEYBALL });

const choices = (span, need) => [...new Set([Math.floor(span / need), Math.ceil(span / need)].map((count) => Math.max(1, count)))];

function overlapShare(box, cell, others) {
  const { samples } = COURT_LAYOUT;
  const hits = Array.from({ length: samples * samples }, (_, index) => {
    const a = cell.a + ((index % samples) + 0.5) / samples * cell.length - cell.length / 2;
    const b = cell.b + (Math.floor(index / samples) + 0.5) / samples * cell.width - cell.width / 2;
    const [x, z] = boxPoint(box, [a, b]);
    return others.some((ring) => insideRing(x, z, ring));
  });
  return hits.filter(Boolean).length / hits.length;
}

function cellsOf(box, n, m) {
  const [length, width] = [box.length / n, box.width / m];
  return Array.from({ length: n * m }, (_, index) => ({
    a: -box.length / 2 + length * ((index % n) + 0.5),
    b: -box.width / 2 + width * (Math.floor(index / n) + 0.5),
    length,
    width,
  }));
}

function candidate(box, spec, turned, [n, m], others) {
  const need = spec.size.map((size, index) => size + spec.runoff[index] * 2);
  const [needA, needB] = turned ? [need[1], need[0]] : need;
  const scale = Math.min(1, box.length / n / needA, box.width / m / needB);
  if (scale < COURT_LAYOUT.minScale && n * m > 1) return null;
  const kept = cellsOf(box, n, m).filter((cell) => overlapShare(box, cell, others) <= COURT_LAYOUT.dropShare);
  return { turned, scale, kept, score: kept.length * scale * scale };
}

function bestLayout(box, spec, others) {
  const need = spec.size.map((size, index) => size + spec.runoff[index] * 2);
  const options = [false, true].flatMap((turned) => {
    const [needA, needB] = turned ? [need[1], need[0]] : need;
    return choices(box.length, needA).flatMap((n) => choices(box.width, needB).map((m) => candidate(box, spec, turned, [n, m], others)));
  });
  return options.filter(Boolean).reduce((best, option) => (option.score > best.score ? option : best), { score: -1, kept: [] });
}

function subCourts(court, courts) {
  const area = ringArea(openRing(court.ring));
  return courts
    .filter((other) => other !== court && other.sport === court.sport && ringArea(openRing(other.ring)) < area)
    .filter((other) => {
      const [x, z] = ringCenter(openRing(other.ring));
      return insideRing(x, z, court.ring);
    })
    .map((other) => other.ring);
}

export function courtsIn(court, courts) {
  const spec = SPECS[court.sport];
  const box = orientedBox(court.ring);
  const layout = bestLayout(box, spec, subCourts(court, courts));
  const axis = layout.turned ? box.short : box.long;
  return layout.kept.map((cell) => {
    const room = layout.turned ? [cell.width, cell.length] : [cell.length, cell.width];
    const fit = Math.min(1, ...spec.size.map((size, index) => (room[index] - COURT_LAYOUT.edge * 2) / size));
    return Object.freeze({ sport: court.sport, center: boxPoint(box, [cell.a, cell.b]), axis, scale: fit });
  });
}

export const laidOutCourts = (plan) => plan.courts.filter((court) => Object.hasOwn(SPECS, court.sport)).flatMap((court) => courtsIn(court, plan.courts));
