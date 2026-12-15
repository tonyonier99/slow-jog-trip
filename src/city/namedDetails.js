import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { DRESS } from "./dressConfig.js";
import { frameOf, pushBox, pushSolidBox } from "./detailBuffers.js";
import { hash } from "./planMath.js";

const nearestEnd = (edge, [x, z]) => (Math.hypot(edge.a[0] - x, edge.a[1] - z) <= Math.hypot(edge.b[0] - x, edge.b[1] - z) ? 0 : edge.length);
const atPlan = (frame, s, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
const lerp = (a, b, share) => a + (b - a) * share;

function pushTriangle(out, points, normal, colors) {
  const [p, q, r] = points;
  const cross = [(q[1] - p[1]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[1] - p[1]), (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]), (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])];
  const order = cross[0] * normal[0] + cross[1] * normal[1] + cross[2] * normal[2] >= 0 ? [0, 1, 2] : [0, 2, 1];
  order.forEach((index) => {
    out.position.push(...points[index]);
    out.normal.push(...normal);
    out.color.push(colors[index].r, colors[index].g, colors[index].b);
  });
}

export function pushDrip(out, [left, right], [top, bottom], normal, [tone, stain]) {
  const centre = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2];
  const at = ([x, z], y) => [x, y, z];
  [[left, centre, tone, stain], [centre, right, stain, tone]].forEach(([from, to, colorFrom, colorTo]) => {
    const quad = [at(from, bottom), at(to, bottom), at(to, top), at(from, top)];
    const colors = [tone, tone, colorTo, colorFrom];
    pushTriangle(out, [quad[0], quad[1], quad[2]], normal, [colors[0], colors[1], colors[2]]);
    pushTriangle(out, [quad[0], quad[2], quad[3]], normal, [colors[0], colors[2], colors[3]]);
  });
}

export function pushStairCore(out, building, top, corridor, spec) {
  const { color, width, back, out: reach, above, beyond, opening } = spec;
  const frame = frameOf(corridor);
  const atStart = nearestEnd(corridor, spec.at) === 0;
  const span = atStart ? [-beyond, width - beyond] : [corridor.length - width + beyond, corridor.length + beyond];
  pushSolidBox(out, frame, span, [0, top + above], [-back, reach], new THREE.Color(color));
  const dark = new THREE.Color(opening.color);
  const x = lerp(span[0], span[1], atStart ? opening.at : 1 - opening.at);
  const endFace = atStart ? span[0] : span[1];
  const endSpan = atStart ? [endFace - opening.proud, endFace] : [endFace, endFace + opening.proud];
  const across = lerp(-back, reach, opening.across);
  for (let storey = 0; storey < building.levels; storey += 1) {
    const y = storey * CITY.levelHeight + opening.sill;
    pushBox(out, frame, [x - opening.size[0] / 2, x + opening.size[0] / 2], [y, y + opening.size[1]], [reach, reach + opening.proud], dark);
    pushSolidBox(out, frame, endSpan, [y, y + opening.size[1]], [across - opening.size[0] / 2, across + opening.size[0] / 2], dark);
  }
}

export function pushEave(out, top, corridor, { out: reach, thick, color }) {
  pushSolidBox(out, frameOf(corridor), [-reach / 2, corridor.length + reach / 2], [top, top + thick], [-DRESS.coping.back, DRESS.corridor.depth + reach], new THREE.Color(color));
}

export function pushCorridorPosts(out, building, corridor, { every, size, color }) {
  const frame = frameOf(corridor);
  const count = Math.max(1, Math.round(corridor.length / every));
  const paint = new THREE.Color(color);
  const t = DRESS.corridor.depth - DRESS.corridor.rim;
  const height = building.levels * CITY.levelHeight;
  for (let index = 1; index < count; index += 1) {
    const s = (corridor.length * index) / count;
    pushSolidBox(out, frame, [s - size / 2, s + size / 2], [0, height], [t - size, t], paint);
  }
}

export function pushCorridorDrips(out, building, corridor, tone, { every, width, length, stain, spread, lift }) {
  const frame = frameOf(corridor);
  const base = new THREE.Color(tone);
  const dark = base.clone().multiplyScalar(stain);
  const normal = [frame.out[0], 0, frame.out[1]];
  const t = DRESS.corridor.depth + lift;
  const count = Math.floor(corridor.length / every);
  for (let storey = 1; storey < building.levels; storey += 1) {
    const floor = storey * CITY.levelHeight;
    for (let index = 0; index < count; index += 1) {
      const s = (index + hash(building.index * 31 + storey, index)) * every;
      const wide = width * lerp(spread[0], spread[1], hash(index, storey + 9));
      const top = floor + DRESS.corridor.rail;
      const bottom = Math.max(floor - DRESS.corridor.slab, top - length * lerp(spread[0], spread[1], hash(storey, index + 3)));
      pushDrip(out, [atPlan(frame, s - wide / 2, t), atPlan(frame, s + wide / 2, t)], [top, bottom], normal, [base, dark]);
    }
  }
}
