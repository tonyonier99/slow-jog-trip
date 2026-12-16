// 規則見 docs/技術規範.md 第 9 節第 56 條。
import * as THREE from "three";
import { createDetailBuffers, detailMesh, pushPanel } from "./detailBuffers.js";
import { GREENHOUSE as G } from "./riverDressConfig.js";

export const isGreenhouse = (building) => G.uses.includes(building.use);

function longestEdge(ring) {
  return ring.map((a, index) => [a, ring[(index + 1) % ring.length]]).reduce((best, edge) => {
    const length = Math.hypot(edge[1][0] - edge[0][0], edge[1][1] - edge[0][1]);
    return length > best.length ? { edge, length } : best;
  }, { edge: null, length: 0 });
}

function boxOf(ring) {
  const { edge, length } = longestEdge(ring);
  const along = [(edge[1][0] - edge[0][0]) / length, (edge[1][1] - edge[0][1]) / length];
  const out = [-along[1], along[0]];
  const s = ring.map(([x, z]) => (x - edge[0][0]) * along[0] + (z - edge[0][1]) * along[1]);
  const t = ring.map(([x, z]) => (x - edge[0][0]) * out[0] + (z - edge[0][1]) * out[1]);
  return { origin: edge[0], along, out, s: [Math.min(...s) + G.gap, Math.max(...s) - G.gap], t: [Math.min(...t) + G.gap, Math.max(...t) - G.gap] };
}

function profile(t0, t1) {
  const half = (t1 - t0) / 2;
  const arc = Array.from({ length: G.arcSteps + 1 }, (_, index) => {
    const angle = Math.PI - (index / G.arcSteps) * Math.PI;
    return [t0 + half + Math.cos(angle) * half, G.wall + Math.sin(angle) * (G.height - G.wall)];
  });
  return [[t0, 0], ...arc, [t1, 0]];
}

function pushTunnel(buffers, box, [t0, t1], colors) {
  const at = (s, [t, y], lift = 0) => [box.origin[0] + box.along[0] * s + box.out[0] * t, y + lift, box.origin[1] + box.along[1] * s + box.out[1] * t];
  const points = profile(t0, t1);
  const middle = (t0 + t1) / 2;
  points.slice(1).forEach((b, index) => {
    const a = points[index];
    const dt = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dt, dy) || 1;
    const normal = [(box.out[0] * dy) / length, -dt / length, (box.out[1] * dy) / length].map((value) => -value);
    const stained = Math.min(a[1], b[1]) < G.wall / 3 ? colors.stain : colors.film;
    pushPanel(buffers, [at(box.s[0], a), at(box.s[1], a), at(box.s[1], b), at(box.s[0], b)], normal, stained);
    const ribs = Math.floor((box.s[1] - box.s[0]) / G.rib.every);
    Array.from({ length: ribs + 1 }, (_, rib) => box.s[0] + rib * G.rib.every).forEach((s) => {
      pushPanel(buffers, [at(s, a, 0.02), at(s + G.rib.width, a, 0.02), at(s + G.rib.width, b, 0.02), at(s, b, 0.02)], normal, colors.rib);
    });
  });
  [box.s[0], box.s[1]].forEach((s, end) => {
    const facing = end === 0 ? -1 : 1;
    const normal = [box.along[0] * facing, 0, box.along[1] * facing];
    points.slice(1).forEach((b, index) => pushPanel(buffers, [at(s, points[index]), at(s, b), at(s, [middle, 0]), at(s, [middle, 0])], normal, colors.film));
  });
}

export function buildGreenhouses(buildings, material) {
  const group = new THREE.Group();
  const houses = buildings.filter(isGreenhouse);
  if (houses.length === 0) return group;
  const colors = { film: new THREE.Color(G.film.color), stain: new THREE.Color(G.film.stain), rib: new THREE.Color(G.rib.color) };
  const buffers = createDetailBuffers();
  houses.forEach((building) => {
    const box = boxOf(building.ring);
    const width = box.t[1] - box.t[0];
    const bays = Math.max(1, Math.round(width / G.bay));
    Array.from({ length: bays }, (_, bay) => [box.t[0] + (bay * width) / bays, box.t[0] + ((bay + 1) * width) / bays]).forEach((span) => pushTunnel(buffers, box, span, colors));
  });
  const mesh = detailMesh(buffers, material);
  mesh.castShadow = true;
  group.add(mesh);
  return group;
}
