// 規則見 docs/技術規範.md 第 9 節第 78、81 條：路邊的動物雕像（鹿、忠烈祠銅馬；站姿、身體與背頸兩色、座台），零件併進路邊小物網格。
import * as THREE from "three";

const UP = new THREE.Vector3(0, 1, 0);

function limb(from, to, radius, segments) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const length = a.distanceTo(b);
  const geometry = new THREE.CylinderGeometry(radius[1], radius[0], length, segments);
  const turn = new THREE.Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize());
  return geometry.applyQuaternion(turn).translate(...a.clone().add(b).multiplyScalar(0.5).toArray());
}

const blob = (radius, scale, at, segments) => new THREE.SphereGeometry(radius, segments, Math.max(4, segments - 2)).scale(...scale).translate(...at);

function deerPieces(shape) {
  const { body, neck, head, legs, ears, tail, segments } = shape;
  const legPieces = legs.spots.flatMap(([forward, side]) => [limb([side, legs.top, forward], [side, 0, forward + legs.lean], legs.radius, segments)]);
  return {
    body: [blob(body.radius, body.scale, [0, body.height, 0], segments + 4), ...legPieces, limb(tail.from, tail.to, tail.radius, segments)],
    back: [limb(neck.from, neck.to, neck.radius, segments), blob(head.radius, head.scale, head.at, segments + 2), ...ears.spots.map((at) => limb(at, [at[0] * ears.spread, at[1] + ears.length, at[2] - ears.lean], ears.radius, segments))],
  };
}

// deer.plinth：座台加一圈座腳與頂緣（見 docs/技術規範.md 第 9 節第 153 條）；沒設照舊整塊方台。
function plinthParts(deer, ground, lift, slab) {
  const P = deer.plinth;
  if (!P) return [];
  const [width, , depth] = deer.base;
  return [slab([width + P.out * 2, P.foot, depth + P.out * 2], ground + P.foot, P.color), slab([width + P.lip * 2, P.cap, depth + P.lip * 2], lift, deer.colors.base)];
}

export function deerParts(deer, ground, painted, placed) {
  const { colors, shape, base } = deer;
  const pieces = deerPieces(shape);
  const lift = ground + base[1];
  const put = (geometry, color) => painted(placed(geometry.scale(deer.scale, deer.scale, deer.scale), deer.at, lift, deer.facing), color);
  const slab = (size, top, color) => painted(placed(new THREE.BoxGeometry(...size).translate(0, -size[1] / 2, 0), deer.at, top, deer.facing), color);
  return [
    ...plinthParts(deer, ground, lift, slab),
    painted(placed(new THREE.BoxGeometry(...base).translate(0, -base[1] / 2, 0), deer.at, lift, deer.facing), colors.base),
    ...pieces.body.map((geometry) => put(geometry, colors.body)),
    ...pieces.back.map((geometry) => put(geometry, colors.back)),
  ];
}
