import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { hash } from "../city/planMath.js";
import { extendShader, injectAfter } from "../shaderInject.js";
import { tuftGeometry, tuftMaterial } from "../city/riverTufts.js";
import { DRAPE_LOOK, DRAPE_SHEET, DRAPE_STYLES, WEEDS } from "./laneGreensConfig.js";
import { paintDrape } from "./vinePaint.js";

const UP = new THREE.Vector3(0, 1, 0);
const pick = ([low, high], share) => low + (high - low) * share;
const smooth = (t) => t * t * (3 - 2 * t);

function noise(a, b, salt) {
  const [ia, ib] = [Math.floor(a), Math.floor(b)];
  const [fa, fb] = [smooth(a - ia), smooth(b - ib)];
  const corner = (i, j) => hash((ia + i) * 57 + (ib + j) * 131, salt);
  const low = pick([corner(0, 0), corner(1, 0)], fa);
  return pick([low, pick([corner(0, 1), corner(1, 1)], fa)], fb) - 0.5;
}

export function along(points, at) {
  const next = points.findIndex(([place]) => place > at);
  if (next === -1) return points.at(-1)[1];
  if (next === 0) return points[0][1];
  const [[a0, v0], [a1, v1]] = [points[next - 1], points[next]];
  return v0 + ((v1 - v0) * (at - a0)) / (a1 - a0);
}

function section(style, hem, top) {
  const shoulder = top - style.rim;
  const front = Array.from({ length: style.rows + 1 }, (_, index) => index / style.rows).map((share) => [along(style.front, share), hem + (shoulder - hem) * share]);
  return [...front, ...style.crown.map(([out, lift]) => [out, top + lift])];
}

function arcs(points) {
  return points.reduce((done, [out, y], index) => (index === 0 ? [0] : [...done, done.at(-1) + Math.hypot(out - points[index - 1][0], y - points[index - 1][1])]), []);
}

function stations({ line, out }, step) {
  const segments = line.slice(1).map((to, index) => [line[index], to]);
  return segments.flatMap(([a, b], index) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const side = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
    const normal = side[0] * out[0] + side[1] * out[1] >= 0 ? side : [-side[0], -side[1]];
    const count = Math.ceil(length / step);
    return Array.from({ length: count + (index === segments.length - 1 ? 1 : 0) }, (_, at) => ({ x: a[0] + ((b[0] - a[0]) * at) / count, z: a[1] + ((b[1] - a[1]) * at) / count, normal }));
  });
}

function drapeColumn(spot, run, style, ends) {
  const { lump, fine, wave, hem, salt } = style;
  const s = spot.x;
  const edge = Math.min(1, Math.min(s - ends[0], ends[1] - s) / style.taper + 0.05);
  const top = style.top + noise(s / wave.along, 0, salt) * 2 * wave.reach;
  const low = along(run.hem, s) + noise(s / hem.along, 3, salt + 1) * 2 * hem.reach;
  const points = section(style, Math.min(top - 0.5, low + (1 - edge) * 0.8), top);
  const lengths = arcs(points);
  return points.map(([out, y], index) => {
    const arc = lengths[index];
    const puff = noise(s / lump.along, arc / lump.up, salt + 2) * 2 * lump.reach + noise(s / fine.along, arc / fine.up, salt + 3) * 2 * fine.reach;
    const reach = (out + Math.sign(out) * puff) * (0.65 + 0.35 * edge);
    const shade = pick(style.shades, noise(s / 0.9, arc / 0.5, salt + 4) + 0.5) * (0.82 + 0.18 * Math.min(1, index / style.rows));
    return { point: [spot.x + spot.normal[0] * reach, y + (index > style.rows ? puff * 0.6 : 0), spot.z + spot.normal[1] * reach], uv: [s / DRAPE_SHEET.tile, Math.min(0.995, arc / DRAPE_SHEET.tall)], shade };
  });
}

