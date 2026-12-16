import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { hash } from "./planMath.js";

// 規則見 docs/技術規範.md 第 9 節第 60 條：店名全是虛構的，字用文字排版，不畫商標。
const LINE_BREAK = "\n";
const TURNED = new Set(["ー", "－", "—", "-", "・"]);

function shelf(layout, top, size, scale) {
  const cells = [];
  const [width, height] = layout.cell.map((value) => value * scale);
  return {
    full: () => cells.length >= layout.columns * layout.rows,
    take() {
      const index = cells.length;
      const box = [(index % layout.columns) * width, top + Math.floor(index / layout.columns) * height, width, height];
      const cell = { box, u0: box[0] / size[0], u1: (box[0] + box[2]) / size[0], v0: 1 - (box[1] + box[3]) / size[1], v1: 1 - box[1] / size[1] };
      cells.push(cell);
      return cell;
    },
    any: (seed) => cells[Math.floor(hash(seed, 261) * cells.length)],
  };
}

function paintBox(context, colors, [x, y, width, height]) {
  const edge = Math.min(width, height) * 0.07;
  context.fillStyle = colors.edge;
  context.fillRect(x, y, width, height);
  context.fillStyle = colors.back;
  context.fillRect(x + edge, y + edge, width - edge * 2, height - edge * 2);
}

function fitText(context, text, size, width, font) {
  context.font = `800 ${size}px ${font}`;
  const scale = Math.min(1, width / context.measureText(text).width);
  context.font = `800 ${size * scale}px ${font}`;
}

function drawFlat(context, [main, sub], [x, y, width, height], { glyph, small }, font) {
  const lines = sub ? [[main, height * glyph, 0.38], [sub, height * small, 0.8]] : [[main, height * glyph * 1.15, 0.53]];
  lines.forEach(([text, size, share]) => {
    fitText(context, text, size, width * 0.88, font);
    context.fillText(text, x + width / 2, y + height * share);
  });
}

function drawUpright(context, [main], [x, y, width, height], font) {
  const chars = [...main];
  const cell = (height * 0.9) / chars.length;
  context.font = `800 ${Math.min(width * 0.78, cell * 0.86)}px ${font}`;
  chars.forEach((char, index) => {
    context.save();
    context.translate(x + width / 2, y + height * 0.05 + cell * (index + 0.5));
    if (TURNED.has(char)) context.rotate(Math.PI / 2);
    context.fillText(char, 0, 0);
    context.restore();
  });
}

export function createMarketAtlas(look, font) {
  const { atlas } = look;
  const scale = QUALITY.id === "low" ? atlas.lowScale : 1;
  const flatHeight = atlas.flat.rows * atlas.flat.cell[1] * scale;
  const size = [Math.max(atlas.flat.columns * atlas.flat.cell[0], atlas.upright.columns * atlas.upright.cell[0]) * scale, flatHeight + atlas.upright.rows * atlas.upright.cell[1] * scale];
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = size;
  const context = canvas.getContext("2d");
  context.textAlign = "center";
  context.textBaseline = "middle";
  const shelves = { flat: shelf(atlas.flat, 0, size, scale), upright: shelf(atlas.upright, flatHeight, size, scale) };
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const material = new THREE.MeshStandardMaterial({ map, roughness: atlas.roughness, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: atlas.glow, side: THREE.DoubleSide });
  const known = new Map();

  function cellFor({ text, palette, upright, seed }) {
    const key = `${upright ? "u" : "f"}|${palette}|${text}`;
    if (known.has(key)) return known.get(key);
    const kind = shelves[upright ? "upright" : "flat"];
    if (kind.full()) return kind.any(seed);
    const cell = kind.take();
    const colors = look.palettes[palette % look.palettes.length];
    paintBox(context, colors, cell.box);
    context.fillStyle = colors.text;
    const lines = text.split(LINE_BREAK);
    if (upright) drawUpright(context, lines, cell.box, font);
    else drawFlat(context, lines, cell.box, atlas, font);
    map.needsUpdate = true;
    known.set(key, cell);
    return cell;
  }
  return { material, cellFor };
}

export function shopFor(look, salt) {
  const goods = hash(salt, 262) < look.goodsShare;
  const list = goods ? look.goods : look.food;
  return list[Math.floor(hash(salt, 263) * list.length)];
}

export function labelOf(look, salt, kind) {
  const shop = shopFor(look, salt);
  const palette = Math.floor(hash(salt, 264) * look.palettes.length);
  if (kind === "price") return { text: shop.price, palette, upright: false, seed: salt };
  if (kind === "upright") return { text: shop.name, palette, upright: true, seed: salt };
  return { text: `${shop.name}${LINE_BREAK}${shop.item}`, palette, upright: false, seed: salt };
}
