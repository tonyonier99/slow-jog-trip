// 規則見 docs/技術規範.md 第 9 節第 201 條（一張招牌圖集：顏色在 RGB；A 小於四分之一＝鏤空，二分之一～1＝夜晚亮度 0～1）。
import * as THREE from "three";
import { QUALITY } from "../../quality.js";
import { hash } from "../planMath.js";
import { age, lightInto } from "./signAging.js";
import { BUILD, SHEET as S } from "./signArtConfig.js";
import { BACKS, FINISHES } from "./signBacks.js";
import { LONG_BOARDS, STRIPS, WIDE_BOARDS } from "./signBoardNames.js";
import { LAYS } from "./signLayouts.js";
import { PLATES } from "./signPlateNames.js";
import { BLADES, POSTERS, SMALL_BOARDS } from "./signSmallNames.js";

const ARTS = Object.freeze({ boards: WIDE_BOARDS, long: LONG_BOARDS, small: SMALL_BOARDS, blades: BLADES, posters: POSTERS, strips: STRIPS, plates: PLATES });
const TRUSS_CELL = S.groups.blades.columns - 1;
const HALF = 0.5;
let shared = null;

function boxOf({ columns, cell, top }, index) {
  return Object.freeze([(index % columns) * cell[0], top + Math.floor(index / columns) * cell[1], cell[0], cell[1]]);
}

function cellOf(name, index, art) {
  const box = boxOf(S.groups[name], index);
  const [x, y, w, h] = [box[0] + S.bleed, box[1] + S.bleed, box[2] - S.bleed * 2, box[3] - S.bleed * 2];
  return Object.freeze({ box, make: art?.make ?? null, art: art?.lay ?? null, title: art?.title ?? null, u0: x / S.base, u1: (x + w) / S.base, v0: 1 - (y + h) / S.base, v1: 1 - y / S.base });
}

export function signCells() {
  const cells = Object.fromEntries(Object.entries(ARTS).map(([name, arts]) => [name, Object.freeze(arts.map((art, index) => cellOf(name, index, art)))]));
  return Object.freeze({ ...cells, truss: cellOf("blades", TRUSS_CELL, null) });
}

export function maskSurface(scale) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [2048 * scale, 768 * scale];
  return canvas;
}

function applyLight(ctx, mask, art, box, seed, scale) {
  const [, , w, h] = box;
  const local = [0, 0, w, h];
  const pen = mask.getContext("2d");
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, mask.width, mask.height);
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  pen.fillStyle = `rgba(255,255,255,${HALF})`;
  pen.fillRect(0, 0, w, h);
  lightInto(pen, art, local, seed, scale, (target) => layerOf(art)(target, art, local, true));
  ctx.save();
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask, 0, 0, w * scale, h * scale, ...box);
  ctx.restore();
}

// 見 docs/技術規範.md 第 9 節第 225 條「招牌」：art.draw 是自帶的版面，沒設照舊用 LAYS。
const layerOf = (art) => art.draw ?? LAYS[art.lay ?? "banner"];

export function paint(ctx, mask, art, box, seed, scale) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(...box);
  ctx.clip();
  BACKS[art.make](ctx, art, box, seed);
  layerOf(art)(ctx, { ...art, scale }, inset(art, box), false);
  FINISHES[art.make](ctx, art, box, seed);
  age(ctx, art, box, seed);
  applyLight(ctx, mask, art, box, seed, scale);
  ctx.restore();
}

const FRAMED = new Set(["lightbox", "metal", "board", "chalk", "led"]);
function inset(art, [x, y, w, h]) {
  if (!FRAMED.has(art.make)) return [x, y, w, h];
  const rim = Math.max(3, Math.min(w, h) * BUILD.rim);
  return [x + rim, y + rim, w - rim * 2, h - rim * 2];
}

function paintTruss(ctx, [x, y, w, h]) {
  ctx.save();
  ctx.lineCap = "butt";
  const bar = (points, wide, tone) => {
    ctx.strokeStyle = tone;
    ctx.lineWidth = wide;
    ctx.beginPath();
    points.forEach(([u, v], index) => ctx[index === 0 ? "moveTo" : "lineTo"](x + w * u, y + h * v));
    ctx.stroke();
  };
  const bays = 6;
  for (let bay = 0; bay <= bays; bay += 1) bar([[0, 0.015 + (bay * 0.97) / bays], [1, 0.015 + (bay * 0.97) / bays]], 11, bay % 2 ? "rgba(70,60,54,0.5)" : "rgba(56,52,50,0.5)");
  for (let bay = 0; bay < bays; bay += 1) bar([[bay % 2, 0.015 + (bay * 0.97) / bays], [1 - (bay % 2), 0.015 + ((bay + 1) * 0.97) / bays]], 8, "rgba(84,64,52,0.5)");
  [0.03, 0.5, 0.97].forEach((u) => bar([[u, 0], [u, 1]], 12, "rgba(60,56,54,0.5)"));
  ctx.restore();
}

export function paintSheet(size) {
  const scale = size / S.base;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [size, size];
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const mask = maskSurface(scale);
  Object.entries(ARTS).forEach(([name, arts], group) => arts.forEach((art, index) => paint(ctx, mask, art, boxOf(S.groups[name], index), group * 100 + index + 1, scale)));
  paintTruss(ctx, boxOf(S.groups.blades, TRUSS_CELL));
  return canvas;
}

export function signSheet() {
  if (shared) return shared;
  const texture = new THREE.CanvasTexture(paintSheet(S.size[QUALITY.id] ?? S.size.high));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = S.anisotropy;
  shared = Object.freeze({ texture, cells: signCells() });
  return shared;
}

export const pickCell = (cells, seed, salt) => cells[Math.floor(hash(seed, salt) * cells.length)];
