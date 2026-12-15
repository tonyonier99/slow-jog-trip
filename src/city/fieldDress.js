// 規則見 docs/技術規範.md 第 9 節第 46 條（菜畦上的低矮作物、田埂）。
import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { TREE_LOOK } from "./cityConfig.js";
import { fieldPlots } from "./cityGeometry.js";
import { placeInstances } from "./instances.js";
import { hash, insideRing, openRing, segmentsOf } from "./planMath.js";
import { CROPS as C, FIELD_LOOK } from "./qijiaochuanLook.js";
import { createStrip } from "./ribbon.js";
import { areaTile } from "./areaMaterial.js";
import { loadTexture } from "./textureLoad.js";

const BUND_KIND = "green";
const BLADES = 2;

function cardGeometry() {
  const positions = [];
  const uvs = [];
  for (let blade = 0; blade < BLADES; blade += 1) {
    const angle = (blade / BLADES) * Math.PI;
    const [x, z] = [Math.cos(angle) / 2, Math.sin(angle) / 2];
    const corners = [[-x, 0, -z, 0, 0], [x, 0, z, 1, 0], [x, C.tall, z, 1, 1], [-x, C.tall, -z, 0, 1]];
    [0, 1, 2, 0, 2, 3].forEach((index) => {
      positions.push(...corners[index].slice(0, 3));
      uvs.push(...corners[index].slice(3));
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(positions.map((_, index) => (index % 3 === 1 ? 1 : 0)), 3));
  return geometry;
}

function plotBounds(open, along, across) {
  const u = open.map(([x, z]) => x * along[0] + z * along[1]);
  const v = open.map(([x, z]) => x * across[0] + z * across[1]);
  return { u: [Math.min(...u), Math.max(...u)], v: [Math.min(...v), Math.max(...v)] };
}

function plantsOf({ ring, rows, spacing }, plotIndex) {
  const open = openRing(ring);
  const length = Math.hypot(rows[0], rows[1]) || 1;
  const across = [rows[0] / length, rows[1] / length];
  const along = [-across[1], across[0]];
  const bounds = plotBounds(open, along, across);
  const centre = (FIELD_LOOK.bed.share / 2) * spacing;
  const plants = [];
  for (let row = Math.ceil(bounds.v[0] / spacing); row * spacing < bounds.v[1]; row += 1) {
    for (let u = bounds.u[0], step = 0; u < bounds.u[1]; u += C.along, step += 1) {
      const key = plotIndex * 100003 + row * 977 + step;
      if (hash(key, C.salts.skip) < C.skip) continue;
      const jitter = (hash(key, C.salts.turn) - 0.5) * C.jitter * 2;
      const [a, v] = [u + jitter, row * spacing + centre];
      const [x, z] = [along[0] * a + across[0] * v, along[1] * a + across[1] * v];
      if (insideRing(x, z, open)) plants.push({ x, z, yaw: hash(key, C.salts.turn) * Math.PI * 2, scale: C.size[0] + hash(key, C.salts.size) * (C.size[1] - C.size[0]) });
    }
  }
  return plants;
}

function cropMaterial() {
  const { texture } = loadTexture(TREE_LOOK.cards.texture, "菜畦作物");
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: texture, color: C.tint, alphaTest: C.alphaTest, side: THREE.DoubleSide, roughness: 1 });
}

function buildCrops(plots) {
  const growing = plots.filter((plot) => C.kinds.includes(plot.kind) && plot.spacing > 0);
  const plants = growing.flatMap((plot, index) => plantsOf(plot, index));
  return placeInstances([{ geometry: cardGeometry(), material: cropMaterial(), tinted: false, loaded: true }], plants, { range: C.range[QUALITY.id] });
}

function buildBunds(plots, look) {
  const { width, lift, color } = FIELD_LOOK.bund;
  const strip = createStrip(areaTile(BUND_KIND));
  plots.filter((plot) => plot.kind !== undefined).forEach(({ ring }) => segmentsOf([...openRing(ring), ring[0]]).forEach(([a, b]) => strip.quad(a, b, width, lift, width / 2)));
  return strip.isEmpty() ? new THREE.Group() : strip.mesh(look.strip(BUND_KIND, color));
}

export function buildFieldDress(plan, look) {
  const plots = fieldPlots(plan);
  const group = new THREE.Group();
  group.add(buildCrops(plots), buildBunds(plots, look));
  return group;
}
