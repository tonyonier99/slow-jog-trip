import * as THREE from "three";
import { ROAD_DETAIL } from "./cityConfig.js";
import { plaqueMap } from "./landmarkText.js";
import { createStrip } from "./ribbon.js";
import { offsetPieces } from "./roadProfile.js";
import { stallLines } from "./lotStalls.js";
import { insideRing } from "./planMath.js";

const SIDES = Object.freeze([-1, 1]);

function distanceTo([x, z], line) {
  return line.slice(1).reduce((best, [bx, bz], index) => {
    const [ax, az] = line[index];
    const [dx, dz] = [bx - ax, bz - az];
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }, Infinity);
}

function laneOffsets(road, profile, rule) {
  const near = road.line.some((at) => distanceTo(at, rule.along) < rule.reach);
  if (!near) return [];
  return SIDES.map((side) => ({ offset: side * (profile.carriage / 2 - rule.inset), width: rule.width, keep: (mid) => distanceTo(mid, rule.along) < profile.carriage / 2 + rule.reach }));
}

function streetOffsets(profile, rule) {
  const edges = SIDES.map((side) => ({ offset: side * (profile.carriage / 2 - rule.edge.inset), width: rule.edge.width, yellow: false }));
  const centre = SIDES.map((side) => ({ offset: side * (rule.centre.gap + rule.centre.width) / 2, width: rule.centre.width, yellow: true }));
  return [...edges, ...centre];
}

const freeAt = (marks, mid) => (marks.lineFree ?? []).some((ring) => insideRing(...mid, ring));
const quietAt = (marks, mid) => (marks.quiet ?? []).some((ring) => insideRing(...mid, ring));

function paintRoad(entry, marks, probe, strips) {
  const { road, profile, index } = entry;
  const offsets = road.class === "lane" ? laneOffsets(road, profile, marks.lane) : road.class === "street" ? streetOffsets(profile, marks.street) : [];
  const y = profile.lift + ROAD_DETAIL.lineLift;
  offsets.forEach(({ offset, width, yellow, keep }) => {
    offsetPieces(road.line, offset, marks.step).forEach((piece) => {
      if (probe.inCarriageway(...piece.mid, index) || (keep && !keep(piece.mid)) || (yellow && quietAt(marks, piece.mid)) || (!yellow && freeAt(marks, piece.mid))) return;
      (yellow ? strips.yellow : strips.white).quad(piece.a, piece.b, width, y);
    });
  });
}

function clipped(c, slope, half) {
  const ends = [-half.u, half.u].map((u) => [u, c + slope * u]).filter(([, v]) => Math.abs(v) <= half.v);
  const sides = [-half.v, half.v].map((v) => [(v - c) * slope, v]).filter(([u]) => Math.abs(u) <= half.u);
  const found = [...ends, ...sides];
  return found.length >= 2 ? [found[0], found.at(-1)] : null;
}

function gridBox(grid, rule, probe, strip, liftOf) {
  const road = probe.drivableRoadAt(...grid.road);
  if (!road) return;
  const [dx, dz] = road.dir;
  const world = ([u, v]) => [grid.road[0] + dx * u - dz * v, grid.road[1] + dz * u + dx * v];
  const half = { u: grid.length / 2, v: grid.width / 2 };
  const y = liftOf(road.index) + ROAD_DETAIL.lineLift;
  const corners = [[-half.u, -half.v], [half.u, -half.v], [half.u, half.v], [-half.u, half.v]];
  corners.forEach((corner, index) => strip.quad(world(corner), world(corners[(index + 1) % 4]), rule.width, y, rule.width / 2));
  const reach = half.u + half.v;
  for (let c = -reach; c <= reach; c += rule.spacing) {
    SIDES.forEach((slope) => {
      const piece = clipped(c, slope, half);
      if (piece) strip.quad(world(piece[0]), world(piece[1]), rule.width, y);
    });
  }
}

function draped(strip, a, b, width, y, { piece, cap = 0 }) {
  const count = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / piece));
  const at = (k) => [a[0] + ((b[0] - a[0]) * k) / count, a[1] + ((b[1] - a[1]) * k) / count];
  Array.from({ length: count }, (_, k) => strip.quad(at(k), at(k + 1), width, y, cap));
}

function crossings(ring, origin, along, normal, c) {
  const side = ([x, z]) => (x - origin[0]) * normal[0] + (z - origin[1]) * normal[1] - c;
  const hits = ring.flatMap((a, index) => {
    const b = ring[(index + 1) % ring.length];
    const [sa, sb] = [side(a), side(b)];
    if ((sa < 0) === (sb < 0)) return [];
    const t = sa / (sa - sb);
    return [[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]];
  });
  return hits.sort((p, q) => (p[0] - q[0]) * along[0] + (p[1] - q[1]) * along[1]);
}

