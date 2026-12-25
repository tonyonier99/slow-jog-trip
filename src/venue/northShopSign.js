import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { spot } from "../city/minquanFrame.js";
import { maskSurface, paint } from "../city/signs/signSheet.js";
import { partOf } from "../city/signs/signText.js";
import { hiddenBeyond } from "./schoolFine.js";
import { NORTH_SHOP } from "./northWestConfig.js";
import { SHOP_ARTS, SHOP_SHEET as S } from "./northShopSignConfig.js";

function write(ctx, { text, box, ink, weight = 700 }, area, mono) {
  const [x, y, w, h] = partOf(area, box);
  ctx.save();
  ctx.fillStyle = mono ? "#fff" : ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `${weight} ${h * S.fill}px ${S.family}`;
  ctx.fillText(text, x + w / 2, y + h / 2, w);
  ctx.restore();
}

const drawLines = (ctx, art, area, mono) => art.lines.forEach((line) => write(ctx, line, area, mono));

function drawColumn(ctx, art, area, mono) {
  const chars = [...art.column];
  chars.forEach((text, index) => write(ctx, { text, ink: art.ink, box: [0.08, 0.04 + (0.92 * index) / chars.length, 0.92, 0.04 + (0.92 * (index + 1)) / chars.length] }, area, mono));
}

function sheetTexture() {
  const scale = S.scale[QUALITY.id] ?? S.scale.high;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = S.base.map((side) => side * scale);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const mask = maskSurface(scale);
  Object.values(SHOP_ARTS).forEach((art, index) => paint(ctx, mask, { ...art, draw: art.column ? drawColumn : drawLines }, art.box, S.seed + index, scale));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = S.anisotropy;
  return texture;
}

function panel(name, corners) {
  const [x, y, w, h] = SHOP_ARTS[name].box;
  const [wide, tall] = S.base;
  const [u0, u1, v0, v1] = [(x + S.bleed) / wide, (x + w - S.bleed) / wide, 1 - (y + h - S.bleed) / tall, 1 - (y + S.bleed) / tall];
  const points = corners.map(([a, level, o]) => { const [px, pz] = spot(a, o); return [px, level, pz]; });
  const uvs = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const order = [0, 1, 2, 0, 2, 3];
  return { position: order.flatMap((index) => points[index]), uv: order.flatMap((index) => uvs[index]) };
}

function panels() {
  const { board, signs, z } = NORTH_SHOP;
  const front = z[1] + board.out + S.proud;
  const face = panel("board", [[board.x[0], board.y[0], front], [board.x[1], board.y[0], front], [board.x[1], board.y[1], front], [board.x[0], board.y[1], front]]);
  const sides = signs.flatMap(({ x, y, out }, index) => [1, -1].map((side) => {
    const at = x + side * (S.half + S.proud);
    const [left, right] = side > 0 ? [z[1] + out, z[1]] : [z[1], z[1] + out];
    return panel(index === 0 ? "near" : "tall", [[at, y[0], left], [at, y[0], right], [at, y[1], right], [at, y[1], left]]);
  }));
  return [face, ...sides];
}

export function northShopSigns(venueId) {
  if (venueId !== "meilun") return [];
  const parts = panels();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(parts.flatMap(({ position }) => position), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(parts.flatMap(({ uv }) => uv), 2));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map: sheetTexture(), roughness: 0.55, metalness: 0 }));
  mesh.receiveShadow = true;
  return [hiddenBeyond(mesh, S.view)];
}
