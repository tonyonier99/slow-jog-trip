import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { hash } from "../city/planMath.js";
import { LEAF_CARD_ATLAS } from "./leafCardConfig.js";
import { VINE_SKIN } from "./westStreetConfig.js";
import { spanOf } from "./westParts.js";

// 爬藤牆：整面細葉的牆身，貼圖用既有綠籬葉片在畫布上疊出來。見 docs/技術規範.md 第 9 節第 205 條「爬藤牆」。
function washed(image, wash) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [image.width, image.height];
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0);
  context.globalCompositeOperation = "multiply";
  context.fillStyle = wash;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = "destination-in";
  context.drawImage(image, 0, 0);
  return canvas;
}

function stamp(context, sheet, seed, { from }) {
  const { salt, size, tile, pixels: [wide, tall] } = VINE_SKIN;
  const [cols, rows] = LEAF_CARD_ATLAS.grid;
  const cell = LEAF_CARD_ATLAS.vineCells[Math.floor(hash(seed, salt) * LEAF_CARD_ATLAS.vineCells.length)];
  const [cw, ch] = [sheet.width / cols, sheet.height / rows];
  const reach = (spanOf(size, hash(seed, salt + 1)) * wide) / tile;
  const x = hash(seed, salt + 2) * wide;
  const y = tall * (1 - spanOf([from, 1], hash(seed, salt + 3)));
  const turn = hash(seed, salt + 4) * Math.PI * 2;
  [-wide, 0, wide].filter((shift) => x + shift > -reach && x + shift < wide + reach).forEach((shift) => {
    context.setTransform(Math.cos(turn), Math.sin(turn), -Math.sin(turn), Math.cos(turn), x + shift, y);
    context.drawImage(sheet, (cell % cols) * cw, Math.floor(cell / cols) * ch, cw, ch, -reach / 2, -reach / 2, reach, reach);
  });
}

const ready = new WeakMap();

function vineTexture(image) {
  if (!ready.has(image)) ready.set(image, paintVines(image));
  return ready.get(image);
}

function paintVines(image) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = VINE_SKIN.pixels;
  const context = canvas.getContext("2d");
  context.fillStyle = `#${VINE_SKIN.ground.toString(16).padStart(6, "0")}`;
  context.fillRect(0, 0, canvas.width, canvas.height);
  VINE_SKIN.layers.forEach((layer, index) => {
    const sheet = washed(image, layer.wash);
    Array.from({ length: Math.round(VINE_SKIN.count * layer.share) }, (_, order) => stamp(context, sheet, index * 1e4 + order, layer));
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

function wave(along, scale, salt) {
  const [cell, share] = [Math.floor(along / scale), (along / scale) % 1];
  const soft = share * share * (3 - 2 * share);
  return spanOf([hash(cell, salt), hash(cell + 1, salt)], soft);
}

function shadeAt(along, salt) {
  const [fine, wide] = VINE_SKIN.patch;
  return spanOf(VINE_SKIN.shades, (wave(along, fine, salt) + wave(along, wide, salt + 1)) / 2);
}

function crossRow({ width, height }) {
  const half = VINE_SKIN.profile.map(([reach, up]) => [(reach * width) / 2, up * height, up]);
  return [...half.map(([reach, y, v]) => [reach, y, v]), ...half.toReversed().map(([reach, y, v]) => [-reach, y, v])];
}

function runGeometry({ line: [[x0, z0], [x1, z1]], box }) {
  const { step, bulge, tile, salt } = VINE_SKIN;
  const length = Math.hypot(x1 - x0, z1 - z0);
  const [ux, uz] = [(x1 - x0) / length, (z1 - z0) / length];
  const count = Math.ceil(length / step);
  const row = crossRow(box);
  const vertices = Array.from({ length: count + 1 }, (_, index) => (index / count) * length).flatMap((along) => row.map(([reach, y, v], place) => {
    const puff = (wave(along + place * 3.7, 1.1, salt + place) - 0.5) * 2 * bulge * Math.sign(reach) * Math.min(1, v * 4);
    const out = reach + puff;
    const shade = shadeAt(along, salt + (reach > 0 ? 20 : 30));
    return { point: [x0 + ux * along - uz * out, y, z0 + uz * along + ux * out], uv: [along / tile + (reach > 0 ? 0 : 0.37), v], color: [shade, shade, shade] };
  }));
  const cells = Array.from({ length: count * (row.length - 1) }, (_, index) => [Math.floor(index / (row.length - 1)), index % (row.length - 1)]).flatMap(([col, place]) => {
    const a = col * row.length + place;
    return [a, a + 1, a + row.length, a + 1, a + row.length + 1, a + row.length];
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices.flatMap(({ point }) => point), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(vertices.flatMap(({ uv }) => uv), 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(vertices.flatMap(({ color }) => color), 3));
  geometry.setIndex(cells);
  geometry.computeVertexNormals();
  return geometry;
}

export function vineWallMeshes(runs, kit) {
  if (runs.length === 0) return [];
  const map = vineTexture(kit.textures.leaves.image);
  const material = new THREE.MeshStandardMaterial({ map, color: new THREE.Color().fromArray(VINE_SKIN.tint), vertexColors: true, roughness: VINE_SKIN.roughness, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(mergeGeometries(runs.map(runGeometry)), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return [mesh];
}
