// 規則見 docs/技術規範.md 第 9 節第 48 條（農地收尾：OpenStreetMap 的排水溝與農路）。
import * as THREE from "three";
import { FIELD_LINES as L } from "./qijiaochuanLook.js";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);

function blocked(probe, x, z) {
  return Math.abs(x) > L.clip || Math.abs(z) > L.clip || probe.inBuilding(x, z) || probe.inWater(x, z) || probe.onRoadSurface(x, z) || probe.onDeck(x, z);
}

function openRuns(probe, [a, b]) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const count = Math.max(1, Math.ceil(length / L.step));
  const point = (k) => [a[0] + ((b[0] - a[0]) * k) / count, a[1] + ((b[1] - a[1]) * k) / count];
  return Array.from({ length: count }, (_, k) => [point(k), point(k + 1)]).filter(([p, q]) => !blocked(probe, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2));
}

function pushStrip(buffers, [a, b], [t0, t1], lift, color) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ox, oz] = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  const corners = [[a, t0], [b, t0], [b, t1], [a, t1]].map(([p, t]) => [p[0] + ox * t, lift, p[1] + oz * t]);
  QUAD.forEach((corner) => {
    buffers.position.push(...corners[corner]);
    buffers.color.push(color.r, color.g, color.b);
  });
}

function pushBands(buffers, segment, kind, roll) {
  kind.bands.forEach(([t0, t1, hex]) => {
    const color = new THREE.Color(hex).multiplyScalar(1 + (roll - 0.5) * kind.jitter);
    pushStrip(buffers, segment, [t0, t1], kind.lift, color);
  });
}

function linesMesh(probe) {
  const buffers = { position: [], color: [] };
  [[L.ditches, L.ditch], [L.tracks, L.track]].forEach(([ways, kind]) => {
    ways.forEach(({ line }) => {
      line.slice(1).forEach((b, index) => openRuns(probe, [line[index], b]).forEach((segment, k) => pushBands(buffers, segment, kind, ((index * 7 + k * 13) % 10) / 10)));
    });
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(buffers.position, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(buffers.color, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(buffers.position.map((_, index) => (index % 3 === 1 ? 1 : 0)), 3));
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: L.roughness, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: L.offset, polygonOffsetUnits: L.offset });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

export function buildFieldLines(probe) {
  return linesMesh(probe);
}
