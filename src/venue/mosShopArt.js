import * as THREE from "three";
import { FACADE_NIGHT } from "../city/facadeNight.js";
import { loadSignAssets, photoOf } from "../city/signs/signFonts.js";
import { partOf, writeColumn, writeLine } from "../city/signs/signText.js";
import { QUALITY } from "../quality.js";
import { injectAfter } from "../shaderInject.js";
import { BLADES, BOARDS, EMBLEM, GOODS, MENUS, POSTERS, SHOP_NIGHT, SHOP_SHEET as S, TONES, TOYS } from "./mosShopArtConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 224 條「圖集」：招牌、海報、菜單、包裝與店內的平塗色共用一張圖，一次畫完。
const TONE_KEYS = Object.keys(TONES);
const LETTERS = Object.freeze({ stretch: Object.freeze([0.7, 1.1]) });
const noise = (seed) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

function boxOf(name, index) {
  const { columns, cell, top } = S.groups[name];
  return [(index % columns) * cell[0], top + Math.floor(index / columns) * cell[1], ...cell];
}

export function shopCell(name, index) {
  const [x, y, w, h] = boxOf(name, index);
  const pad = S.bleed;
  return Object.freeze({ u0: (x + pad) / S.base, u1: (x + w - pad) / S.base, v0: 1 - (y + h - pad) / S.base, v1: 1 - (y + pad) / S.base });
}
export const toneCell = (key) => shopCell("tone", TONE_KEYS.indexOf(key));

function fill(ctx, box, color) {
  ctx.fillStyle = color;
  ctx.fillRect(...box);
}

function blob(ctx, [x, y, w, h], color, seed) {
  const [cx, cy, r] = [x + w * noise(seed), y + h * noise(seed + 1), Math.min(w, h) * (0.16 + 0.2 * noise(seed + 2))];
  const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
  glow.addColorStop(0, color);
  glow.addColorStop(1, `${color}00`);
  fill(ctx, [cx - r, cy - r, r * 2, r * 2], glow);
}

function textRows(ctx, box, ink, count, seed) {
  const [x, y, w, h] = box;
  ctx.globalAlpha = 0.55;
  Array.from({ length: count }, (_, index) => index).forEach((index) => fill(ctx, [x, y + (h * (index + 0.25)) / count, w * (0.55 + 0.45 * noise(seed + index)), (h / count) * 0.32], ink));
  ctx.globalAlpha = 1;
}

function picture(ctx, name, [x, y, w, h]) {
  const photo = name ? photoOf(name) : null;
  if (!photo) return;
  const wide = w > h;
  const [sw, sh] = wide ? [photo.size, (photo.size * h) / w] : [(photo.size * w) / h, photo.size];
  ctx.drawImage(photo.image, photo.x + (photo.size - sw) / 2, photo.y + (photo.size - sh) / 2, sw, sh, x, y, w, h);
}

function wash(ctx, [x, y, w, h], strength) {
  const shade = ctx.createLinearGradient(x, y, x + w * 0.3, y + h);
  shade.addColorStop(0, `rgba(255,255,255,${strength})`);
  shade.addColorStop(1, `rgba(20,16,10,${strength})`);
  fill(ctx, [x, y, w, h], shade);
}

function drawBoard(ctx, art, box) {
  fill(ctx, box, art.back);
  if (art.banner) {
    picture(ctx, art.banner, partOf(box, [0.02, 0, 0.2, 1]));
    writeLine(ctx, art.sub, "plain", partOf(box, [0.24, 0.24, 0.94, 0.78]), { ink: art.ink }, LETTERS);
    return;
  }
  if (art.mark) fill(ctx, partOf(box, [0.1, 0.24, 0.17, 0.76]), art.mark);
  const span = art.spaced ? [0.3, 0.12, 0.7, 0.66] : [0.2, 0.12, art.sub ? 0.58 : 0.8, 0.86];
  writeLine(ctx, art.spaced ? [...art.title].join(" ") : art.title, art.font, partOf(box, span), { ink: art.ink }, LETTERS);
  if (art.en) writeLine(ctx, art.en, "latin", partOf(box, [0.36, 0.72, 0.64, 0.9]), { ink: art.ink }, LETTERS);
  if (art.sub) writeLine(ctx, art.sub, "plain", partOf(box, [0.63, 0.32, 0.9, 0.68]), { ink: art.ink }, LETTERS);
}

