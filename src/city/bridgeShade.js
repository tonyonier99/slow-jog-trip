// 規則見 docs/技術規範.md 第 9 節第 48 條（193 吉安溪橋：橋下水面的遮蔭）。
import * as THREE from "three";
import { BRIDGE_SHADE as S } from "./qijiaochuanLook.js";
import { BANK } from "./watersideConfig.js";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);

function pushBand(buffers, [a, b], [t0, t1], [alpha0, alpha1]) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const [ox, oz] = [-uz, ux];
  const [ea, eb] = [[a[0] - ux * S.extend, a[1] - uz * S.extend], [b[0] + ux * S.extend, b[1] + uz * S.extend]];
  const y = -BANK.drop + S.lift;
  const corners = [[ea, t0, alpha0], [eb, t0, alpha0], [eb, t1, alpha1], [ea, t1, alpha1]];
  QUAD.forEach((index) => {
    const [p, t, alpha] = corners[index];
    buffers.position.push(p[0] + ox * t, y, p[1] + oz * t);
    buffers.color.push(0, 0, 0, alpha);
  });
}

export function buildBridgeShade(plan) {
  const buffers = { position: [], color: [] };
  plan.roads.filter((road) => road.deck && S.names.includes(road.name)).forEach((road) => {
    const segment = [road.line[0], road.line.at(-1)];
    pushBand(buffers, segment, [-S.half - S.feather, -S.half], [0, 1]);
    pushBand(buffers, segment, [-S.half, S.half], [1, 1]);
    pushBand(buffers, segment, [S.half, S.half + S.feather], [1, 0]);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(buffers.position, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(buffers.color, 4));
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: S.opacity, depthWrite: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = S.order;
  return mesh;
}
