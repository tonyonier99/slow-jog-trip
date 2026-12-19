// 規則見 docs/技術規範.md 第 9 節第 104 條「花圃」：花圃範圍內撒葉片與花朵小卡片，合成一個網格；流暢版不畫。
import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { hash, insideRing } from "../city/planMath.js";
import { loadTexture } from "../city/textureLoad.js";
import { FLOWER_BEDS, FLOWER_LOOK as LOOK } from "./flowerBedConfig.js";

const between = ([low, high], t) => low + (high - low) * t;
const UP = Object.freeze([0, 1, 0]);

function cellUv(cell) {
  const [cols, rows] = LOOK.grid;
  const [u0, v1] = [(cell % cols) / cols, 1 - Math.floor(cell / cols) / rows];
  return [[u0, v1 - 1 / rows], [u0 + 1 / cols, v1 - 1 / rows], [u0 + 1 / cols, v1], [u0, v1]];
}

function cardCorners([x, y, z], size, yaw, tilt) {
  const along = [Math.cos(yaw) * size / 2, 0, -Math.sin(yaw) * size / 2];
  const rise = [Math.sin(yaw) * Math.cos(tilt) * size / 2, Math.sin(tilt) * size / 2, Math.cos(yaw) * Math.cos(tilt) * size / 2];
  const at = (a, b) => [x + along[0] * a + rise[0] * b, y + along[1] * a + rise[1] * b, z + along[2] * a + rise[2] * b];
  return [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)];
}

function pushCard(out, centre, size, yaw, tilt, cell) {
  const corners = cardCorners(centre, size, yaw, tilt);
  const uv = cellUv(cell);
  [0, 1, 2, 0, 2, 3].forEach((index) => {
    out.position.push(...corners[index]);
    out.normal.push(...UP);
    out.uv.push(...uv[index]);
  });
}

function scatter(out, bed, bedIndex, { density, sizes, heights, tilts, cells, salt }) {
  const xs = bed.map(([x]) => x);
  const zs = bed.map(([, z]) => z);
  const [x0, z0, w, d] = [Math.min(...xs), Math.min(...zs), Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)];
  const count = Math.round(w * d * density);
  for (let index = 0; index < count; index += 1) {
    const seed = bedIndex * 100000 + index;
    const [x, z] = [x0 + hash(seed, salt) * w, z0 + hash(seed, salt + 1) * d];
    if (!insideRing(x, z, bed)) continue;
    const cell = cells[Math.floor(hash(seed, salt + 2) * cells.length)];
    pushCard(out, [x, between(heights, hash(seed, salt + 3)), z], between(sizes, hash(seed, salt + 4)), hash(seed, salt + 5) * Math.PI * 2, between(tilts, hash(seed, salt + 6)), cell);
  }
}

function bedGeometry(beds) {
  const out = { position: [], normal: [], uv: [] };
  beds.forEach((bed, index) => {
    scatter(out, bed, index, { density: LOOK.leafDensity, sizes: LOOK.leafSize, heights: LOOK.leafHeight, tilts: LOOK.leafTilt, cells: LOOK.leaves, salt: LOOK.salt });
    scatter(out, bed, index, { density: LOOK.flowerDensity, sizes: LOOK.flowerSize, heights: LOOK.flowerHeight, tilts: LOOK.flowerTilt, cells: LOOK.flowers, salt: LOOK.salt + 10 });
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(out.position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(out.normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(out.uv, 2));
  return geometry;
}

function bedMaterial() {
  const { texture } = loadTexture(LOOK.atlas, "花圃");
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: texture, alphaTest: LOOK.alphaTest, side: THREE.DoubleSide, roughness: LOOK.roughness });
}

export const hasFlowerBeds = (venueId) => QUALITY.id !== "low" && Boolean(FLOWER_BEDS[venueId]);

export function buildFlowerBeds(venueId) {
  const mesh = new THREE.Mesh(bedGeometry(FLOWER_BEDS[venueId]), bedMaterial());
  mesh.name = "flowerBeds";
  mesh.receiveShadow = true;
  return mesh;
}