function drawPoster(ctx, art, box, seed) {
  fill(ctx, box, art.back);
  const inner = partOf(box, [0.08, 0.06, 0.92, 0.94]);
  if (art.photo) picture(ctx, art.photo, art.tall ? partOf(box, [0.08, 0.12, 0.92, 0.96]) : partOf(box, [0.08, 0.3, 0.92, 0.82]));
  Array.from({ length: art.blobs ?? 0 }, (_, index) => index).forEach((index) => blob(ctx, partOf(box, [0.1, 0.3, 0.9, 0.75]), TOYS.capsules[(index + seed) % TOYS.capsules.length], seed * 9 + index * 3));
  if (art.title) writeLine(ctx, art.title, "plain", partOf(inner, [0, 0.02, 1, 0.22]), { ink: art.ink }, LETTERS);
  textRows(ctx, partOf(inner, [0.02, art.rows && !art.blobs ? 0.3 : 0.86, 0.98, 1]), art.ink, art.rows ?? 2, seed);
  wash(ctx, box, 0.1);
}

function drawMenu(ctx, art, box) {
  fill(ctx, box, art.back);
  picture(ctx, art.photo, partOf(box, [0.02, 0.06, 0.24, 0.94]));
  writeLine(ctx, art.title, "plain", partOf(box, [0.28, 0.06, 0.6, 0.27]), { ink: art.ink }, { ...LETTERS, align: "left" });
  art.rows.forEach(([name, price], index) => {
    const [column, row] = [Math.floor(index / 3), index % 3];
    const cell = partOf(box, [0.28 + column * 0.36, 0.34 + row * 0.21, 0.6 + column * 0.36, 0.5 + row * 0.21]);
    writeLine(ctx, name, "plain", partOf(cell, [0, 0, 0.68, 1]), { ink: art.ink }, { ...LETTERS, align: "left" });
    writeLine(ctx, price, "plain", partOf(cell, [0.74, 0, 1, 1]), { ink: art.ink }, LETTERS);
  });
  wash(ctx, box, 0.07);
}

