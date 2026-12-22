import { LANDMARK_SHAPES as SHAPES } from "./landmarkConfig.js";
import { MINNAN_SHAPES } from "./landmarkMinnanConfig.js";
import { PALACE_HALL } from "./landmarkPalaceConfig.js";
import { moundRing, walkRings } from "./landmarkPalaceFootprint.js";

const DEPTH_STEPS = Object.freeze([-1, 0, 1]);

function toWorld({ center, yaw }) {
  const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
  return ([x, z]) => [center[0] + cos * x + sin * z, center[1] - sin * x + cos * z];
}

export function gateLayout(fit, shape) {
  const body = [fit.width - 2 * shape.overhang, fit.depth - 2 * shape.overhang];
  const xs = shape.columnsAt.map((share) => share * body[0]);
  const zs = shape.rowsAt.map((share) => share * body[1]);
  const bays = xs.slice(1).map((to, index) => ({ from: xs[index], to, closed: shape.closedBays.includes(index) }));
  return { body, xs, zs, bays };
}

function gateObstacles(fit, spec) {
  const { body, xs, zs, bays } = gateLayout(fit, SHAPES.gate[spec.style]);
  const world = toWorld(fit);
  const closed = bays.filter((bay) => bay.closed).flatMap((bay) => {
    const radius = (bay.to - bay.from) / 2;
    const reach = Math.max(0, body[1] / 2 - radius);
    return DEPTH_STEPS.map((step) => ({ at: [(bay.from + bay.to) / 2, step * reach], radius }));
  });
  const columns = xs.flatMap((x) => zs.map((z) => ({ at: [x, z], radius: SHAPES.timber.column })));
  return [...closed, ...columns].map(({ at, radius }) => {
    const [x, z] = world(at);
    return { x, z, radius };
  });
}

function withStairs([hx, hz], { width, steps, run }) {
  const half = width / 2;
  const reach = hz + steps * run;
  return [[-hx, -hz], [hx, -hz], [hx, hz], [half, hz], [half, reach], [-half, reach], [-half, hz], [-hx, hz]];
}

export function hallPlatform(fit) {
  const { overhang, platform } = SHAPES.hall;
  return [fit.width / 2 - overhang + platform.margin, fit.depth / 2 - overhang + platform.margin];
}

export function pagodaPodium(fit) {
  const half = (Math.min(fit.width, fit.depth) * SHAPES.pagoda.podium.share) / 2;
  return [half, half];
}

function footprint(fit) {
  const [hx, hz] = [fit.width / 2, fit.depth / 2];
  return [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]];
}

function towerCores(fit) {
  const { inset, passage } = MINNAN_SHAPES.fazhu.ground;
  const [hw, hd] = [fit.width / 2 - inset, fit.depth / 2 - inset];
  return [-1, 1].map((side) => [[side * passage, -hd], [side * hw, -hd], [side * hw, hd], [side * passage, hd]]);
}

const TEMPLE_OUTLINES = Object.freeze({ chenghuang: (fit) => [footprint(fit)], fazhu: towerCores });

const OUTLINES = Object.freeze({
  gate: () => [],
  hall: (fit) => [withStairs(hallPlatform(fit), SHAPES.hall.stairs)],
  pagoda: (fit) => [withStairs(pagodaPodium(fit), SHAPES.pagoda.podium.stairs)],
  temple: (fit, spec) => TEMPLE_OUTLINES[spec.style](fit),
  palace: (fit) => (PALACE_HALL.walk ? walkRings(fit) : PALACE_HALL.mound ? [moundRing(fit)] : null),
});

export function coverRing(fit) {
  return footprint(fit).map(toWorld(fit));
}

export function solidRings(fit, spec, surveyed) {
  const rings = OUTLINES[spec.kind]?.(fit, spec);
  return rings ? rings.map((ring) => ring.map(toWorld(fit))) : [surveyed];
}

export const landmarkObstacles = (fit, spec) => (spec.kind === "gate" ? gateObstacles(fit, spec) : []);
