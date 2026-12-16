import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { COCONUT_PALM } from "./palmConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 57 條。
const TAU = 2 * Math.PI;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const between = ([low, high], share) => low + (high - low) * share;
const add = (a, b, scale = 1) => [a[0] + b[0] * scale, a[1] + b[1] * scale, a[2] + b[2] * scale];
const unit = (v) => {
  const length = Math.hypot(...v) || 1;
  return v.map((value) => value / length);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const detail = () => (QUALITY.id === "low" ? { ...COCONUT_PALM.crown, ...COCONUT_PALM.low } : { ...COCONUT_PALM.crown, sides: COCONUT_PALM.trunk.sides });

function createSink() {
  const position = [];
  const color = [];
  const tri = (a, b, c, tint) => {
    position.push(...a, ...b, ...c);
    [a, b, c].forEach(() => color.push(tint.r, tint.g, tint.b));
  };
  return { position, color, tri, quad: (a, b, c, d, tint) => [tri(a, b, c, tint), tri(a, c, d, tint)] };
}

function ringAt(centre, radius, sides) {
  return Array.from({ length: sides }, (_, side) => {
    const angle = (side / sides) * TAU;
    return [centre[0] + Math.cos(angle) * radius, centre[1], centre[2] + Math.sin(angle) * radius];
  });
}

function trunk(sink, base, seed, sides) {
  const spec = COCONUT_PALM.trunk;
  const height = between(spec.height, hash(seed, 1));
  const lean = between(spec.lean, hash(seed, 2));
  const heading = hash(seed, 3) * TAU;
  const axisAt = (share) => [base[0] + Math.cos(heading) * lean * Math.sin(share * Math.PI * 0.5), height * share, base[1] + Math.sin(heading) * lean * Math.sin(share * Math.PI * 0.5)];
  const radius = (share) => (share < spec.foot ? spec.base + (spec.mid - spec.base) * (share / spec.foot) : spec.mid + (spec.top - spec.mid) * ((share - spec.foot) / (1 - spec.foot)));
  const bark = new THREE.Color(spec.color);
  const scar = bark.clone().multiplyScalar(spec.scar);
  const rings = Array.from({ length: spec.rings + 1 }, (_, ring) => ring / spec.rings).map((share) => ringAt(axisAt(share), radius(share), sides));
  rings.slice(1).forEach((upper, ring) => {
    upper.forEach((point, side) => {
      const next = (side + 1) % sides;
      sink.quad(rings[ring][side], point, upper[next], rings[ring][next], ring % 2 === 0 ? bark : scar);
    });
  });
  return axisAt(1);
}

function frondFrame(index, count, seed) {
  const spec = COCONUT_PALM.crown;
  const azimuth = index * GOLDEN + hash(seed, 4) * TAU;
  const share = index / Math.max(1, count - 1);
  const elevation = (between(spec.elevationDeg, share) * Math.PI) / 180;
  const out = [Math.cos(azimuth), 0, Math.sin(azimuth)];
  return { out, elevation, share, side: unit(cross([0, 1, 0], out)) };
}

function rachisAt(top, frame, length, droop, share) {
  const run = length * share;
  const along = [frame.out[0] * Math.cos(frame.elevation), Math.sin(frame.elevation), frame.out[2] * Math.cos(frame.elevation)];
  return add(add(top, along, run), [0, -1, 0], droop * length * share * share);
}

function leaflets(sink, at, next, frame, size, tints, spec) {
  const forward = unit([next[0] - at[0], next[1] - at[1], next[2] - at[2]]);
  const { width, hang } = spec.leaflet;
  [-1, 1].forEach((side) => {
    const outward = unit(add(add([0, 0, 0], frame.side, side), [0, -1, 0], hang));
    Array.from({ length: spec.leaflets }, (_, item) => {
      const root = add(at, forward, (item / spec.leaflets) * Math.hypot(next[0] - at[0], next[1] - at[1], next[2] - at[2]));
      const tip = add(add(root, outward, size), forward, size * 0.35);
      sink.tri(root, add(root, forward, width), tip, item % 2 === 0 ? tints.top : tints.under);
    });
  });
}

function frond(sink, top, index, seed, spec) {
  const frame = frondFrame(index, spec.fronds, seed + index);
  const salt = seed * 97 + index * 13;
  const length = between(spec.length, hash(salt, 5));
  const top3 = new THREE.Color(spec.young).lerp(new THREE.Color(spec.old), frame.share * frame.share).multiplyScalar(1 - spec.jitter / 2 + spec.jitter * hash(salt, 7));
  const tints = { top: top3, under: top3.clone().multiplyScalar(spec.under) };
  const points = Array.from({ length: spec.segments + 1 }, (_, step) => rachisAt(top, frame, length, spec.droop, step / spec.segments));
  points.slice(1).forEach((next, step) => {
    const share = (step + 0.5) / spec.segments;
    const size = spec.leaflet.length * Math.pow(Math.sin(Math.PI * Math.min(1, share * 1.15)), 0.6);
    leaflets(sink, points[step], next, frame, size, tints, spec);
  });
}

function nuts(sink, top, seed) {
  const { count, radius, drop, spread, color } = COCONUT_PALM.nuts;
  const tint = new THREE.Color(color);
  Array.from({ length: count }, (_, index) => {
    const angle = index * GOLDEN + hash(seed, 9) * TAU;
    const centre = [top[0] + Math.cos(angle) * spread, top[1] - drop, top[2] + Math.sin(angle) * spread];
    const up = add(centre, [0, radius, 0]);
    const low = add(centre, [0, -radius, 0]);
    const ring = ringAt(centre, radius, 4);
    ring.forEach((point, side) => {
      const next = ring[(side + 1) % ring.length];
      sink.tri(up, next, point, tint);
      sink.tri(low, point, next, tint);
    });
  });
}

function coconutGeometry(spots) {
  const sink = createSink();
  const spec = detail();
  spots.forEach((base, index) => {
    const seed = index + 101;
    const top = trunk(sink, base, seed, spec.sides);
    Array.from({ length: spec.fronds }, (_, frondIndex) => frond(sink, top, frondIndex, seed, spec));
    if (QUALITY.id !== "low") nuts(sink, top, seed);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(sink.position, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(sink.color, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function withCoconuts(palms, spots) {
  if (spots.length === 0) return palms;
  const geometry = coconutGeometry(spots);
  const fan = palms.children[0] ?? null;
  const mesh = fan ? new THREE.Mesh(mergeGeometries([fan.geometry, geometry]), fan.material) : new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: COCONUT_PALM.roughness, side: THREE.DoubleSide }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return new THREE.Group().add(mesh);
}
