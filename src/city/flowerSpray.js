// 灌木上的花：在指定線旁的灌木外表撒一簇簇小花卡（兩片交叉），整張圖併成一次繪製、高度是絕對值（GROUND_FIXED）；只有設定了 CITY.flowerSpray 的地點（見 docs/技術規範.md 第 9 節第 106 條）。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { QUALITY } from "../quality.js";
import { groundAt } from "./groundHeight.js";
import { distanceToSegment, hash } from "./planMath.js";
import { loadTexture } from "./textureLoad.js";

const CROSS = Object.freeze([0, Math.PI / 2]);
const TURN = Math.PI * 2;
const between = ([low, high], t) => low + (high - low) * t;
const nearLine = (x, z, line, reach) => line.some((point, index) => index > 0 && distanceToSegment(x, z, line[index - 1], point) < reach);

function clusterAt(centre, seed, S) {
  return Array.from({ length: S.cluster.count }, (_, k) => {
    const salt = seed * S.cluster.count + k;
    const offset = (axis) => (hash(salt, S.seed + 5 + axis) * 2 - 1) * S.cluster.spread;
    return { x: centre.x + offset(0), y: centre.y + offset(1), z: centre.z + offset(2), size: between(S.size, hash(salt, S.seed + 2)), yaw: hash(salt, S.seed + 3) * Math.PI, cell: S.cells[Math.floor(hash(salt, S.seed + 4) * S.cells.length)] };
  });
}

function flowersOn(shrub, index, S) {
  const [reach, tall] = [S.shrub.reach * shrub.scale * S.surface, S.shrub.height * shrub.scale];
  const middle = groundAt(shrub.x, shrub.z) + (shrub.y ?? 0) + tall / 2;
  return Array.from({ length: S.perShrub[QUALITY.id] }, (_, k) => {
    const seed = index * S.seedStep + k;
    const [turn, rise] = [hash(seed, S.seed) * TURN, between(S.rise, hash(seed, S.seed + 1))];
    const centre = { x: shrub.x + Math.cos(turn) * Math.cos(rise) * reach, z: shrub.z + Math.sin(turn) * Math.cos(rise) * reach, y: middle + Math.sin(rise) * (tall / 2) * S.surface };
    return clusterAt(centre, seed, S);
  }).flat();
}

function cardsOf({ x, y, z, size, yaw, cell }) {
  return CROSS.map((turn) => {
    const plane = new THREE.PlaneGeometry(size, size).rotateY(yaw + turn).translate(x, y, z);
    const uv = plane.getAttribute("uv");
    for (let index = 0; index < uv.count; index += 1) uv.setXY(index, between([cell[0], cell[2]], uv.getX(index)), between([cell[1], cell[3]], uv.getY(index)));
    return plane;
  });
}

export function buildFlowerSpray(spec, shrubs, report) {
  const group = new THREE.Group();
  group.name = "flower-spray";
  if (!spec || !spec.qualities.includes(QUALITY.id)) return group;
  const hosts = (shrubs ?? []).filter(({ x, z }) => spec.lines.some((line) => nearLine(x, z, line, spec.near)));
  const planes = hosts.flatMap((shrub, index) => flowersOn(shrub, index, spec)).flatMap(cardsOf);
  if (planes.length === 0) return group;
  const { texture, ready } = loadTexture(spec.atlas, "灌木花");
  ready.catch((error) => report(error.message));
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshStandardMaterial({ map: texture, color: spec.tint, alphaTest: spec.alphaTest, side: THREE.DoubleSide, roughness: spec.roughness });
  material.defines = { GROUND_FIXED: "" };
  group.add(fadedOut(new THREE.Mesh(mergeGeometries(planes), material), spec.hideBeyond?.[QUALITY.id]));
  return group;
}

// spec.hideBeyond：鏡頭離花叢中心超過這麼多公尺就整片不畫（見 docs/技術規範.md 第 9 節第 116 條）；沒設定一律畫。
function fadedOut(mesh, beyond) {
  if (!beyond) return mesh;
  mesh.geometry.computeBoundingSphere();
  const centre = mesh.geometry.boundingSphere.center;
  const lod = new THREE.LOD();
  lod.position.copy(centre);
  mesh.position.copy(centre).negate();
  lod.addLevel(mesh, 0);
  lod.addLevel(new THREE.Object3D(), beyond);
  return lod;
}
