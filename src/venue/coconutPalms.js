import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { COCONUT_PALM, PALM_ROWS } from "./palmConfig.js";
import { CITY } from "../city/cityConfig.js";
import { leafCardMesh } from "../city/palmFronds.js";

// 規則見 docs/技術規範.md 第 9 節第 57 條；葉子改用葉片卡見第 59 條。
const TAU = 2 * Math.PI;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const between = ([low, high], share) => low + (high - low) * share;
const add = (a, b, scale = 1) => [a[0] + b[0] * scale, a[1] + b[1] * scale, a[2] + b[2] * scale];
const detail = (level) => {
  if (QUALITY.id === "low") return { ...COCONUT_PALM.crown, ...COCONUT_PALM.low };
  return level === "far" ? { ...COCONUT_PALM.crown, ...COCONUT_PALM.far } : { ...COCONUT_PALM.crown, sides: COCONUT_PALM.trunk.sides };
};

function createSink() {
  const position = [];
  const color = [];
  const tri = (a, b, c, tint) => {
    position.push(...a, ...b, ...c);
    [a, b, c].forEach(() => color.push(tint.r, tint.g, tint.b));
  };
  return { position, color, tri, quad: (a, b, c, d, tint) => [tri(a, b, c, tint), tri(a, c, d, tint)] };
}

function ringAt(centre, radius, sides) {
  return Array.from({ length: sides }, (_, side) => {
    const angle = (side / sides) * TAU;
    return [centre[0] + Math.cos(angle) * radius, centre[1], centre[2] + Math.sin(angle) * radius];
  });
}

const styleOf = (base) => COCONUT_PALM.styles[base[3]] ?? null;

function shaft(sink, top, sides, { length, radius, color }) {
  const tint = new THREE.Color(color);
  const [low, high] = [ringAt(top, radius, sides), ringAt([top[0], top[1] + length, top[2]], radius * 0.85, sides)];
  high.forEach((point, side) => sink.quad(low[side], point, high[(side + 1) % sides], low[(side + 1) % sides], tint));
  return [top[0], top[1] + length, top[2]];
}

