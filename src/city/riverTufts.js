// 規則見 docs/技術規範.md 第 9 節第 56 條。草叢圖集取自 Poly Haven grass_medium_01（CC0），見 tools/make_tuft_atlas.py。
import * as THREE from "three";
import { injectAfter } from "../shaderInject.js";
import { placeInstances } from "./instances.js";
import { hash, insideRing, openRing } from "./planMath.js";
import { promenadeSpot as spot } from "./promenadePlan.js";
import { TUFTS } from "./riverDressConfig.js";
import { PLANT_LOD, PLANT_LOOK } from "./treeConfig.js";
import { loadTexture } from "./textureLoad.js";
import { BANK, WATERSIDE } from "./watersideConfig.js";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);
const TERRACE = "terrace";

function cardRows(card) {
  const sprite = TUFTS.sprites[card.sprite];
  const [columns, rows] = TUFTS.grid;
  const [fillW, fillH] = sprite.fill;
  const column = card.sprite % columns;
  const row = Math.floor(card.sprite / columns);
  const [u0, u1] = [(column + (1 - fillW) / 2) / columns, (column + (1 + fillW) / 2) / columns];
  const [v0, v1] = [1 - (row + 1) / rows, 1 - (row + 1 - fillH) / rows];
  const half = (card.size * (fillW / fillH) * TUFTS.cellAspect) / 2;
  const [dx, dz] = [Math.cos(card.turn) * half, Math.sin(card.turn) * half];
  return [
    [-dx, 0, -dz, u0, v0, TUFTS.rootShade],
    [dx, 0, dz, u1, v0, TUFTS.rootShade],
    [dx, card.size, dz, u1, v1, 1],
    [-dx, card.size, -dz, u0, v1, 1],
  ];
}

export function tuftGeometry() {
  const corners = TUFTS.cards.flatMap((card) => QUAD.map((index) => cardRows(card)[index]));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(corners.flatMap(([x, y, z]) => [x, y, z]), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(corners.flatMap(([, , , u, v]) => [u, v]), 2));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(corners.flatMap(() => [0, 1, 0]), 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(corners.flatMap(([, , , , , shade]) => [shade, shade, shade]), 3));
  return geometry;
}

const shared = { atlas: null };

function atlasTexture() {
  if (shared.atlas) return shared.atlas;
  const { texture } = loadTexture(TUFTS.atlas, "草叢");
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = PLANT_LOOK.anisotropy;
  shared.atlas = texture;
  return texture;
}

export function tuftMaterial() {
  const material = new THREE.MeshStandardMaterial({ map: atlasTexture(), alphaTest: TUFTS.alphaTest, alphaToCoverage: PLANT_LOD.alphaToCoverage, side: THREE.DoubleSide, roughness: TUFTS.roughness, vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <normal_fragment_begin>", "normal = normalize( vNormal );");
  };
  material.customProgramCacheKey = () => "river-tufts";
  return material;
}

function scattered(piece, band, [t0, t1], seedBase) {
  const count = Math.round(piece.length * Math.max(0, t1 - t0) * band.density);
  return Array.from({ length: count }, (_, index) => {
    const seed = seedBase + index * 3.17;
    const at = spot(piece.frame, hash(seed, TUFTS.salt) * piece.length, t0 + hash(seed, TUFTS.salt + 1) * (t1 - t0));
    const tall = band.height[0] + hash(seed, TUFTS.salt + 2) * (band.height[1] - band.height[0]);
    return { x: at[0], z: at[1], scale: tall, yaw: hash(seed, TUFTS.salt + 3) * Math.PI * 2, tint: TUFTS.tints[Math.floor(hash(seed, TUFTS.salt + 4) * TUFTS.tints.length)] };
  });
}

function bedWidth(piece, inPit) {
  const { step, reach, edge } = TUFTS.bands.bed;
  const s = piece.length / 2;
  for (let t = edge; t <= reach; t += step) if (!inPit(...spot(piece.frame, s, -t))) return t;
  return reach;
}

function groundTufts(pieces, probe) {
  const { verge, roadside } = TUFTS.bands;
  return pieces.flatMap((piece, index) => {
    const seed = Math.round(piece.frame.origin[0] * 13 + piece.frame.origin[1] * 7);
    const grass = piece.verge ? scattered(piece, verge, [piece.verge.from + verge.inset, piece.verge.to - verge.inset], seed + index) : [];
    const weeds = piece.style.bollards && piece.edge !== null ? scattered(piece, roadside, [piece.edge + roadside.from, piece.edge + roadside.depth], seed + index + 0.5) : [];
    return [...grass, ...weeds.filter(({ x, z }) => !probe.onRoadSurface(x, z) && !probe.inBuilding(x, z))];
  });
}

function bedTufts(pieces, plan, waterside) {
  const terraces = plan.areas.filter((area) => area.kind === TERRACE).map((area) => openRing(area.ring));
  const terraceTop = -BANK.drop + WATERSIDE.terrace.lift;
  const { bed } = TUFTS.bands;
  return pieces.filter((piece) => piece.brush).flatMap((piece, index) => {
    const half = bedWidth(piece, waterside.inPit) / 2;
    const seed = Math.round(piece.frame.origin[0] * 11 + piece.frame.origin[1] * 5) + 0.25;
    return scattered(piece, bed, [-half, -bed.edge], seed + index)
      .filter(({ x, z }) => waterside.inPit(x, z) && terraces.some((ring) => insideRing(x, z, ring)))
      .map((item) => ({ ...item, y: terraceTop }));
  });
}

export function buildTufts(promenade, plan, waterside, probe) {
  const group = new THREE.Group();
  if (!TUFTS.on || !promenade) return group;
  const piece = { geometry: tuftGeometry(), material: tuftMaterial(), tinted: true, loaded: true };
  const spots = [...groundTufts(promenade.pieces, probe), ...bedTufts(promenade.pieces, plan, waterside)];
  group.add(placeInstances([piece], spots, { range: TUFTS.range }));
  return group;
}
