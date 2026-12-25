import * as THREE from "three";
import { PINES } from "../city/coniferPair.js";
import { hash } from "../city/planMath.js";
import { MESH_ONLY, leafMaterial } from "../city/plantMaterials.js";
import { QUALITY } from "../quality.js";
import { uploadOnce } from "../leanMemory.js";
import { PINE_LOOK as LOOK } from "./wenhuaPineConfig.js";

const FULL_TURN = Math.PI * 2;
const between = ([low, high], t) => low + (high - low) * t;
const CORNERS = Object.freeze([0, 1, 2, 0, 2, 3]);
const LOW = QUALITY.id === "low";
const LEAVES = LOOK.leaves[LOW ? "low" : "high"];
const CELL = 1 / LEAVES.grid;
const TONES = Object.fromEntries(Object.entries(LOOK.tones).map(([name, hex]) => [name, new THREE.Color(hex).multiply(new THREE.Color(...LEAVES.wash))]));
const cellAt = (a, b) => [Math.floor(a * LEAVES.grid) * CELL, 1 - (Math.floor(b * LEAVES.rows) + 1) * CELL];

const bufferOf = () => ({ position: [], normal: [], uv: [], color: [] });

function geometryOf({ position, normal, uv, color }) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  return geometry;
}

const reachAt = (reach, up) => reach * (1 - up) ** LOOK.taper * Math.min(1, LOOK.foot + up * LOOK.footRise);

function pushCard(out, points, normal, [u, v], shades, tone) {
  const uv = [[u, v], [u + CELL, v], [u + CELL, v + CELL], [u, v + CELL]];
  CORNERS.forEach((corner) => {
    out.position.push(...points[corner]);
    out.normal.push(...normal);
    out.uv.push(...uv[corner]);
    out.color.push(tone.r * shades[corner], tone.g * shades[corner], tone.b * shades[corner]);
  });
}

function pushBranch(out, spot, { y, reach, angle, seed, up, fat }) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const [far, near] = [reach * between(LOOK.jitter, hash(seed, 1)), reach * LOOK.inner];
  const drop = far * between(LOOK.droop, hash(seed, 2)) * (1 - up);
  const tall = between(LOOK.tall, 1 - up) * fat;
  const half = (Math.min(far * LOOK.across, tall) * fat) / 2 + LOOK.leastHalf;
  const at = (out_, y_, side) => [spot.at[0] + cos * out_ - sin * side, y + y_, spot.at[1] + sin * out_ + cos * side];
  const cell = cellAt(hash(seed, 3), hash(seed, 4));
  const shade = between(LOOK.shades, hash(seed, 5)) * between(LOOK.climb, up);
  const [dark, lit] = [shade * LOOK.innerShade, shade];
  const skew = far * LOOK.skew * (hash(seed, 8) < 0.5 ? -1 : 1);
  const normal = new THREE.Vector3(cos, LOOK.lift, sin).normalize().toArray();
  const tone = TONES[spot.tone];
  pushCard(out, [at(near, -tall / 2, 0), at(far, -tall / 2 - drop, skew), at(far, tall / 2 - drop, skew), at(near, tall / 2, 0)], normal, cell, [dark, lit, lit, dark], tone);
  pushCard(out, [at(near, tall * 0.35, -half), at(near, tall * 0.35, half), at(far, -tall * 0.55 - drop, half), at(far, -tall * 0.55 - drop, -half)], normal, cellAt(hash(seed, 10), hash(seed, 4)), [dark, dark, lit, lit], tone);
}

