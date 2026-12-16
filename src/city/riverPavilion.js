// 規則見 docs/技術規範.md 第 9 節第 53 條。位置與尺寸是推測（照街景截圖的方向估的）。
import * as THREE from "three";
import { insideConvex } from "./convexClip.js";
import { createDetailBuffers, detailMesh, pushPanel, pushSolidBox } from "./detailBuffers.js";
import { PROMENADE } from "./qijiaochuanBanks.js";

const V = PROMENADE.pavilion;

const hasPavilion = (plan) => Boolean(plan.frame?.own) && insideConvex(plan.frame.own, V.at);

function frameAt() {
  const along = [Math.cos(V.yaw), Math.sin(V.yaw)];
  return { origin: V.at, along, out: [-along[1], along[0]] };
}

function corners() {
  const [w, d] = V.size;
  return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
}

function pushRoof(buffers, frame, tone) {
  const [w, d] = V.size;
  const { rise, eave } = V.roof;
  const base = V.deck + V.posts;
  const at = (s, y, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
  const [hw, hd] = [w / 2 + eave, d / 2 + eave];
  [1, -1].forEach((side) => {
    const ridge = [at(-hw, base + rise, 0), at(hw, base + rise, 0)];
    const edge = [at(hw, base, side * hd), at(-hw, base, side * hd)];
    const slope = Math.atan2(rise, hd);
    const normal = [frame.out[0] * side * Math.sin(slope), Math.cos(slope), frame.out[1] * side * Math.sin(slope)];
    pushPanel(buffers, [...ridge, ...edge], normal, tone);
    pushPanel(buffers, [...ridge, ...edge], normal.map((value) => -value), tone);
  });
}

export function buildPavilion(plan, material) {
  const group = new THREE.Group();
  if (!hasPavilion(plan)) return group;
  const buffers = createDetailBuffers();
  const frame = frameAt();
  const [wood, roof] = [new THREE.Color(V.wood), new THREE.Color(V.roofWood)];
  const [w, d] = V.size;
  pushSolidBox(buffers, frame, [-w / 2, w / 2], [0, V.deck], [-d / 2, d / 2], wood);
  corners().forEach(([s, t]) => pushSolidBox(buffers, frame, [s - V.post / 2, s + V.post / 2], [V.deck, V.deck + V.posts], [t - V.post / 2, t + V.post / 2], wood));
  pushSolidBox(buffers, frame, [-w / 2, w / 2], [V.deck + V.posts - 0.2, V.deck + V.posts], [-d / 2 - 0.05, d / 2 + 0.05], wood);
  pushRoof(buffers, frame, roof);
  const mesh = detailMesh(buffers, material);
  mesh.castShadow = true;
  group.add(mesh);
  return group;
}

export function pavilionStops(plan) {
  if (!hasPavilion(plan)) return [];
  const frame = frameAt();
  return corners().map(([s, t]) => ({ x: frame.origin[0] + frame.along[0] * s + frame.out[0] * t, z: frame.origin[1] + frame.along[1] * s + frame.out[1] * t, radius: V.post }));
}
