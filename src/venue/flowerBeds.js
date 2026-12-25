import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { hash, insideRing } from "../city/planMath.js";
import { loadTexture } from "../city/textureLoad.js";
import { FLOWER_BEDS, FLOWER_LOOK as LOOK } from "./flowerBedConfig.js";
import { pushRoseBushes } from "./roseBushes.js";
import { uploadOnce } from "../leanMemory.js";

const between = ([low, high], t) => low + (high - low) * t;
const UP = Object.freeze([0, 1, 0]);
const WHITE = Object.freeze([1, 1, 1]);

function cellUv(cell, [cols, rows]) {
  const [u0, v1] = [(cell % cols) / cols, 1 - Math.floor(cell / cols) / rows];
  return [[u0, v1 - 1 / rows], [u0 + 1 / cols, v1 - 1 / rows], [u0 + 1 / cols, v1], [u0, v1]];
}

function cardCorners([x, y, z], size, yaw, tilt) {
  const along = [Math.cos(yaw) * size / 2, 0, -Math.sin(yaw) * size / 2];
  const rise = [Math.sin(yaw) * Math.cos(tilt) * size / 2, Math.sin(tilt) * size / 2, Math.cos(yaw) * Math.cos(tilt) * size / 2];
  const at = (a, b) => [x + along[0] * a + rise[0] * b, y + along[1] * a + rise[1] * b, z + along[2] * a + rise[2] * b];
  return [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)];
}

export function pushCard(out, centre, size, yaw, tilt, { cell, grid }, tint = WHITE) {
  const corners = cardCorners(centre, size, yaw, tilt);
  const uv = cellUv(cell, grid);
  [0, 1, 2, 0, 2, 3].forEach((index) => {
    out.position.push(...corners[index]);
    out.normal.push(...UP);
    out.uv.push(...uv[index]);
    out.color.push(...tint);
  });
}

function scatter(out, { ring, lift, grid = LOOK.grid }, bedIndex, { density, sizes, heights, tilts, cells, salt, tint }) {
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  const [x0, z0, w, d] = [Math.min(...xs), Math.min(...zs), Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)];
  const count = Math.round(w * d * density);
  for (let index = 0; index < count; index += 1) {
    const seed = bedIndex * 100000 + index;
    const [x, z] = [x0 + hash(seed, salt) * w, z0 + hash(seed, salt + 1) * d];
    if (!insideRing(x, z, ring)) continue;
    const cell = cells[Math.floor(hash(seed, salt + 2) * cells.length)];
    pushCard(out, [x, lift + between(heights, hash(seed, salt + 3)), z], between(sizes, hash(seed, salt + 4)), hash(seed, salt + 5) * Math.PI * 2, between(tilts, hash(seed, salt + 6)), { cell, grid }, tint);
  }
}

function bedGeometry(beds) {
  const out = { position: [], normal: [], uv: [], color: [] };
  beds.filter(({ bushes }) => bushes).forEach((bed) => pushRoseBushes(out, bed, LOOK));
  beds.forEach((bed, index) => {
    if (bed.bushes) return;
    const flowers = { ...LOOK.flowerKind, ...(bed.flowers ?? {}) };
    scatter(out, bed, index, { density: LOOK.leafDensity, sizes: LOOK.leafSize, heights: LOOK.leafHeight, tilts: LOOK.leafTilt, cells: LOOK.leaves, salt: LOOK.salt, ...bed.leaf });
    scatter(out, bed, index, { density: flowers.density, sizes: flowers.size, heights: flowers.heights ?? LOOK.flowerHeight, tilts: flowers.tilts ?? LOOK.flowerTilt, cells: flowers.cells ?? LOOK.flowers, salt: LOOK.salt + 10, tint: flowers.tint });
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(out.position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(out.normal, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(out.color, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(out.uv, 2));
  return geometry;
}

function bedMaterial(atlas) {
  const { texture } = loadTexture(atlas, "花圃");
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: texture, vertexColors: true, alphaTest: LOOK.alphaTest, side: THREE.DoubleSide, roughness: LOOK.roughness });
}

export const hasFlowerBeds = (venueId) => QUALITY.id !== "low" && Boolean(FLOWER_BEDS[venueId]);

export function buildFlowerBeds(venueId) {
  const beds = FLOWER_BEDS[venueId];
  const atlases = [...new Set(beds.map(({ atlas = LOOK.atlas }) => atlas))];
  const materials = new Map(atlases.map((atlas) => [atlas, bedMaterial(atlas)]));
  const clusters = [...new Set(beds.map(({ cluster }) => cluster))];
  const group = new THREE.Group();
  group.name = "flowerBeds";
  clusters.forEach((cluster) => {
    const members = beds.filter((bed) => bed.cluster === cluster);
    const mesh = new THREE.Mesh(uploadOnce(bedGeometry(members)), materials.get(members[0].atlas ?? LOOK.atlas));
    mesh.receiveShadow = true;
    group.add(members[0].view ? nearOnly(mesh, members[0].view) : mesh);
  });
  return group;
}

function nearOnly(mesh, view) {
  mesh.geometry.computeBoundingSphere();
  const { center } = mesh.geometry.boundingSphere;
  mesh.position.copy(center).negate();
  const lod = new THREE.LOD();
  lod.position.copy(center);
  lod.addLevel(mesh, 0);
  lod.addLevel(new THREE.Object3D(), view);
  return lod;
}
