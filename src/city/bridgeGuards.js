// 規則見 docs/技術規範.md 第 9 節第 53 條。
import * as THREE from "three";
import { pushSolidBox } from "./detailBuffers.js";
import { WATERSIDE } from "./watersideConfig.js";

const tone = (hex) => new THREE.Color(hex);

function stepsAlong([from, to], step) {
  const count = Math.max(1, Math.round((to - from) / step));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
}

function pushParapet(buffers, frame, [from, to], centre, guard) {
  const { top } = WATERSIDE.deck;
  const half = guard.thick / 2;
  pushSolidBox(buffers, frame, [from, to], [top, top + guard.height], [centre - half, centre + half], tone(guard.color));
  pushSolidBox(buffers, frame, [from, to], [top + guard.height, top + guard.height + guard.capHeight], [centre - half - 0.02, centre + half + 0.02], tone(guard.cap));
}

function pushPickets(buffers, frame, reach, centre, guard) {
  const { top } = WATERSIDE.deck;
  const [metal, rail] = [tone(guard.color), tone(guard.top)];
  const height = top + guard.height;
  pushSolidBox(buffers, frame, reach, [height - 0.05, height], [centre - 0.05, centre + 0.05], rail);
  pushSolidBox(buffers, frame, reach, [top + 0.1, top + 0.14], [centre - 0.03, centre + 0.03], metal);
  stepsAlong(reach, guard.step).forEach((s) => pushSolidBox(buffers, frame, [s - guard.post / 2, s + guard.post / 2], [top, height], [centre - guard.post / 2, centre + guard.post / 2], metal));
  stepsAlong(reach, guard.gap).forEach((s) => pushSolidBox(buffers, frame, [s, s + guard.picket], [top + 0.14, height - 0.05], [centre - guard.picket / 2, centre + guard.picket / 2], metal));
  const side = Math.sign(centre) || 1;
  Array.from({ length: guard.pipes.count }, (_, index) => {
    const t = centre + side * (0.25 + index * guard.pipes.radius * 2.4);
    const y = top - guard.pipes.below;
    return pushSolidBox(buffers, frame, reach, [y - guard.pipes.radius, y + guard.pipes.radius], [t - guard.pipes.radius, t + guard.pipes.radius], tone(guard.pipes.color));
  });
}

function pushBalusterGuard(buffers, frame, [from, to], centre, guard) {
  const { top } = WATERSIDE.deck;
  const [white, cap] = [tone(guard.color), tone(guard.capColor)];
  pushSolidBox(buffers, frame, [from, to], [top, top + guard.base], [centre - guard.capWidth / 2, centre + guard.capWidth / 2], white);
  for (let s = from + guard.spacing / 2; s < to - guard.width; s += guard.spacing) {
    pushSolidBox(buffers, frame, [s, s + guard.width], [top + guard.base, top + guard.height - guard.cap], [centre - guard.width / 2, centre + guard.width / 2], white);
  }
  pushSolidBox(buffers, frame, [from, to], [top + guard.height - guard.cap, top + guard.height], [centre - guard.capWidth / 2, centre + guard.capWidth / 2], cap);
  const { size, height, every } = guard.pillar;
  stepsAlong([from, to], every).forEach((s) => pushSolidBox(buffers, frame, [s - size / 2, s + size / 2], [top, top + height], [centre - size / 2, centre + size / 2], cap));
}

function pushArches(buffers, frame, [from, to], centre, guard, foot) {
  const { width, rise, segments, thick } = guard.arches;
  const white = tone(guard.archColor);
  for (let s = from; s + width <= to; s += width) {
    const at = (k) => {
      const angle = Math.PI - (k / segments) * Math.PI;
      return [s + width / 2 + Math.cos(angle) * (width / 2), foot + Math.sin(angle) * rise];
    };
    Array.from({ length: segments }, (_, k) => [at(k), at(k + 1)]).forEach(([a, b]) => {
      pushSolidBox(buffers, frame, [Math.min(a[0], b[0]) - thick / 2, Math.max(a[0], b[0]) + thick / 2], [Math.min(a[1], b[1]) - thick / 2, Math.max(a[1], b[1]) + thick / 2], [centre - thick / 2, centre + thick / 2], white);
    });
  }
}

function pushWave(buffers, frame, reach, centre, guard) {
  const { top } = WATERSIDE.deck;
  const half = guard.post / 2;
  const panelTop = top + guard.height - guard.arches.rise;
  pushSolidBox(buffers, frame, reach, [top, top + guard.base], [centre - half, centre + half], tone(guard.baseColor));
  pushSolidBox(buffers, frame, reach, [top + guard.base, panelTop - guard.arch], [centre - guard.panel / 2, centre + guard.panel / 2], tone(guard.grille));
  pushSolidBox(buffers, frame, reach, [panelTop - guard.arch, panelTop], [centre - guard.arch / 2, centre + guard.arch / 2], tone(guard.archColor));
  pushArches(buffers, frame, reach, centre, guard, panelTop);
  stepsAlong(reach, guard.step).forEach((s) => pushSolidBox(buffers, frame, [s - half, s + half], [top, panelTop], [centre - half, centre + half], tone(guard.baseColor)));
}

const KINDS = Object.freeze({ parapet: pushParapet, pickets: pushPickets, balusters: pushBalusterGuard, wave: pushWave });

export function pushGuard(buffers, frame, reach, centre, guard) {
  KINDS[guard.kind](buffers, frame, reach, centre, guard);
}