function capsule(ctx, [x, y, r], color) {
  const shade = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  shade.addColorStop(0, "#ffffff");
  shade.addColorStop(0.35, color);
  shade.addColorStop(1, "#4a3a36");
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawToy(ctx, [back, main, extra], box, seed) {
  const [x, y, w, h] = box;
  fill(ctx, box, "#cfc9c2");
  Array.from({ length: 21 }, (_, index) => index).forEach((index) => capsule(ctx, [x + w * (0.08 + 0.14 * (index % 7) + 0.04 * noise(seed + index)), y + h * (0.94 - 0.11 * Math.floor(index / 7)), w * 0.085], TOYS.capsules[Math.floor(noise(seed * 5 + index) * TOYS.capsules.length)]));
  const card = partOf(box, [0.05, 0.03, 0.95, 0.68]);
  fill(ctx, card, back);
  [main, extra, main, extra].forEach((color, index) => blob(ctx, partOf(card, [0.1, 0.3, 0.9, 0.85]), color, seed * 7 + index * 3));
  fill(ctx, partOf(card, [0, 0, 1, 0.24]), main);
  textRows(ctx, partOf(card, [0.08, 0.04, 0.92, 0.22]), "#ffffff", 2, seed);
  textRows(ctx, partOf(card, [0.06, 0.84, 0.7, 0.98]), "#333333", 2, seed + 4);
  wash(ctx, box, 0.16);
}

function drawPack(ctx, [back, block, ink], box, seed) {
  fill(ctx, box, back);
  const top = 0.18 + 0.2 * noise(seed);
  fill(ctx, partOf(box, [0, top, 1, top + 0.24 + 0.16 * noise(seed + 2)]), block);
  if (noise(seed + 5) > 0.5) blob(ctx, partOf(box, [0.2, 0.45, 0.8, 0.95]), block, seed);
  textRows(ctx, partOf(box, [0.14, 0.74, 0.86, 0.96]), ink, 2, seed);
  wash(ctx, box, 0.2);
}

function drawBlade(ctx, art, box) {
  fill(ctx, box, art.back);
  if (art.photo) {
    picture(ctx, art.photo, partOf(box, [0.18, 0.5, 0.82, 0.84]));
    fill(ctx, partOf(box, [0, 0.8, 1, 0.88]), art.band);
    fill(ctx, partOf(box, [0, 0.88, 1, 1]), art.base);
    writeColumn(ctx, art.title, art.font, partOf(box, [0.28, 0.05, 0.72, 0.45]), { ink: art.ink });
    return;
  }
  if (art.split) {
    fill(ctx, partOf(box, [0, 0.34, 1, 1]), art.split);
    textRows(ctx, partOf(box, [0.12, 0.07, 0.88, 0.28]), art.split, 3, 3);
  }
  writeColumn(ctx, art.title, art.font, partOf(box, [0.26, art.split ? 0.4 : 0.08, 0.74, 0.94]), { ink: art.ink });
}

function drawEmblem(ctx, box) {
  fill(ctx, box, EMBLEM.back);
  const [x, y, w, h] = partOf(box, [0.06, 0.08, 0.94, 0.92]);
  ctx.strokeStyle = EMBLEM.ink;
  [[0.5, 5], [0.44, 2]].forEach(([share, wide]) => {
    ctx.lineWidth = wide;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w * share, h * share, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  writeLine(ctx, EMBLEM.title, "latin", partOf(box, [0.18, 0.34, 0.82, 0.66]), { ink: EMBLEM.ink }, LETTERS);
}

function veil(ctx, box, night) {
  ctx.globalCompositeOperation = "destination-in";
  fill(ctx, box, `rgba(0,0,0,${0.5 + night / 2})`);
  ctx.globalCompositeOperation = "source-over";
}

function jobs() {
  const each = (name, arts, draw, night) => arts.map((art, index) => ({ box: boxOf(name, index), night: night ?? art.night, draw: (ctx, box) => draw(ctx, art, box, index + 1) }));
  return [
    ...each("tone", Object.values(TONES), (ctx, { color }, box) => fill(ctx, box, color)),
    ...each("goods", GOODS.looks, drawPack, GOODS.night),
    ...each("board", BOARDS, drawBoard),
    ...each("poster", POSTERS, drawPoster),
    ...each("menu", MENUS, drawMenu),
    ...each("toy", TOYS.cards, drawToy, TOYS.night),
    ...each("blade", BLADES, drawBlade),
    { box: boxOf("emblem", EMBLEM.slot), night: EMBLEM.night, draw: drawEmblem },
  ];
}
export const EMBLEM_CELL = shopCell("emblem", EMBLEM.slot);

function paint(canvas) {
  const ctx = canvas.getContext("2d");
  const scale = canvas.width / S.base;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  jobs().forEach(({ box, night, draw }) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(...box);
    ctx.clip();
    draw(ctx, box);
    veil(ctx, box, night);
    ctx.restore();
  });
}

function shopTexture() {
  const size = S.size[QUALITY.id] ?? S.size.high;
  const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  paint(canvas);
  const texture = Object.assign(new THREE.CanvasTexture(canvas), { colorSpace: THREE.SRGBColorSpace, anisotropy: S.anisotropy });
  loadSignAssets().then(() => {
    paint(canvas);
    texture.needsUpdate = true;
  });
  return texture;
}

export function shopArtMaterial() {
  const { level, day, direct, roughness, cut } = SHOP_NIGHT;
  const material = new THREE.MeshStandardMaterial({ map: shopTexture(), roughness, metalness: 0, alphaTest: cut });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = FACADE_NIGHT;
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "attribute float shopLit;\nvarying float vShopLit;"), "#include <begin_vertex>", "vShopLit = shopLit;");
    const lights = injectAfter(shader.fragmentShader, "#include <lights_fragment_end>", `reflectedLight.directDiffuse *= ${direct.toFixed(2)};\nreflectedLight.directSpecular *= ${direct.toFixed(2)};`);
    const head = injectAfter(`#undef USE_SHADOWMAP\n${lights}`, "#include <common>", "uniform float uNight;\nvarying float vShopLit;\nfloat shopGlow = 0.0;");
    const masked = injectAfter(head, "#include <map_fragment>", "shopGlow = clamp((diffuseColor.a - 0.5) * 2.0, 0.0, 1.0) * vShopLit;");
    shader.fragmentShader = injectAfter(masked, "#include <emissivemap_fragment>", `totalEmissiveRadiance += diffuseColor.rgb * shopGlow * mix(${day.toFixed(2)}, ${level.toFixed(2)}, uNight);`);
  };
  material.customProgramCacheKey = () => "mos-shop-art";
  return material;
}
