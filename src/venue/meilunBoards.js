import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { maskSurface, paint } from "../city/signs/signSheet.js";
import { partOf } from "../city/signs/signText.js";
import { beam, post } from "../city/landmarkParts.js";
import { BOARD_ARTS, BOARD_SHEET as S, BOARDS, FENCE_POST, TOWARD_ROAD } from "./meilunBoardsConfig.js";
import { hiddenBeyond } from "./schoolFine.js";

function write(ctx, { text, box, ink, weight }, area, mono) {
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

function sheetTexture() {
  const scale = S.scale[QUALITY.id] ?? S.scale.high;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = S.base.map((side) => side * scale);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const mask = maskSurface(scale);
  Object.values(BOARD_ARTS).forEach((art, index) => paint(ctx, mask, { ...art, draw: drawLines }, art.box, S.seed + index, scale));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = S.anisotropy;
  return texture;
}

function panel({ art, from, to, y }) {
  const [x, top, w, h] = BOARD_ARTS[art].box;
  const [wide, tall] = S.base;
  const [u0, u1, v0, v1] = [(x + S.bleed) / wide, (x + w - S.bleed) / wide, 1 - (top + h - S.bleed) / tall, 1 - (top + S.bleed) / tall];
  const points = [[from, y[0]], [to, y[0]], [to, y[1]], [from, y[1]]].map(([[px, pz], level]) => [px, level, pz]);
  const uvs = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const order = [0, 1, 2, 0, 2, 3];
  return { position: order.flatMap((index) => points[index]), uv: order.flatMap((index) => uvs[index]) };
}

function groupMesh(boards, material) {
  const parts = boards.map(panel);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(parts.flatMap(({ position }) => position), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(parts.flatMap(({ uv }) => uv), 2));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return hiddenBeyond(mesh, S.view);
}

export function meilunBoards(venueId) {
  if (venueId !== "meilun") return [];
  const material = new THREE.MeshStandardMaterial({ map: sheetTexture(), roughness: 0.6, metalness: 0 });
  const names = [...new Set(BOARDS.map(({ group }) => group))];
  return names.map((name) => groupMesh(BOARDS.filter(({ group }) => group === name), material));
}

export function boardPosts() {
  const { at: [x, z], high, radius, plates } = FENCE_POST;
  const [nx, nz] = TOWARD_ROAD;
  const backs = plates.map(({ wide, y }) => beam("poleGrey", [x + nx * 0.05 - (nz * wide) / 2, (y[0] + y[1]) / 2, z + nz * 0.05 + (nx * wide) / 2], [x + nx * 0.05 + (nz * wide) / 2, (y[0] + y[1]) / 2, z + nz * 0.05 - (nx * wide) / 2], [0.02, y[1] - y[0]]));
  return [post("poleGrey", radius, high, [x, 0, z], 8), ...backs];
}
