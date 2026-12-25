import * as THREE from "three";
import { injectAfter, injectInstead } from "../../shaderInject.js";
import { PARTS } from "./partConfig.js";
import { createCrumbs } from "./partCrumbs.js";

const TINT = `#if defined( USE_COLOR )
	vColor = vec3( 1.0 ) * color.rgb;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= mix( vec3( 1.0 ), instanceColor.rgb, tintMask );
#endif`;

function partMaterial({ color, packed, normal }) {
  const material = new THREE.MeshStandardMaterial({ map: color, roughnessMap: packed, metalnessMap: packed, normalMap: normal, roughness: 1, metalness: 1, vertexColors: true });
  material.normalScale.set(PARTS.relief, -PARTS.relief);
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = injectInstead(injectAfter(shader.vertexShader, "#include <common>", "attribute float tintMask;"), "#include <color_vertex>", TINT);
  };
  material.customProgramCacheKey = () => "house-parts";
  return material;
}

const UP = new THREE.Vector3(0, 1, 0);

function matrixOf({ at: [x, y, z], yaw, size: [wide, high, deep] }) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, yaw), new THREE.Vector3(wide, high, deep));
}

const FARTHER = Object.freeze([1, 2]);
const MATRIX = 16;
const COLOR = 3;

const seats = (count, size) => new THREE.InstancedBufferAttribute(new Float32Array(count * size), size);

function batchOf(geometry, material) {
  const mesh = Object.assign(new THREE.InstancedMesh(geometry, material, PARTS.room), { count: 0, castShadow: true, receiveShadow: true, name: "house-parts" });
  mesh.instanceColor = seats(PARTS.room, COLOR);
  return mesh;
}

function grown(mesh, count) {
  const room = mesh.instanceMatrix.count;
  if (count <= room) return;
  mesh.dispose();
  const wider = Math.max(count, room * 2);
  Object.assign(mesh, { instanceMatrix: seats(wider, MATRIX), instanceColor: seats(wider, COLOR) });
}

function fill(mesh, pieces) {
  grown(mesh, pieces.length);
  pieces.forEach(({ matrix, color }, index) => {
    matrix.toArray(mesh.instanceMatrix.array, index * MATRIX);
    color.toArray(mesh.instanceColor.array, index * COLOR);
  });
  mesh.count = pieces.length;
  mesh.visible = pieces.length > 0;
  mesh.instanceMatrix.needsUpdate = true;
  mesh.instanceColor.needsUpdate = true;
  if (mesh.visible) mesh.computeBoundingSphere();
}

const pieceOf = (spot) => Object.freeze({ spot, matrix: matrixOf(spot), color: new THREE.Color(spot.tint ?? 0xffffff) });

function batchesOf(pieces, material) {
  const first = batchOf(pieces[0], material);
  return FARTHER.reduce((made, level) => [...made, pieces[level].index.count === pieces[level - 1].index.count ? made.at(-1) : batchOf(pieces[level], material)], [first]);
}

const weightOf = ([mesh, pieces]) => (mesh.geometry.index.count / 3) * pieces.length;

function smallOnes(lists) {
  const small = [...lists].filter(([, pieces]) => pieces.length > 0).map((entry) => ({ entry, weight: weightOf(entry) })).filter(({ weight }) => weight < PARTS.crumbs.most).sort((a, b) => a.weight - b.weight);
  const sums = small.reduce((all, { weight }) => [...all, (all.at(-1) ?? 0) + weight], []);
  return small.filter((_, nth) => sums[nth] <= PARTS.crumbs.total).map(({ entry }) => entry);
}

const levelAt = (reach, { at: [x, y, z] }, eye) => reach.findIndex((limit) => Math.hypot(x - eye.x, y - (eye.y ?? 0), z - eye.z) < limit);

export function createPartField(stock, reach) {
  const material = partMaterial(stock);
  const batches = new Map(Object.entries(stock.levels).map(([name, pieces]) => [name, batchesOf(pieces, material)]));
  const meshes = new Set([...batches.values()].flat());
  const crumbs = createCrumbs(material, PARTS.crumbs.total);
  const group = new THREE.Group().add(...meshes, crumbs.mesh);
  const placed = new Set();
  let last = null;

  function put(spot) {
    if (!batches.has(spot.part)) throw new Error(`街屋零件庫沒有：${spot.part}`);
    const piece = pieceOf(spot);
    placed.add(piece);
    return piece;
  }

  function arrange(eye) {
    const lists = new Map([...meshes].map((mesh) => [mesh, []]));
    placed.forEach((piece) => lists.get(batches.get(piece.spot.part)[levelAt(reach, piece.spot, eye)])?.push(piece));
    const small = smallOnes(lists);
    small.forEach(([mesh]) => lists.set(mesh, []));
    lists.forEach((pieces, mesh) => fill(mesh, pieces));
    crumbs.show(small.map(([mesh, pieces]) => [mesh.geometry, pieces]));
  }

  return Object.freeze({
    group,
    add(spots) {
      last = null;
      return spots.map(put);
    },
    remove(pieces) {
      last = null;
      pieces.forEach((piece) => placed.delete(piece));
    },
    follow(eye) {
      if (last && Math.hypot(eye.x - last.x, eye.z - last.z) < PARTS.step) return;
      last = { x: eye.x, z: eye.z };
      arrange(eye);
    },
  });
}
