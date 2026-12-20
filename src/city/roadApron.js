// CITY.roadAprons：牆前柏油路肩、路口旁柏油空地，跟路面寫進同一條柏油帶、用同一個材質畫，接縫消失；規則見 docs/技術規範.md 第 9 節第 126 條。沒設定的地點不呼叫。
import * as THREE from "three";
import { densifyFlat } from "./areaDensify.js";
import { reading } from "./roadJunction.js";

function toWall([x, z], wall) {
  return wall.slice(1).reduce((best, [bx, bz], index) => {
    const [ax, az] = wall[index];
    const [dx, dz] = [bx - ax, bz - az];
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }, Infinity);
}

function sideOf(lanes, apron, point) {
  const near = lanes.map((lane) => reading(lane.road, point)).reduce((best, item) => (item.distance < best.distance ? item : best));
  const out = apron.wall ? toWall(point, apron.wall) : apron.open;
  return [near.across, Math.abs(near.across) + out];
}

function flatTriangles(apron) {
  const ring = apron.ring.map(([x, z]) => new THREE.Vector2(x, z));
  const faces = THREE.ShapeUtils.triangulateShape(ring, []);
  const flat = faces.flatMap((face) => face.flatMap((index) => [ring[index].x, 0, ring[index].y]));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(flat, 3));
  const fine = apron.cell ? densifyFlat(geometry, apron.cell) : geometry;
  const position = fine.getAttribute("position");
  return Array.from({ length: position.count / 3 }, (_, index) => [0, 1, 2].map((k) => [position.getX(index * 3 + k), position.getZ(index * 3 + k)]));
}

const facingUp = ([a, b, c]) => ((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) > 0 ? [a, c, b] : [a, b, c]);

export function roadAprons(roads, aprons, strip) {
  const lanes = roads.filter(({ profile }) => profile.drivable).map(({ road }) => ({ road }));
  if (lanes.length === 0) return;
  aprons.forEach((apron) => {
    const vertices = flatTriangles(apron).map(facingUp).flat().map((point) => ({ x: point[0], z: point[1], side: sideOf(lanes, apron, point) }));
    strip.triangles(vertices, apron.lift);
  });
}
