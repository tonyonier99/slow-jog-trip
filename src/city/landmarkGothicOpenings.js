import { GOTHIC_SHAPES } from "./landmarkGothicConfig.js";
import { archOutline, pane, pinnacle, ring, slab, spread, range } from "./landmarkGothicKit.js";
import { beam, box, disc, posed, post } from "./landmarkParts.js";

const K = GOTHIC_SHAPES.kit;

export function lancet({ width, height, point = K.point, lights = 1, frame = K.frame, stone = "carve" }) {
  const inner = archOutline(width, height, point);
  const outer = archOutline(width + frame * 2, height + frame * 2, point);
  const mullions = spread(-width / 2, width / 2, lights + 1).slice(1, -1);
  const tracery = lights > 1 ? [ring(stone, width * K.traceryShare, K.mullion.width / 2, [0, inner.spring + (height - inner.spring) * K.traceryAt, K.mullion.depth / 2], K.traceryRing)] : [];
  return [
    pane("glass", inner.points, K.glassProud),
    slab(stone, outer.points.map(([x, y]) => [x, y - frame]), [inner.points], K.frameDepth),
    box(stone, [width + frame * 2, frame, K.frameDepth * K.sillOut], [0, -frame, K.frameDepth / 2]),
    ...mullions.map((x) => box(stone, [K.mullion.width, inner.spring, K.mullion.depth], [x, 0, K.mullion.depth / 2])),
    ...tracery,
  ];
}

export function rose({ radius, lights, frame }) {
  const R = K.rose;
  const spokes = range(lights).map((index) => (index * Math.PI * 2) / lights);
  const edge = (angle, r) => [Math.sin(angle) * r, Math.cos(angle) * r, R.depth / 2];
  return [
    disc("glass", radius, K.glassProud, [0, 0, K.glassProud]),
    ring("carve", radius, R.rim, [0, 0, R.depth / 2], R.segments),
    ring("carve", radius * R.middle, R.bar, [0, 0, R.depth / 2], R.segments),
    ring("carve", radius * R.hub, R.bar, [0, 0, R.depth / 2], R.hubSegments),
    ...spokes.map((angle) => posed(box("carve", [R.bar * 2, radius * (1 - R.hub), R.depth], [0, radius * R.hub, R.depth / 2]), { tilt: -angle })),
    ...spokes.map((angle) => ring("carve", radius * R.petal, R.bar, edge(angle + Math.PI / lights, radius * R.petalAt), R.petalSegments)),
    ...squareFrame(radius + frame, frame),
  ];
}

function squareFrame(half, frame) {
  return [
    box("carve", [half * 2, frame, K.frameDepth], [0, -half, K.frameDepth / 2]),
    box("carve", [half * 2, frame, K.frameDepth], [0, half - frame, K.frameDepth / 2]),
    box("carve", [frame, half * 2, K.frameDepth], [-half + frame / 2, -half, K.frameDepth / 2]),
    box("carve", [frame, half * 2, K.frameDepth], [half - frame / 2, -half, K.frameDepth / 2]),
  ];
}

export function wimperg({ base, rise, bar, depth }) {
  const W = K.wimperg;
  const half = base / 2;
  const slope = rise / half;
  const edge = Math.hypot(half, rise);
  const knobs = spread(W.crocketFrom, 1 - W.crocketFrom, Math.max(1, Math.round(edge / W.crocketEvery)));
  const blades = spread(-half * W.blades, half * W.blades, W.bladeCount);
  const legs = [-1, 1].map((side) => [[side * half, 0, depth / 2], [0, rise, depth / 2]]);
  return [
    ...legs.map(([from, to]) => beam("carve", from, to, [depth, bar])),
    ...legs.flatMap(([from]) => knobs.map((t) => box("carve", [W.crocket, W.crocket, W.crocket], [from[0] * (1 - t), rise * t + bar / 2, depth / 2]))),
    ...blades.map((x) => box("carve", [K.string.width, slope * (half - Math.abs(x)) - bar, K.string.depth], [x, 0, depth / 2])),
    ring("carve", base * W.oculus, bar / 2, [0, rise * W.oculusAt, depth / 2], K.traceryRing),
    ...pinnacle("carve", [0, rise - bar, depth / 2], W.finial),
  ];
}

function figures(width, height, rings, point) {
  const P = K.portal;
  const [w, h, d] = P.figure;
  return range(rings).flatMap((index) => {
    const line = archOutline(width + (index + 0.5) * P.step * 2, height + (index + 0.5) * P.step, point);
    return line.points.slice(2).filter((_, at) => at % P.figureEvery === 0).map(([x, y]) => box("carve", [w, h, d], [x, y - h / 2, P.depth * (index + 1) + d / 2]));
  });
}

function tympanum(width, opening, height) {
  const P = K.portal;
  const rise = height - opening.spring;
  return range(P.registers).map((index) => {
    const y = opening.spring + (rise * (index + 1)) / (P.registers + 1);
    const share = 1 - ((index + 1) / (P.registers + 1)) ** 2;
    return box("carve", [width * share, P.register, P.register], [0, y, P.register / 2]);
  });
}

export function portal({ width, height, rings, gable, point = K.point }) {
  const P = K.portal;
  const opening = archOutline(width, height, point);
  const archivolts = range(rings).map((index) => {
    const inner = archOutline(width + index * P.step * 2, height + index * P.step, point);
    const outer = archOutline(width + (index + 1) * P.step * 2, height + (index + 1) * P.step, point);
    return slab("carve", outer.points, [inner.points], P.depth * (index + 1));
  });
  const reach = width / 2 + rings * P.step;
  const jambs = range(rings).flatMap((index) => [-1, 1].map((side) => post("carve", P.column, opening.spring, [side * (width / 2 + (index + 0.5) * P.step), 0, P.depth * (index + 0.5)], P.columnSides)));
  const top = height + rings * P.step;
  const door = opening.spring * P.doorShare;
  return [
    pane("door", [[-width / 2, 0], [width / 2, 0], [width / 2, door], [-width / 2, door]], K.glassProud * 2),
    pane("carve", opening.points, K.glassProud),
    box("carve", [P.trumeau, door, P.trumeau], [0, 0, P.trumeau / 2]),
    box("carve", [width, P.register, P.register], [0, door, P.register / 2]),
    ...tympanum(width, opening, height),
    ...archivolts,
    ...jambs,
    ...(point === K.point ? figures(width, height, rings, point) : []),
    ...(gable ? wimperg({ base: reach * 2, rise: gable - top + P.gableDrop, bar: P.gableBar, depth: P.depth * rings }).map((item) => posed(item, { at: [0, top - P.gableDrop, 0] })) : []),
  ];
}

export function arcade({ from, to, height, count, point = K.point }) {
  const width = (to - from) / count;
  const opening = width * K.arcade.share;
  return spread(from + width / 2, to - width / 2, count).flatMap((x) => [
    ...lancet({ width: opening, height, point, frame: K.arcade.frame }).map((item) => posed(item, { at: [x, 0, 0] })),
    post("carve", K.arcade.column, height * K.arcade.columnShare, [x - width / 2, 0, K.arcade.column], K.portal.columnSides),
  ]);
}
