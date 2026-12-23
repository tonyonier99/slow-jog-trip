// 規則見 docs/技術規範.md 第 9 節第 197 條「民權路花台」：長條葉的草本（照片是整排文殊蘭類的長葉），一叢一叢擺；流暢版照舊用灌木。
import * as THREE from "three";
import { placeInstances } from "../city/instances.js";
import { hash, insideRing } from "../city/planMath.js";
import { injectAfter } from "../shaderInject.js";
import { QUALITY } from "../quality.js";
import { LILY } from "./lilyBedConfig.js";

const TURN = Math.PI * 2;
const mix = ([low, high], share) => low + (high - low) * share;
const lerp = ([ax, az], [bx, bz], share) => [ax + (bx - ax) * share, az + (bz - az) * share];

function bladeRows(index) {
  const { blades, length, width, arch, profile } = LILY.plant;
  const yaw = (index / blades) * TURN + hash(index, LILY.salt) * 0.9;
  const long = mix(length, hash(index, LILY.salt + 1));
  const lean = mix(arch, hash(index, LILY.salt + 2));
  const [dx, dz] = [Math.cos(yaw), Math.sin(yaw)];
  return profile.map(({ along, wide }) => {
    const out = long * along * lean;
    const up = long * (along * Math.sqrt(1 - lean * lean * 0.7) - along * along * lean * 0.62);
    const half = (width * wide) / 2;
    return [[dx * out - dz * half, up, dz * out + dx * half], [dx * out + dz * half, up, dz * out - dx * half]];
  });
}

function flatGeometry(position, color) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position.flat(), 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color.flat(), 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(position.flatMap(() => [0, 1, 0]), 3));
  return geometry;
}

function bladeCorners(rows, shades) {
  return rows.slice(1).flatMap((far, step) => {
    const near = rows[step];
    const tip = step === rows.length - 2;
    const corners = tip ? [[near[0], 0], [near[1], 0], [far[0], 1]] : [[near[0], 0], [near[1], 0], [far[1], 1], [near[0], 0], [far[1], 1], [far[0], 1]];
    return corners.map(([point, ahead]) => [point, shades[step + ahead]]);
  });
}

function plantGeometry(shades) {
  const corners = Array.from({ length: LILY.plant.blades }, (_, index) => bladeRows(index)).flatMap((rows) => bladeCorners(rows, shades));
  return flatGeometry(corners.map(([point]) => point), corners.map(([, shade]) => shade));
}

// 一枝花：細莖頂端一圈往外開的白色花瓣。
function bloomGeometry({ stalk, thick, petals, length, width, green, white }) {
  const stem = [[-thick, 0, 0], [thick, 0, 0], [0, stalk, 0], [0, 0, -thick], [0, 0, thick], [0, stalk, 0]];
  const heads = Array.from({ length: petals }, (_, index) => {
    const [turn, rise] = [index * 2.4, 0.95 - (1.5 * index) / petals];
    const flat = Math.sqrt(Math.max(0, 1 - rise * rise));
    const [dx, dz] = [Math.cos(turn) * flat, Math.sin(turn) * flat];
    const end = [dx * length, stalk + rise * length, dz * length];
    return [[0, stalk, 0], [end[0] - (dz || 1) * width, end[1], end[2] + dx * width], [end[0] + (dz || 1) * width, end[1], end[2] - dx * width]];
  }).flat();
  return flatGeometry([...stem, ...heads], [...stem.map(() => green), ...heads.map(() => white)]);
}

function plantMaterial() {
  const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: LILY.roughness, vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <normal_fragment_begin>", "normal = normalize( vNormal );");
  };
  material.customProgramCacheKey = () => "lily-beds";
  return material;
}

function spotsIn([a, b, c, d], bed, { tints, density }) {
  const [long, deep] = [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(d[0] - a[0], d[1] - a[1])];
  const count = Math.round(long * deep * density);
  return Array.from({ length: count }, (_, index) => {
    const seed = bed * 5000 + index;
    const [along, across] = [(index + hash(seed, LILY.salt + 3)) / count, 0.1 + 0.8 * ((index % LILY.rows + hash(seed, LILY.salt + 4)) / LILY.rows)];
    const [x, z] = lerp(lerp(a, b, along), lerp(d, c, along), across);
    return { x, y: LILY.lift, z, yaw: hash(seed, LILY.salt + 5) * TURN, scale: mix(LILY.scale, hash(seed, LILY.salt + 6)), tint: tints[Math.floor(hash(seed, LILY.salt + 7) * tints.length)] };
  });
}

const instances = (geometry, spots) => placeInstances([{ geometry, material: plantMaterial(), tinted: true, loaded: true }], spots, { range: LILY.range });

function bloomingBeds({ rings, tints, density, shades, bloom }) {
  const spots = rings.flatMap((ring, bed) => spotsIn(ring, bed, { tints, density }));
  return [instances(plantGeometry(shades), spots), instances(bloomGeometry(bloom), spots.filter((_, index) => index % bloom.every === 0).map((spot) => ({ ...spot, tint: 0xffffff })))];
}

export function buildLilyBeds(rings) {
  const group = new THREE.Group();
  if (QUALITY.id === "low" || rings.length === 0) return group;
  const spots = rings.flatMap((ring, bed) => spotsIn(ring, bed, LILY)).filter(({ x, z }) => LILY.gaps.every((ring) => !insideRing(x, z, ring)));
  return group.add(instances(plantGeometry(LILY.plant.shades), spots), ...bloomingBeds(LILY.blooming));
}
