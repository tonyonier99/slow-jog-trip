import * as THREE from "three";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { PEOPLE } from "../config.js";
import { DOLL } from "./dollConfig.js";

const headName = THREE.PropertyBinding.sanitizeNodeName(PEOPLE.head);

function meshesOf(scene) {
  const found = new Map();
  scene.traverse((node) => { if (node.isSkinnedMesh) found.set(node.material.name, node); });
  return found;
}

function headAt(scene) {
  scene.updateMatrixWorld(true);
  return scene.getObjectByName(headName).getWorldPosition(new THREE.Vector3());
}

function hung(geometry, material, onto) {
  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.bind(onto.skeleton, onto.bindMatrix);
  onto.parent.add(mesh);
  return mesh;
}

export function assembled(bodyScene, faceScene, ids) {
  const scene = cloneSkinned(bodyScene);
  const body = meshesOf(scene);
  const face = meshesOf(faceScene);
  const [neck, onto, head, hair] = [body.get(DOLL.neck), body.get(PEOPLE.tint.material), face.get(DOLL.head), face.get("hair")];
  if (!neck || !onto || !head) throw new Error(`紙娃娃零件不齊：${ids.body}、${ids.face}`);
  const shift = headAt(scene).sub(headAt(faceScene));
  const moved = ({ geometry }) => geometry.clone().translate(shift.x, shift.y, shift.z);
  const whole = mergeGeometries([neck.geometry, moved(head)]);
  if (!whole) throw new Error(`紙娃娃接不起來：${ids.body}、${ids.face}`);
  hung(whole, head.material, onto);
  if (hair) hung(moved(hair), hair.material, onto);
  neck.removeFromParent();
  return scene;
}
