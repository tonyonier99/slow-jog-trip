import * as THREE from "three";

// 規則見 docs/技術規範.md 第 9 節第 143 條（花中校舍小零件分格、遠處收起）。
function sphereOf(item) {
  return new THREE.Box3().setFromBufferAttribute(item.geometry.getAttribute("position")).getBoundingSphere(new THREE.Sphere());
}

export function splitFine(pieces, look) {
  if (!look) return { coarse: pieces, cells: [] };
  const cells = new Map();
  const coarse = [];
  pieces.forEach((item) => {
    const sphere = sphereOf(item);
    if (sphere.radius >= look.radius) {
      coarse.push(item);
      return;
    }
    const key = `${Math.floor(sphere.center.x / look.cell)},${Math.floor(sphere.center.z / look.cell)}`;
    cells.set(key, [...(cells.get(key) ?? []), item]);
  });
  return { coarse, cells: [...cells.values()] };
}

export function hiddenBeyond(mesh, view) {
  const centre = new THREE.Box3().setFromBufferAttribute(mesh.geometry.getAttribute("position")).getCenter(new THREE.Vector3());
  mesh.position.set(-centre.x, 0, -centre.z);
  const lod = new THREE.LOD();
  lod.position.set(centre.x, 0, centre.z);
  lod.addLevel(new THREE.Group().add(mesh), 0);
  lod.addLevel(new THREE.Object3D(), view);
  return lod;
}
