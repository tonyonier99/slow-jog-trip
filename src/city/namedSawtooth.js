import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { frameOf, pushPanel } from "./detailBuffers.js";
import { QUALITY } from "../quality.js";

function planPoint(frame, s, t, y) {
  const { origin, along, out } = frame;
  return [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];
}

function sideNormal(frame, [s0, t0], [s1, t1], [cs, ct]) {
  const [ds, dt] = [s1 - s0, t1 - t0];
  const length = Math.hypot(ds, dt) || 1;
  const away = ((s0 + s1) / 2 - cs) * dt - ((t0 + t1) / 2 - ct) * ds >= 0 ? 1 : -1;
  const [ns, nt] = [(away * dt) / length, (-away * ds) / length];
  return [frame.along[0] * ns + frame.out[0] * nt, 0, frame.along[1] * ns + frame.out[1] * nt];
}

function pushPrism(out, frame, plan, [y0, y1], color, { sides = OPEN_BACK, lid = true } = {}) {
  const at = (index, y) => planPoint(frame, plan[index][0], plan[index][1], y);
  const centre = [0, 1].map((axis) => plan.reduce((sum, corner) => sum + corner[axis], 0) / plan.length);
  if (lid) pushPanel(out, [0, 1, 2, 3].map((index) => at(index, y1)), [0, 1, 0], color);
  pushPanel(out, [0, 1, 2, 3].map((index) => at(index, y0)), [0, -1, 0], color);
  sides.forEach((index) => {
    const next = (index + 1) % plan.length;
    pushPanel(out, [at(index, y0), at(next, y0), at(next, y1), at(index, y1)], sideNormal(frame, plan[index], plan[next], centre), color);
  });
}

const OPEN_BACK = Object.freeze([0, 1, 2]);
const ALL_SIDES = Object.freeze([0, 1, 2, 3]);
const FINE = QUALITY.id === "high";
const LOW_SLAB = Object.freeze({ sides: Object.freeze([1]), lid: false });

const slanted = ([s0, s1], [near, far], thick) => [[s0, near], [s0, near + thick], [s1, far + thick], [s1, far]];

function pushBay(out, frame, span, top, building, spec) {
  const { from, slab, rail, front, wall, white, teal, parapet } = spec;
  const [near, far] = front;
  for (let storey = from; storey < building.levels; storey += 1) {
    const floor = storey * CITY.levelHeight;
    pushPrism(out, frame, [[span[0], 0], [span[0], near], [span[1], far], [span[1], 0]], [floor - slab, floor], white, FINE ? {} : LOW_SLAB);
    if (FINE) pushPrism(out, frame, slanted(span, [near - wall, far - wall], wall), [floor, floor + rail], white, { sides: ALL_SIDES });
  }
  pushPrism(out, frame, [[span[0], 0], [span[0], near + parapet.out], [span[1], far + parapet.out], [span[1], 0]], [top - parapet.height, top], teal, { lid: FINE });
}

export function pushSawtooth(out, building, top, spec) {
  const paints = { white: new THREE.Color(spec.color), teal: new THREE.Color(spec.parapet.color) };
  building.edges.filter((edge) => edge.length >= spec.minEdge).forEach((edge) => {
    const frame = frameOf(edge);
    const count = Math.max(1, Math.round(edge.length / spec.every));
    const pitch = edge.length / count;
    for (let bay = 0; bay < count; bay += 1) {
      const span = [bay * pitch + spec.gap / 2, (bay + 1) * pitch - spec.gap / 2];
      pushBay(out, frame, span, top, building, { ...spec, ...paints });
    }
  });
}
