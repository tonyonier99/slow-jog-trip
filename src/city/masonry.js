import * as THREE from "three";
import { BANK, WATERSIDE } from "./watersideConfig.js";
import { withBankWear } from "./bankWear.js";
import { UPRIGHT_WALL } from "./qijiaochuanBanks.js";

const DRY = Object.freeze([1, 1, 1]);
const UPRIGHT_TONE = UPRIGHT_WALL.tone;
const TRIANGLES = Object.freeze([0, 1, 2, 0, 2, 3]);
const BOX_FACES = Object.freeze([
  Object.freeze({ corners: [0, 1, 2, 3], axes: ["s", "y"] }),
  Object.freeze({ corners: [5, 4, 7, 6], axes: ["s", "y"] }),
  Object.freeze({ corners: [4, 0, 3, 7], axes: ["t", "y"] }),
  Object.freeze({ corners: [1, 5, 6, 2], axes: ["t", "y"] }),
  Object.freeze({ corners: [3, 2, 6, 7], axes: ["s", "t"] }),
]);

export const createMasonry = () => ({ position: [], uv: [], color: [] });

const shadeAt = (y, waterline, tone) => (y <= waterline ? WATERSIDE.wall.wet.map((wet, index) => wet * tone[index]) : tone);

export function pushQuad(buffers, corners, uvs, waterline, tone = DRY) {
  TRIANGLES.forEach((corner) => {
    buffers.position.push(...corners[corner]);
    buffers.uv.push(uvs[corner][0] / BANK.tile, uvs[corner][1] / BANK.tile);
    buffers.color.push(...shadeAt(corners[corner][1], waterline, tone));
  });
}

export function pushWall(buffers, { a, b, out, start, upright }, [top, bottom], lean, waterline) {
  const slant = Math.hypot(top - bottom, lean);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const foot = ([x, z]) => [x - out[0] * lean, bottom, z - out[1] * lean];
  pushQuad(buffers, [[a[0], top, a[1]], [b[0], top, b[1]], foot(b), foot(a)], [[start, 0], [start + length, 0], [start + length, -slant], [start, -slant]], waterline, upright ? UPRIGHT_TONE : DRY);
}

export function pushBlock(buffers, frame, [s0, s1], [y0, y1], [t0, t1], waterline) {
  const { origin, along, out } = frame;
  const spots = [[s0, y0, t0], [s1, y0, t0], [s1, y1, t0], [s0, y1, t0], [s0, y0, t1], [s1, y0, t1], [s1, y1, t1], [s0, y1, t1]].map(([s, y, t]) => ({ s, y, t }));
  const place = ({ s, y, t }) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];
  BOX_FACES.forEach(({ corners, axes }) => {
    const picked = corners.map((corner) => spots[corner]);
    pushQuad(buffers, picked.map(place), picked.map((spot) => [spot[axes[0]], spot[axes[1]]]), waterline);
  });
}

export function masonryMesh(buffers, textures) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(buffers.position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(buffers.uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(buffers.color, 3));
  geometry.computeVertexNormals();
  const plain = new THREE.MeshStandardMaterial({ ...textures.set(BANK.texture), color: BANK.tint, vertexColors: true, side: THREE.DoubleSide });
  const material = BANK.wear ? withBankWear(plain, { tile: BANK.tile, waterline: -BANK.drop, top: WATERSIDE.wall.top }) : plain;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}