function drapeGeometry(run) {
  const style = DRAPE_STYLES[run.drape];
  if (!style) throw new Error(`藤幕沒有「${run.drape}」這種樣式`);
  const xs = run.line.map(([x]) => x);
  const ends = run.ends ?? [Math.min(...xs), Math.max(...xs)];
  const columns = stations(run, style.step).map((spot) => drapeColumn(spot, run, style, ends));
  const tall = columns[0].length;
  const vertices = columns.flat();
  const cells = columns.slice(1).flatMap((_, col) => Array.from({ length: tall - 1 }, (_unused, row) => col * tall + row).flatMap((a) => [a, a + tall, a + 1, a + 1, a + tall, a + tall + 1]));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices.flatMap(({ point }) => point), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(vertices.flatMap(({ uv }) => uv), 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(vertices.flatMap(({ shade }) => style.tint.map((part) => part * shade)), 3));
  geometry.setIndex(cells);
  geometry.computeVertexNormals();
  return geometry;
}

const painted = new WeakMap();
const SOFT_SUN = `reflectedLight.directDiffuse *= ${DRAPE_LOOK.sun.toFixed(3)};\nreflectedLight.directSpecular *= ${DRAPE_LOOK.shine.toFixed(3)};`;

function drapeMaterial(image) {
  if (painted.has(image)) return painted.get(image);
  const map = new THREE.CanvasTexture(paintDrape(image, DRAPE_SHEET));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = DRAPE_LOOK.anisotropy;
  const plain = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: DRAPE_LOOK.roughness, alphaTest: DRAPE_LOOK.alphaTest, side: THREE.DoubleSide });
  const material = extendShader(plain, "vine-drape-sun", (shader) => {
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <lights_fragment_end>", SOFT_SUN);
  });
  painted.set(image, material);
  return material;
}

function drapeMeshes(runs, kit) {
  if (runs.length === 0) return [];
  const mesh = new THREE.Mesh(mergeGeometries(runs.map(drapeGeometry)), drapeMaterial(kit.textures.leaves.image));
  mesh.name = "vineDrape";
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return [mesh];
}

function clump({ at: [x, z], count, reach: [wide, deep], tall }, index) {
  return Array.from({ length: count }, (_, order) => {
    const seed = index * 97 + order + Math.round(Math.abs(x) * 13);
    const share = hash(seed, WEEDS.salt) * 2 - 1;
    return { x: x + share * wide, z: z + (hash(seed, WEEDS.salt + 1) * 2 - 1) * deep, size: pick(tall, hash(seed, WEEDS.salt + 2)) * (1 - 0.45 * Math.abs(share)), yaw: hash(seed, WEEDS.salt + 3) * Math.PI * 2, tint: WEEDS.tints[Math.floor(hash(seed, WEEDS.salt + 4) * WEEDS.tints.length)] };
  });
}

function weedMeshes(runs) {
  if (!WEEDS.on || runs.length === 0) return [];
  const spots = runs.flatMap(({ tufts }) => tufts).flatMap(clump);
  const mesh = new THREE.InstancedMesh(tuftGeometry(), tuftMaterial(), spots.length);
  spots.forEach(({ x, z, size, yaw, tint }, index) => {
    mesh.setMatrixAt(index, new THREE.Matrix4().compose(new THREE.Vector3(x, 0.03, z), new THREE.Quaternion().setFromAxisAngle(UP, yaw), new THREE.Vector3(size, size * WEEDS.stretch, size)));
    mesh.setColorAt(index, new THREE.Color(tint).multiplyScalar(WEEDS.glow));
  });
  mesh.receiveShadow = true;
  mesh.computeBoundingSphere();
  return [mesh];
}

export const laneGreenMeshes = (runs, kit) => [...drapeMeshes(runs.filter(({ drape }) => drape), kit), ...weedMeshes(runs.filter(({ tufts }) => tufts))];
