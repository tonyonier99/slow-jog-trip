import * as THREE from "three";
import { createFoliageMaterial } from "../city/foliage.js";
import { hash } from "../city/planMath.js";
import { CAMPUS } from "./venueKitConfig.js";
import { GYM_SKIN, GYM_TERRACE_GREEN } from "./campusLookConfig.js";
import { drumLevels } from "./gymDrum.js";
import { bodyLevels } from "./gymSkin.js";
import { toWorld } from "./landmarkFootprint.js";

// 規則見 docs/技術規範.md 第 9 節第 76、77 條（主量體每層花台的植物：花台上一條葉片帶＋一叢叢往下垂的植物，全部併成一次繪製）。
const between = ([low, high], share) => low + (high - low) * share;

function stripsOf(fit, at) {
  const { height, glass } = CAMPUS.gym;
  const { band, rail, greens, stained } = GYM_SKIN;
  const side = Math.sign(at[0]) || 1;
  const cut = Math.max(0, fit.width / 2 - Math.abs(at[0]));
  const [shift, half] = [(-side * cut) / 2, ((fit.width - cut) * greens.share) / 2];
  const [inner, edge] = [fit.depth / 2 + band.out - rail.back - GYM_TERRACE_GREEN.hedge.depth, fit.depth / 2 + band.out + GYM_TERRACE_GREEN.curtain.out];
  const levels = bodyLevels(drumLevels(), glass, height - stained.crown.height).slice(0, greens.levels);
  return levels.flatMap((y, level) => greens.sides.map((face) => ({ y, from: shift - half, to: shift + half, inner: face * inner, edge: face * edge, face, seed: (level + 1) * 7919 + (face + 2) * 104729 })));
}

function pushQuad(out, fit, corners, tone) {
  const world = corners.map(([x, y, z]) => {
    const [wx, wz] = toWorld(fit, [x, z]);
    return [wx, y, wz];
  });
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

function pushClump(out, fit, { x, width, top, hang, out: reach, seed }) {
  const { taper, rows, droop, ragged: jag } = GYM_TERRACE_GREEN.clumps;
  const tone = clumpTone(seed, top, hang);
  const levelAt = (row) => top - (hang * row) / rows;
  const halfAt = (row) => (width / 2) * (1 - (taper * row) / rows);
  const depthAt = (row) => reach + (Math.sign(reach) * droop * row) / rows;
  const ragged = (row, side) => (row === rows ? hang * jag * (hash(seed + side, 22) - 0.5) : 0);
  for (let row = 0; row < rows; row += 1) {
    const [a, b] = [row, row + 1];
    pushQuad(out, fit, [[x - halfAt(b), levelAt(b) + ragged(b, 0), depthAt(b)], [x + halfAt(b), levelAt(b) + ragged(b, 1), depthAt(b)], [x + halfAt(a), levelAt(a), depthAt(a)], [x - halfAt(a), levelAt(a), depthAt(a)]], tone);
  }
}

function clumpsAlong({ y, from, to, edge, seed }) {
  const { width, gap, gapShare, hang, push } = GYM_TERRACE_GREEN.clumps;
  const top = y + GYM_SKIN.band.planter;
  const found = [];
  for (let x = from, index = 0; x < to; index += 1) {
    const key = seed + index * 31;
    const size = between(width, hash(key, 23));
    if (hash(key, 24) >= gapShare) found.push({ x: Math.min(x + size / 2, to), width: size, top, hang: between(hang, hash(key, 25) ** 1.5), out: edge + Math.sign(edge) * between(push, hash(key, 26)), seed: key });
    x += size * between(gap, hash(key, 27));
  }
  return found;
}

function pushStrip(out, fit, strip) {
  const { hedge } = GYM_TERRACE_GREEN;
  const { y, from, to, inner, edge } = strip;
  const [low, high] = [y + GYM_SKIN.band.planter - hedge.sink, y + GYM_SKIN.band.planter + hedge.height];
  const outer = edge - Math.sign(edge) * GYM_TERRACE_GREEN.curtain.out;
  const flat = () => new THREE.Color(GYM_TERRACE_GREEN.color).toArray();
  pushQuad(out, fit, [[from, low, outer], [to, low, outer], [to, high, outer], [from, high, outer]], flat);
  pushQuad(out, fit, [[from, high, inner], [to, high, inner], [to, high, outer], [from, high, outer]], flat);
  const { layer } = GYM_TERRACE_GREEN.clumps;
  clumpsAlong(strip).forEach((clump) => {
    pushClump(out, fit, clump);
    pushClump(out, fit, { ...clump, x: clump.x + clump.width * layer.shift, width: clump.width * layer.size, hang: clump.hang * layer.size, out: clump.out + Math.sign(clump.out) * layer.out, seed: clump.seed + layer.salt });
  });
}

export function terraceGreensMesh(fit, at) {
  const out = { positions: [], colors: [] };
  stripsOf(fit, at).forEach((strip) => pushStrip(out, fit, strip));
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
