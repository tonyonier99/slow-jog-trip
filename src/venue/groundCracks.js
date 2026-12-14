import { hash, insideRing, openRing, ringArea } from "../city/planMath.js";
import { createFlat } from "./flatMesh.js";
import { lineMesh } from "./thinLines.js";
import { THIN_LINE } from "./venueConfig.js";
import { CRACKS } from "./groundLookConfig.js";

const TURN = Math.PI * 2;
const START_TRIES = 8;
const BRANCH_STEPS = 3;
const between = ([low, high], share) => low + (high - low) * share;

function boundsOf(ring) {
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  return { x: [Math.min(...xs), Math.max(...xs)], z: [Math.min(...zs), Math.max(...zs)] };
}

function startIn(ring, bounds, seed) {
  const tries = Array.from({ length: START_TRIES }, (_, index) => [between(bounds.x, hash(seed + index, 1)), between(bounds.z, hash(seed + index, 2))]);
  return tries.find(([x, z]) => insideRing(x, z, ring)) ?? null;
}

function walk(ring, from, heading, steps, seed) {
  return Array.from({ length: steps }).reduce(
    (state, _, index) => {
      const { points, angle } = state;
      if (points === null) return state;
      const turned = angle + (hash(seed + index, 3) - 0.5) * CRACKS.wander;
      const reach = between(CRACKS.stepLength, hash(seed + index, 4));
      const [x, z] = points[points.length - 1];
      const next = [x + Math.cos(turned) * reach, z + Math.sin(turned) * reach];
      return insideRing(next[0], next[1], ring) ? { points: [...points, next], angle: turned } : { points: null, angle, last: points };
    },
    { points: [from], angle: heading },
  );
}

function crackOf(ring, bounds, seed) {
  const from = startIn(ring, bounds, seed);
  if (!from) return [];
  const steps = Math.round(between(CRACKS.steps, hash(seed, 5)));
  const result = walk(ring, from, hash(seed, 6) * TURN, steps, seed * 13);
  const main = result.points ?? result.last;
  if (main.length < 2) return [];
  if (hash(seed, 7) > CRACKS.branchShare) return [main];
  const fork = main[Math.floor(main.length / 2)];
  const branch = walk(ring, fork, hash(seed, 8) * TURN, BRANCH_STEPS, seed * 17);
  const side = branch.points ?? branch.last;
  return side.length >= 2 ? [main, side] : [main];
}

export function cracksIn(rings, salt = CRACKS.salt) {
  return rings.flatMap((closedRing, ringIndex) => {
    const ring = openRing(closedRing);
    const count = Math.round(Math.abs(ringArea(ring)) * CRACKS.perSquareMeter);
    const bounds = boundsOf(ring);
    return Array.from({ length: count }, (_, index) => crackOf(ring, bounds, (ringIndex * 977 + index) * 31 + salt)).flat();
  });
}

export function crackMesh(lines, lift) {
  if (lines.length === 0) return null;
  const flat = createFlat();
  lines.forEach((points) => flat.path(points, CRACKS.width, lift));
  return lineMesh(flat, CRACKS.color, { roughness: CRACKS.roughness, order: THIN_LINE.order.base });
}