function pushPine(out, spot, order, { step, fat }) {
  const crown = spot.high - spot.bole;
  const whorls = Math.round(crown / (LOOK.gap * step));
  for (let level = 0; level < whorls; level += 1) {
    const up = (level / whorls) ** LOOK.crowd;
    const reach = Math.max(reachAt(spot.reach, up), LOOK.leastReach);
    const count = Math.max(LOOK.least, Math.round((FULL_TURN * reach) / (LOOK.spread * step)));
    for (let branch = 0; branch < count; branch += 1) {
      const seed = order * 1e4 + level * 100 + branch;
      const angle = ((branch + hash(seed, 6) * 0.7) / count) * FULL_TURN + level * 2.4;
      pushBranch(out, spot, { y: spot.bole + crown * up + (hash(seed, 7) - 0.5) * LOOK.gap * 0.5 - hash(seed, 9) * LOOK.boleSpread * (1 - up) ** 4, reach, angle, seed, up, fat });
    }
  }
  pushLeader(out, spot, order);
}

function pushLeader(out, spot, order) {
  const { high, half } = LOOK.leader;
  [0, 1].forEach((turn) => {
    const angle = order + (turn * Math.PI) / 2;
    const [dx, dz] = [Math.cos(angle) * half, Math.sin(angle) * half];
    const at = (side, y) => [spot.at[0] + dx * side, y, spot.at[1] + dz * side];
    pushCard(out, [at(-1, spot.high - high), at(1, spot.high - high), at(0.25, spot.high), at(-0.25, spot.high)], [Math.cos(angle), 0.3, Math.sin(angle)], cellAt(0, 0), [0.8, 0.8, 1, 1], TONES[spot.tone]);
  });
}

function pushCone(out, spot, [y0, y1], [r0, r1], hex) {
  const [want, bare] = [new THREE.Color(hex), new THREE.Color(LEAVES.solid.color)];
  const tone = [want.r / bare.r, want.g / bare.g, want.b / bare.b];
  const ring = (side, y, r) => { const a = (side / LOOK.sides) * FULL_TURN; return { spot: [spot.at[0] + Math.cos(a) * r, y, spot.at[1] + Math.sin(a) * r], normal: [Math.cos(a), 0, Math.sin(a)] }; };
  for (let side = 0; side < LOOK.sides; side += 1) {
    const [a, b, c, d] = [ring(side, y0, r0), ring(side + 1, y0, r0), ring(side + 1, y1, r1), ring(side, y1, r1)];
    [a, c, b, a, d, c].forEach((point) => {
      out.position.push(...point.spot);
      out.normal.push(...point.normal);
      out.uv.push(...LEAVES.solid.uv);
      out.color.push(...tone);
    });
  }
}

function pushWood(out, spot) {
  pushCone(out, spot, [0, spot.high * 0.9], [LOOK.trunk * spot.high, 0.03], LOOK.wood);
  pushCone(out, spot, [spot.bole + LOOK.core.lift, spot.high * LOOK.core.top], [spot.reach * LOOK.core.share, 0.04], LOOK.core.color);
}

function pineMesh(kit, detail) {
  const out = bufferOf();
  PINES.forEach((spot, order) => {
    pushPine(out, spot, order + 1, detail);
    pushWood(out, spot);
  });
  const mesh = new THREE.Mesh(uploadOnce(geometryOf(out)), leafMaterial(kit, MESH_ONLY));
  mesh.receiveShadow = !LOW;
  mesh.castShadow = Boolean(detail.shadow);
  return mesh;
}

export function wenhuaPines(venueId, plants) {
  const kit = plants?.[LEAVES.kit];
  if (venueId !== LOOK.venue || !kit?.textures.leaves) return [];
  const centre = [PINES[0].at[0], PINES.reduce((sum, { at }) => sum + at[1], 0) / PINES.length];
  const placed = (mesh) => { mesh.position.set(-centre[0], 0, -centre[1]); return new THREE.Group().add(mesh); };
  const lod = new THREE.LOD();
  lod.position.set(centre[0], 0, centre[1]);
  lod.addLevel(placed(pineMesh(kit, LOW ? LOOK.far : LOOK.near)), 0);
  lod.addLevel(placed(pineMesh(kit, LOOK.far)), LOOK.farFrom);
  lod.addLevel(new THREE.Object3D(), LOOK.view);
  return [lod];
}
