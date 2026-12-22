import * as THREE from "three";
import { createFoliageMaterial } from "../city/foliage.js";
import { hash } from "../city/planMath.js";
import { GYM_TERRACE_GREEN } from "./campusLookConfig.js";
import { GYM_PLANTERS } from "./gymHallConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 76、77 條（主量體每層花台的植物：花台上一條葉片帶＋一叢叢往下垂的植物，全部併成一次繪製）。
const between = ([low, high], share) => low + (high - low) * share;

// 見 docs/技術規範.md 第 9 節第 192 條「花台」：每條花台自己的走向與外側，座標一律世界座標。
function stripOf({ line: [[ax, az], [bx, bz]], out: [ox, oz], y, seed }) {
  const length = Math.hypot(bx - ax, bz - az);
  const [dx, dz] = [(bx - ax) / length, (bz - az) / length];
  const world = ([x, top, reach]) => [ax + dx * x + ox * reach, top, az + dz * x + oz * reach];
  return { y, from: 0, to: length, inner: -GYM_TERRACE_GREEN.hedge.depth, edge: GYM_TERRACE_GREEN.curtain.out, seed, world };
}

function pushQuad(out, toWorld, corners, tone) {
  const world = corners.map(toWorld);
  [0, 1, 2, 0, 2, 3].forEach((index) => {
    out.positions.push(...world[index]);
    out.colors.push(...tone(corners[index][1]));
  });
}

function clumpTone(seed, top, hang) {
  const { tones, fade } = GYM_TERRACE_GREEN.clumps;
  const base = new THREE.Color(GYM_TERRACE_GREEN.color).multiplyScalar(tones[Math.floor(hash(seed, 21) * tones.length)]);
  return (y) => base.clone().multiplyScalar(1 - fade * Math.min(1, (top - y) / Math.max(hang, 0.01))).toArray();
}

function pushClump(out, toWorld, { x, width, top, hang, out: reach, seed }) {
  const { taper, rows, droop, ragged: jag } = GYM_TERRACE_GREEN.clumps;
  const tone = clumpTone(seed, top, hang);
  const levelAt = (row) => top - (hang * row) / rows;
  const halfAt = (row) => (width / 2) * (1 - (taper * row) / rows);
  const depthAt = (row) => reach + (Math.sign(reach) * droop * row) / rows;
  const ragged = (row, side) => (row === rows ? hang * jag * (hash(seed + side, 22) - 0.5) : 0);
  for (let row = 0; row < rows; row += 1) {
    const [a, b] = [row, row + 1];
    pushQuad(out, toWorld, [[x - halfAt(b), levelAt(b) + ragged(b, 0), depthAt(b)], [x + halfAt(b), levelAt(b) + ragged(b, 1), depthAt(b)], [x + halfAt(a), levelAt(a), depthAt(a)], [x - halfAt(a), levelAt(a), depthAt(a)]], tone);
  }
}

function clumpsAlong({ y, from, to, edge, seed }) {
  const { width, gap, gapShare, hang, push } = GYM_TERRACE_GREEN.clumps;
  const top = y;
  const found = [];
  for (let x = from, index = 0; x < to; index += 1) {
    const key = seed + index * 31;
    const size = between(width, hash(key, 23));
    if (hash(key, 24) >= gapShare) found.push({ x: Math.min(x + size / 2, to), width: size, top, hang: between(hang, hash(key, 25) ** 1.5), out: edge + Math.sign(edge) * between(push, hash(key, 26)), seed: key });
    x += size * between(gap, hash(key, 27));
  }
  return found;
}

function pushStrip(out, strip) {
  const { hedge } = GYM_TERRACE_GREEN;
  const { y, from, to, inner, edge, world: toWorld } = strip;
  const [low, high] = [y - hedge.sink, y + hedge.height];
  const outer = edge - Math.sign(edge) * GYM_TERRACE_GREEN.curtain.out;
  const flat = () => new THREE.Color(GYM_TERRACE_GREEN.color).toArray();
  pushQuad(out, toWorld, [[from, low, outer], [to, low, outer], [to, high, outer], [from, high, outer]], flat);
  pushQuad(out, toWorld, [[from, high, inner], [to, high, inner], [to, high, outer], [from, high, outer]], flat);
  const { layer } = GYM_TERRACE_GREEN.clumps;
  clumpsAlong(strip).forEach((clump) => {
    pushClump(out, toWorld, clump);
    pushClump(out, toWorld, { ...clump, x: clump.x + clump.width * layer.shift, width: clump.width * layer.size, hang: clump.hang * layer.size, out: clump.out + Math.sign(clump.out) * layer.out, seed: clump.seed + layer.salt });
  });
}

export function terraceGreensMesh() {
  const out = { positions: [], colors: [] };
  GYM_PLANTERS.map(stripOf).forEach((strip) => pushStrip(out, strip));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(out.positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(out.colors, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(out.positions.map((_, index) => GYM_TERRACE_GREEN.normal[index % 3]), 3));
  const material = createFoliageMaterial();
  material.vertexColors = true;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = GYM_TERRACE_GREEN.shadow;
  return mesh;
}