const inZone = ([x, z], [x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1;

// 規則見 docs/技術規範.md 第 9 節第 109 條（PALM_ROWS 該場地有 trunk 就改椰子樹幹高度與傾斜，沒設照舊）；trunkZones 見第 173 條。
function trunkSpec(base) {
  const style = styleOf(base);
  if (style) return { ...COCONUT_PALM.trunk, ...style.trunk };
  const rows = PALM_ROWS[CITY.venue];
  const zone = (rows?.trunkZones ?? []).find((item) => inZone(base, item.clip));
  return { ...COCONUT_PALM.trunk, ...(rows?.trunk ?? {}), ...(zone?.trunk ?? {}) };
}

function axisOf(base, seed, spec) {
  const height = between(spec.height, hash(seed, 1));
  const lean = between(spec.lean, hash(seed, 2));
  const heading = hash(seed, 3) * TAU;
  const bow = spec.bow ? between(spec.bow, hash(seed, 4)) : 0;
  const side = heading + Math.PI / 2;
  return (share) => {
    const tilt = lean * Math.sin(share * Math.PI * 0.5);
    const sway = bow * Math.sin(share * Math.PI * 2);
    return [base[0] + Math.cos(heading) * tilt + Math.cos(side) * sway, height * share, base[1] + Math.sin(heading) * tilt + Math.sin(side) * sway];
  };
}

function ringTone(spec, seed) {
  const bark = new THREE.Color(spec.color);
  const scar = bark.clone().multiplyScalar(spec.scar);
  const foot = spec.footShade ?? [0, 0];
  return (ring, share) => {
    const tone = (ring % 2 === 0 ? bark : scar).clone();
    const mottle = spec.mottle ? 1 - spec.mottle * hash(seed * 97 + ring, 5) : 1;
    const dirt = share < foot[0] ? 1 - foot[1] * (1 - share / foot[0]) : 1;
    return tone.multiplyScalar(mottle * dirt);
  };
}

function trunk(sink, base, seed, sides) {
  const style = styleOf(base);
  const spec = trunkSpec(base);
  const axisAt = axisOf(base, seed, spec);
  const radius = (share) => (share < spec.foot ? spec.base + (spec.mid - spec.base) * (share / spec.foot) : spec.mid + (spec.top - spec.mid) * ((share - spec.foot) / (1 - spec.foot)));
  const toneAt = ringTone(spec, seed);
  const rings = Array.from({ length: spec.rings + 1 }, (_, ring) => ring / spec.rings).map((share) => ringAt(axisAt(share), radius(share), sides));
  rings.slice(1).forEach((upper, ring) => {
    const tint = toneAt(ring, ring / spec.rings);
    upper.forEach((point, side) => {
      const next = (side + 1) % sides;
      sink.quad(rings[ring][side], point, upper[next], rings[ring][next], tint);
    });
  });
  return style ? shaft(sink, axisAt(1), sides, style.shaft) : axisAt(1);
}

function nuts(sink, top, seed) {
  const { count, radius, drop, spread, color } = COCONUT_PALM.nuts;
  const tint = new THREE.Color(color);
  Array.from({ length: count }, (_, index) => {
    const angle = index * GOLDEN + hash(seed, 9) * TAU;
    const centre = [top[0] + Math.cos(angle) * spread, top[1] - drop, top[2] + Math.sin(angle) * spread];
    const up = add(centre, [0, radius, 0]);
    const low = add(centre, [0, -radius, 0]);
    const ring = ringAt(centre, radius, 4);
    ring.forEach((point, side) => {
      const next = ring[(side + 1) % ring.length];
      sink.tri(up, next, point, tint);
      sink.tri(low, point, next, tint);
    });
  });
}

// 規則見 docs/技術規範.md 第 9 節第 91、94 條（PALM_ROWS 該場地有 crownVary 才讓每棵樹冠不同、leaf 才讓每片葉不同，沒設定照舊）。
function variedCrown(crown, seed) {
  const vary = PALM_ROWS[CITY.venue]?.crownVary;
  if (!vary) return crown;
  const scale = between(vary.length, hash(seed, 21));
  const fronds = Math.round(crown.fronds * between(vary.fronds, hash(seed, 22)) / COCONUT_PALM.crown.fronds);
  const elevationDeg = [between(vary.top, hash(seed, 24)), crown.elevationDeg[1]];
  return { ...crown, length: crown.length.map((value) => value * scale), droop: between(vary.droop, hash(seed, 23)), fronds, elevationDeg, ...(vary.leaf ? { leaf: vary.leaf } : {}) };
}

export function coconutPieces(spots, level = "near") {
  const spec = detail(level);
  return spots.map((base, index) => {
    const sink = createSink();
    const seed = index + 101;
    const style = styleOf(base);
    const top = trunk(sink, base, seed, spec.sides);
    if (QUALITY.id !== "low" && level !== "far" && style?.nuts !== false) nuts(sink, top, seed);
    return { root: [base[0], base[1]], position: sink.position, color: sink.color, crown: { top, seed, crown: style ? { ...spec, ...style.crown } : variedCrown(spec, seed) } };
  });
}

export const coconutMaterial = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: COCONUT_PALM.roughness, side: THREE.DoubleSide });

function coconutGeometry(spots) {
  const pieces = coconutPieces(spots);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pieces.flatMap((piece) => piece.position), 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(pieces.flatMap((piece) => piece.color), 3));
  geometry.computeVertexNormals();
  return { geometry, crowns: pieces.map((piece) => piece.crown) };
}

export function withCoconuts(palms, spots) {
  if (spots.length === 0) return palms;
  const { geometry, crowns } = coconutGeometry(spots);
  const fan = palms.children[0] ?? null;
  const mesh = fan ? new THREE.Mesh(mergeGeometries([fan.geometry, geometry]), fan.material) : new THREE.Mesh(geometry, coconutMaterial());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return new THREE.Group().add(mesh, leafCardMesh(crowns, "frond"));
}
