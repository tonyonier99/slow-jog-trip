import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { BOX_HEDGE } from "./campusGroundsConfig.js";
import { hedgeWallMaterial, meteredBox } from "./hedgeWall.js";
import { LEAF_CARD_STYLES } from "./leafCardConfig.js";

const keyOf = (carded) => ({ tint, cards }) => `${tint ?? ""}|${carded && cards ? cards : ""}`;

function segmentBox([x0, z0], [x1, z1], { width, height, lift = 0, overlap = 0 }) {
  const length = Math.hypot(x1 - x0, z1 - z0) + 2 * overlap;
  const box = meteredBox(length, height, width, x0 + z0);
  const yaw = Math.atan2(-(z1 - z0), x1 - x0);
  return box.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((x0 + x1) / 2, lift + height / 2, (z0 + z1) / 2), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(1, 1, 1)));
}

const grown = ({ width, height, lift = 0, overlap = 0 }, by) => ({ overlap, width: width + by * 2, height: height + by * (lift > 0 ? 2 : 1), lift: lift > 0 ? lift - by : 0 });

function mergedBoxes(runs, by) {
  return mergeGeometries(runs.flatMap(({ line, box }) => line.slice(1).map((to, index) => segmentBox(line[index], to, grown(box, by)))));
}

function boxMesh(runs, style) {
  const tint = new THREE.Color(runs[0].tint ?? BOX_HEDGE.tint);
  const by = style ? -(style.sink ?? 0) : BOX_HEDGE.shell;
  const solid = new THREE.Mesh(mergedBoxes(runs, by), hedgeWallMaterial(tint.multiplyScalar(style?.core ?? 1)));
  solid.castShadow = true;
  solid.receiveShadow = true;
  return solid;
}

export function boxHedgeMeshes(runs, carded) {
  const boxed = runs.filter(({ box }) => box);
  const key = keyOf(carded);
  return [...new Set(boxed.map(key))].flatMap((found) => {
    const group = boxed.filter((run) => key(run) === found);
    const style = carded && group[0].cards ? LEAF_CARD_STYLES[group[0].cards] : null;
    return style?.core === 0 ? [] : [boxMesh(group, style)];
  });
}