function hatchArea(hatch, rule, probe, strip, liftOf) {
  const road = probe.drivableRoadAt(...hatch.road);
  const y = Math.max(liftOf(road?.index), hatch.floor) + ROAD_DETAIL.lineLift;
  const { ring, across, edges = ring.map((_, index) => index) } = hatch;
  edges.forEach((index) => draped(strip, ring[index], ring[(index + 1) % ring.length], rule.outline, y, { piece: rule.piece, cap: rule.outline / 2 }));
  const normal = [-across[1], across[0]];
  const reach = ring.map(([x, z]) => (x - ring[0][0]) * normal[0] + (z - ring[0][1]) * normal[1]);
  for (let c = Math.min(...reach) + rule.spacing / 2; c < Math.max(...reach); c += rule.spacing) {
    const hits = crossings(ring, ring[0], across, normal, c);
    for (let k = 0; k + 1 < hits.length; k += 2) draped(strip, hits[k], hits[k + 1], rule.width, y, { piece: rule.piece });
  }
}

const yellowBox = (box, rule, probe, strip, liftOf) => box.across.forEach((across, index) => hatchArea({ ...box, across, edges: index === 0 ? undefined : [] }, rule, probe, strip, liftOf));

function strokeLine({ path, width, worn, road, floor }, piece, probe, strip, liftOf) {
  const y = Math.max(liftOf(probe.drivableRoadAt(...road)?.index), floor) + ROAD_DETAIL.lineLift;
  path.slice(1).reduce((from, to, index) => {
    const a = path[index];
    const length = Math.hypot(to[0] - a[0], to[1] - a[1]);
    const at = (s) => [a[0] + ((to[0] - a[0]) * (s - from)) / length, a[1] + ((to[1] - a[1]) * (s - from)) / length];
    const cuts = worn.map((span) => span.map((s) => Math.min(from + length, Math.max(from, s)))).filter(([p, q]) => q > p);
    [[from, from], ...cuts].forEach(([, p], k) => {
      const q = cuts[k]?.[0] ?? from + length;
      if (q > p) draped(strip, at(p), at(q), width, y, { piece });
    });
    return from + length;
  }, 0);
}

function wordMesh(word, look, probe, liftOf) {
  const road = probe.drivableRoadAt(...word.at);
  const nearFirst = [...word.text].reverse().join("");
  const map = plaqueMap({ text: nearFirst, ground: null, ink: look.ink, upright: true, aspect: word.length / word.width, frame: false, font: look.font });
  const material = new THREE.MeshStandardMaterial({ map, alphaTest: look.alphaTest, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const [hx, hz] = word.toward;
  const [rx, rz] = [-hz, hx];
  const [cx, cz] = [word.at[0] + rx * word.across, word.at[1] + rz * word.across];
  const plane = new THREE.PlaneGeometry(word.width, word.length).rotateX(-Math.PI / 2);
  plane.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(rx, 0, rz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-hx, 0, -hz)));
  return Object.assign(new THREE.Mesh(plane.translate(cx, liftOf(road?.index) + look.lift, cz), material), { receiveShadow: true });
}

const paint = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

export function markedRoads(roads, probe, marks, wear) {
  const strips = { white: createStrip(), yellow: createStrip() };
  const lifts = new Map(roads.map(({ index, profile }) => [index, profile.lift]));
  const liftOf = (index) => lifts.get(index) ?? 0;
  roads.filter(({ profile }) => profile.drivable).forEach((entry) => paintRoad(entry, marks, probe, strips));
  marks.grids.forEach((grid) => gridBox(grid, marks.grid, probe, strips.yellow, liftOf));
  (marks.yellowBoxes ?? []).forEach((box) => yellowBox(box, { ...marks.yellowBox, piece: marks.piece }, probe, strips.yellow, liftOf));
  (marks.hatches ?? []).forEach((hatch) => hatchArea(hatch, { ...marks.hatch, piece: marks.piece }, probe, strips.white, liftOf));
  (marks.strokes ?? []).forEach((stroke) => strokeLine(stroke, marks.piece, probe, strips.white, liftOf));
  if (marks.stalls) stallLines(marks.stalls).forEach(([a, b, ink, lift, line]) => strips[ink].quad(a, b, line ?? marks.stalls.line, lift ?? marks.stalls.lift, (line ?? marks.stalls.line) / 2));
  return {
    white: strips.white,
    extra: [strips.yellow.mesh(wear(paint(marks.yellow))), ...marks.words.map((word) => wordMesh(word, marks.word, probe, liftOf))],
  };
}
