import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { chainLinkMaterial, metricPlane } from "./chainLink.js";
import { CHAIN_LINK } from "./groundLookConfig.js";
import { EDGE, MESH_FENCE } from "./edgeConfig.js";
import { segmentsOf } from "../city/planMath.js";
import { nearOnly } from "./lotStains.js";

// 規則見 docs/技術規範.md 第 9 節第 127 條：EDGE[場地].meshFences 的綠色鐵網圍籬；沒設定照舊。

const yawOf = ([a, b]) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
const lengthOf = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);

function netGeometry(segment) {
  const [a, b] = segment;
  return metricPlane(lengthOf(segment), MESH_FENCE.height).rotateY(yawOf(segment)).translate((a[0] + b[0]) / 2, MESH_FENCE.height / 2, (a[1] + b[1]) / 2);
}

function frameGeometries(segment) {
  const [a, b] = segment;
  const { height, post, postEvery, rail } = MESH_FENCE;
  const length = lengthOf(segment);
  const count = Math.max(1, Math.round(length / postEvery));
  const posts = Array.from({ length: count + 1 }, (_, index) => {
    const share = index / count;
    return new THREE.BoxGeometry(post, height, post).translate(a[0] + (b[0] - a[0]) * share, height / 2, a[1] + (b[1] - a[1]) * share);
  });
  const top = new THREE.BoxGeometry(length, rail, rail).rotateY(yawOf(segment)).translate((a[0] + b[0]) / 2, height - rail / 2, (a[1] + b[1]) / 2);
  return [...posts, top];
}

function fenceGroup({ lines, near }, materials) {
  const segments = lines.flatMap((line) => segmentsOf(line));
  const frame = new THREE.Mesh(mergeGeometries(segments.flatMap(frameGeometries)), materials.frame);
  frame.castShadow = true;
  const group = new THREE.Group().add(new THREE.Mesh(mergeGeometries(segments.map(netGeometry)), materials.net), frame);
  return near ? nearOnly(group, near) : group;
}

export function buildMeshFences(venueId) {
  const fences = EDGE[venueId]?.meshFences ?? [];
  if (fences.length === 0) return [];
  const materials = { net: chainLinkMaterial(MESH_FENCE.color, CHAIN_LINK, "edge-mesh-fence"), frame: new THREE.MeshStandardMaterial({ color: MESH_FENCE.frame, roughness: MESH_FENCE.roughness }) };
  return fences.map((fence) => fenceGroup(fence, materials));
}
