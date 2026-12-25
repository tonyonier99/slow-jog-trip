import * as THREE from "three";

function sphereOf(item) {
  return new THREE.Box3().setFromBufferAttribute(item.geometry.getAttribute("position")).getBoundingSphere(new THREE.Sphere());
}

const insideBox = ([x0, z0, x1, z1], { x, z }) => x > x0 && x < x1 && z > z0 && z < z1;
const veiledAt = (look, center) => Boolean(look?.veil?.hide.some((ring) => insideBox(ring, center)));
const cellOf = (look, center) => (look.apart && insideBox(look.apart, center) ? "apart" : `${veiledAt(look, center) ? "veil," : ""}${Math.floor(center.x / look.cell)},${Math.floor(center.z / look.cell)}`);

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
    const key = cellOf(look, sphere.center);
    cells.set(key, [...(cells.get(key) ?? []), item]);
  });
  return { coarse, cells: [...cells].map(([key, items]) => ({ items, veiled: key.startsWith("veil") })) };
}

export function coarseBlocks(pieces, look) {
  if (!look) return [{ items: pieces, veiled: false }];
  const placeOf = (center) => (look.apart && insideBox(look.apart, center) ? "apart" : veiledAt(look, center) ? "veil" : "open");
  const marked = pieces.map((item) => ({ item, place: placeOf(sphereOf(item).center) }));
  return ["open", "apart", "veil"].map((place) => ({ items: marked.filter((entry) => entry.place === place).map(({ item }) => item), veiled: place === "veil" })).filter(({ items }) => items.length > 0);
}

const eye = new THREE.Vector3();
const within = ({ at, along, reach, off }, { x, z }) => {
  const [dx, dz] = [x - at[0], z - at[1]];
  const [s, t] = [dx * along[0] + dz * along[1], dz * along[0] - dx * along[1]];
  return s > reach[0] && s < reach[1] && t > off[0] && t < off[1];
};

export function veiled(lod, from) {
  const usual = lod.update.bind(lod);
  lod.update = (camera) => {
    usual(camera);
    if (within(from, eye.setFromMatrixPosition(camera.matrixWorld))) lod.levels.forEach(({ object }) => { object.visible = false; });
  };
  return lod;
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

const inHide = ({ hide }, { min, max }) => hide.some(([x0, z0, x1, z1]) => min.x > x0 && max.x < x1 && min.z > z0 && max.z < z1);

export function veilInside(group, veil) {
  if (!veil) return group;
  const boxed = group.children.filter((node) => node.isMesh && !node.isInstancedMesh && inHide(veil, new THREE.Box3().setFromObject(node)));
  if (boxed.length === 0) return group;
  const lod = new THREE.LOD().addLevel(new THREE.Group().add(...boxed), 0);
  return group.add(veiled(lod, veil.from));
}
