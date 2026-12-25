import * as THREE from "three";

const SIZES = Object.freeze({ position: 3, normal: 3, uv: 2, color: 3 });
const CORNERS = 3;
const spot = new THREE.Vector3();
const normals = new THREE.Matrix3();

function emptied(room) {
  const geometry = new THREE.BufferGeometry();
  Object.entries(SIZES).forEach(([name, size]) => geometry.setAttribute(name, new THREE.BufferAttribute(new Float32Array(room * size), size)));
  geometry.setAttribute("tintMask", new THREE.BufferAttribute(new Float32Array(room), 1));
  return geometry;
}

function writePiece(target, start, source, { matrix, color }) {
  const { position, normal, uv, color: paint, tintMask } = source.attributes;
  const { index } = source;
  normals.getNormalMatrix(matrix);
  for (let nth = 0; nth < index.count; nth += 1) {
    const [from, to] = [index.getX(nth), start + nth];
    spot.fromBufferAttribute(position, from).applyMatrix4(matrix);
    target.position.setXYZ(to, spot.x, spot.y, spot.z);
    spot.fromBufferAttribute(normal, from).applyMatrix3(normals).normalize();
    target.normal.setXYZ(to, spot.x, spot.y, spot.z);
    target.uv.setXY(to, uv.getX(from), uv.getY(from));
    const mask = tintMask.getX(from);
    target.color.setXYZ(to, paint.getX(from) * (1 - mask + mask * color.r), paint.getY(from) * (1 - mask + mask * color.g), paint.getZ(from) * (1 - mask + mask * color.b));
  }
  return start + index.count;
}

function reachOf(lists) {
  const spheres = lists.flatMap(([geometry, pieces]) => {
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    return pieces.map(({ matrix }) => geometry.boundingSphere.clone().applyMatrix4(matrix));
  });
  return spheres.reduce((all, sphere) => all.union(sphere));
}

export function createCrumbs(material, triangles) {
  const mesh = Object.assign(new THREE.Mesh(emptied(triangles * CORNERS), material), { castShadow: true, receiveShadow: true, name: "house-parts" });

  mesh.geometry.setDrawRange(0, 0);

  function show(lists) {
    const count = lists.reduce((sum, [geometry, pieces]) => sum + geometry.index.count * pieces.length, 0);
    const { attributes } = mesh.geometry;
    lists.reduce((start, [geometry, pieces]) => pieces.reduce((at, piece) => writePiece(attributes, at, geometry, piece), start), 0);
    Object.values(attributes).forEach((attribute) => {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, count * attribute.itemSize);
      attribute.needsUpdate = true;
    });
    mesh.geometry.setDrawRange(0, count);
    mesh.visible = count > 0;
    if (mesh.visible) mesh.geometry.boundingSphere = reachOf(lists);
  }

  return Object.freeze({ mesh, show });
}
