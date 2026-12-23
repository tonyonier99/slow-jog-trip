// 規則見 docs/技術規範.md 第 9 節第 201 條（日曬、灰、雨痕、鏽、翹角，與夜晚的亮度分布）。
import { hash } from "../planMath.js";
import { LIGHT as L, WEAR as W } from "./signArtConfig.js";

const RUSTY = new Set(["tin", "metal"]);
const BARE = new Set(["glass", "spray", "led"]);
let grime = null;

function grimeTile() {
  if (grime) return grime;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [64, 64];
  const ctx = canvas.getContext("2d");
  const pixels = ctx.createImageData(64, 64);
  for (let index = 0; index < 4096; index += 1) {
    const coarse = hash(Math.floor((index % 64) / 9) + Math.floor(index / 576) * 13, 801);
    const value = coarse * 0.65 + hash(index, 802) * 0.35;
    pixels.data.set([value * 90, value * 80, value * 62, Math.max(0, value - 0.38) * 210], index * 4);
  }
  ctx.putImageData(pixels, 0, 0);
  grime = canvas;
  return canvas;
}

function streaks(ctx, [x, y, w, h], amount, seed) {
  const count = Math.round(W.streaks * amount * (w / 1024 + 0.35));
  for (let index = 0; index < count; index += 1) {
    const at = x + hash(seed, 810 + index * 3) * w;
    const long = h * (0.25 + hash(seed, 811 + index * 3) * 0.75);
    const wide = 1.5 + hash(seed, 812 + index * 3) ** 2 * 11;
    const run = ctx.createLinearGradient(0, y, 0, y + long);
    run.addColorStop(0, `rgba(${W.dustTone}, ${(W.streakAlpha * (0.4 + hash(seed, 813 + index) * 0.9)).toFixed(3)})`);
    run.addColorStop(1, `rgba(${W.dustTone}, 0)`);
    ctx.fillStyle = run;
    ctx.fillRect(at, y, wide, long);
  }
}

function rust(ctx, [x, y, w, h], amount, seed) {
  const count = Math.round(W.rustSpots * amount);
  for (let index = 0; index < count; index += 1) {
    const [cx, low] = [x + hash(seed, 830 + index * 5) * w, hash(seed, 831 + index * 5) < 0.6];
    const cy = low ? y + h : y;
    const size = 6 + hash(seed, 832 + index * 5) ** 2 * h * 0.32;
    const spot = ctx.createRadialGradient(cx, cy, 0, cx, cy, size);
    spot.addColorStop(0, `rgba(${W.rustTone}, ${(W.rust * amount).toFixed(3)})`);
    spot.addColorStop(0.55, `rgba(${W.rustTone}, ${(W.rust * amount * 0.55).toFixed(3)})`);
    spot.addColorStop(1, `rgba(${W.rustTone}, 0)`);
    ctx.fillStyle = spot;
    ctx.fillRect(cx - size, cy - size, size * 2, size * 2);
  }
}

function peel(ctx, [x, y, w, h], back, seed) {
  const size = h * W.peel * (1 + hash(seed, 840));
  const left = hash(seed, 841) < 0.5;
  const [cx, turn] = left ? [x, 1] : [x + w, -1];
  const fold = ctx.createLinearGradient(cx, y + h, cx + size * turn, y + h - size);
  [[0, "rgba(40,36,30,1)"], [0.48, "rgba(70,64,54,1)"], [0.52, "rgba(236,232,222,1)"], [1, back]].forEach(([stop, tone]) => fold.addColorStop(stop, tone));
  ctx.fillStyle = fold;
  ctx.beginPath();
  ctx.moveTo(cx, y + h);
  ctx.lineTo(cx + size * 1.5 * turn, y + h);
  ctx.lineTo(cx, y + h - size);
  ctx.closePath();
  ctx.fill();
}

function edges(ctx, [x, y, w, h]) {
  const rim = ctx.createLinearGradient(x, y, x, y + h);
  [[0, W.edge], [0.18, 0], [0.8, 0], [1, W.edge * 0.8]].forEach(([stop, alpha]) => rim.addColorStop(stop, `rgba(0,0,0,${alpha})`));
  ctx.fillStyle = rim;
  ctx.fillRect(x, y, w, h);
}

export function age(ctx, art, box, seed) {
  if (BARE.has(art.make)) return;
  const [x, y, w, h] = box;
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = `rgba(${W.fadeTone}, ${(W.fade * art.wear).toFixed(3)})`;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = W.dust * art.wear;
  const shift = hash(seed, 850) * 24;
  ctx.drawImage(grimeTile(), shift, shift, 40, Math.max(8, (40 * h) / w), x, y, w, h);
  ctx.globalAlpha = 1;
  streaks(ctx, box, art.wear, seed);
  if (RUSTY.has(art.make)) rust(ctx, box, art.wear, seed);
  if (art.make === "lightbox" && art.wear > W.peelFrom) peel(ctx, box, art.back[1], seed);
  edges(ctx, box);
  ctx.restore();
}

const bell = (value, middle, width) => Math.exp(-(((value - middle) / width) ** 2));

function tubeLevel(u, v, upright, seed, wear) {
  const { low, high, width, edge, deadShare, dead } = L.tube;
  const [across, length] = upright ? [u, v] : [v, u];
  const broken = hash(seed, 860) < wear * deadShare;
  const part = Math.floor(hash(seed, 861) * 4) / 4;
  const middles = [0.27, 0.73];
  const lit = middles.reduce((sum, middle, index) => {
    const off = broken && index === 0 && length >= part && length < part + 0.25;
    return sum + bell(across, middle, width) * (off ? dead : 1);
  }, 0);
  const fall = Math.min(1, u / edge + 0.55, (1 - u) / edge + 0.55, v / edge + 0.55, (1 - v) / edge + 0.55);
  return Math.min(1, (low + (high - low) * lit) * fall);
}

function spread(ctx, box, levelAt) {
  const [columns, rows] = L.grid;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [columns, rows];
  const small = canvas.getContext("2d");
  const pixels = small.createImageData(columns, rows);
  for (let index = 0; index < columns * rows; index += 1) {
    const level = levelAt(((index % columns) + 0.5) / columns, (Math.floor(index / columns) + 0.5) / rows);
    pixels.data.set([255, 255, 255, Math.round(255 * level)], index * 4);
  }
  small.putImageData(pixels, 0, 0);
  ctx.drawImage(canvas, 0, 0, columns, rows, ...box);
}

export function lightInto(ctx, art, box, seed, scale, drawText) {
  const mode = art.wear > 0.85 && art.make === "lightbox" ? "none" : L.modes[art.make];
  if (mode === "tube") spread(ctx, box, (u, v) => tubeLevel(u, v, box[3] > box[2] * 1.2, seed, art.wear));
  if (mode === "front") spread(ctx, box, (u, v) => L.front.top + (L.front.bottom - L.front.top) * v);
  if (mode === "halo") {
    spread(ctx, box, () => L.halo.base);
    ctx.save();
    ctx.shadowColor = "#fff";
    ctx.shadowBlur = L.halo.blur * scale;
    drawText(ctx);
    ctx.restore();
  }
  if (mode === "text") drawText(ctx);
}
