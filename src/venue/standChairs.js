// 規則見 docs/技術規範.md 第 9 節第 155 條「主看台座椅」：有頂那段的座位帶上一張張單椅（instanced，每張 10 個三角形），遠處只剩原本的色帶；看台設定沒有 chairs 就不放。
import * as THREE from "three";
import { placeInstances } from "../city/instances.js";
import { STAND_CHAIR, STANDS } from "./venueKitConfig.js";
import { QUALITY } from "../quality.js";

function chairGeometry({ width, depth, seat, front, back, thick }) {
  const [w, d] = [width / 2, depth / 2];
  const quads = [
    [[-w, seat, -d], [w, seat, -d], [w, seat, d], [-w, seat, d]],
    [[-w, seat - front, -d], [w, seat - front, -d], [w, seat, -d], [-w, seat, -d]],
    [[-w, seat, d - thick], [w, seat, d - thick], [w, back, d - thick], [-w, back, d - thick]],
    [[w, seat, d], [-w, seat, d], [-w, back, d], [w, back, d]],
    [[-w, back, d - thick], [w, back, d - thick], [w, back, d], [-w, back, d]],
  ];
  const corners = quads.flatMap(([a, b, c, e]) => [a, b, c, a, c, e]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(corners.flat(), 3));
  geometry.computeVertexNormals();
  return geometry;
}

function bandColor(spec, bands, across) {
  const inner = spec.centre / 2;
  const band = spec.wing / bands.length;
  const index = Math.min(bands.length - 1, Math.max(0, Math.floor((inner + spec.wing - across) / band)));
  return bands[index];
}

function standChairs(stand) {
  const { span, gap, at } = stand.chairs;
  const style = STANDS[stand.style];
  const [cos, sin] = [Math.cos(stand.yaw), Math.sin(stand.yaw)];
  const inner = stand.centre / 2;
  const count = Math.floor((span / 2 - inner) / gap);
  const acrosses = Array.from({ length: count }, (_, index) => inner + gap * (index + 0.5));
  return Array.from({ length: stand.rows }, (_, row) => (row + at) * STANDS.tread).flatMap((lz) =>
    acrosses.flatMap((across) => [-1, 1].map((side) => {
      const lx = side * across;
      const y = style.base + (lz / STANDS.tread) * style.riser;
      return { x: stand.x + lx * cos + lz * sin, y, z: stand.z - lx * sin + lz * cos, yaw: stand.yaw, tint: bandColor(stand, style.bands, across) };
    })),
  );
}

export function buildStandChairs(stands) {
  const group = new THREE.Group();
  const seated = stands.filter((stand) => stand.chairs);
  if (seated.length === 0 || QUALITY.id === "low") return group;
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: STAND_CHAIR.roughness, side: THREE.DoubleSide });
  const piece = { geometry: chairGeometry(STAND_CHAIR.size), material, tinted: true, loaded: true };
  const range = Math.max(...seated.map((stand) => stand.chairs.range));
  group.add(placeInstances([piece], seated.flatMap(standChairs), { range }));
  return group;
}
