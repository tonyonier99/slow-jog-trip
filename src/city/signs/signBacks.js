// 規則見 docs/技術規範.md 第 9 節第 201 條（招牌底材：帆布燈箱、鋁板、烤漆鐵皮、木板、布條、紙、玻璃貼字、鐵捲門噴漆）。
import { hash } from "../planMath.js";
import { BUILD } from "./signArtConfig.js";

const GREY = Object.freeze({ light: "rgba(255,255,255,0.28)", dark: "rgba(0,0,0,0.3)" });

function washed(ctx, [from, to], [x, y, w, h], sideways = false) {
  const fill = sideways ? ctx.createLinearGradient(x, y, x + w, y + h) : ctx.createLinearGradient(x, y, x, y + h);
  fill.addColorStop(0, from);
  fill.addColorStop(1, to);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function uprights(ctx, [x, y, w, h], every, seed, thick = 1.5) {
  const count = Math.floor(w / every);
  for (let index = 1; index <= count; index += 1) {
    const at = x + (w * index) / (count + 1) + (hash(seed, 700 + index) - 0.5) * every * 0.1;
    ctx.fillStyle = GREY.dark;
    ctx.fillRect(at, y, thick, h);
    ctx.fillStyle = GREY.light;
    ctx.fillRect(at + thick, y, thick, h);
  }
}

function lightbox(ctx, { back }, box, seed) {
  washed(ctx, back, box, back[0].slice(1, 3) !== back[1].slice(1, 3) && hash(seed, 710) < 0.5);
  uprights(ctx, box, BUILD.seamEvery * (0.8 + hash(seed, 711) * 0.5), seed, 1);
}

function letters(ctx, { back }, box, seed) {
  washed(ctx, back, box);
  uprights(ctx, box, BUILD.panelEvery, seed, 2);
}

function metal(ctx, { back }, box, seed) {
  washed(ctx, back, box);
  const [x, y, w, h] = box;
  for (let line = 0; line < h; line += 2) {
    ctx.fillStyle = `rgba(255,255,255,${(hash(seed + line, 720) * 0.05).toFixed(3)})`;
    ctx.fillRect(x, y + line, w, 1);
  }
}

function tin(ctx, { back }, box) {
  washed(ctx, back, box);
  const [x, y, w, h] = box;
  for (let at = 0; at < w; at += BUILD.ribEvery) {
    const rib = ctx.createLinearGradient(x + at, 0, x + at + BUILD.ribEvery, 0);
    [[0, "rgba(0,0,0,0.2)"], [0.2, "rgba(255,255,255,0.2)"], [0.45, "rgba(255,255,255,0.04)"], [0.8, "rgba(0,0,0,0.04)"], [1, "rgba(0,0,0,0.2)"]].forEach(([stop, tone]) => rib.addColorStop(stop, tone));
    ctx.fillStyle = rib;
    ctx.fillRect(x + at, y, BUILD.ribEvery, h);
  }
}

function wood(ctx, { back }, box, seed) {
  washed(ctx, back, box);
  const [x, y, w, h] = box;
  const planks = Math.max(1, Math.round(h / BUILD.plank));
  for (let grain = 0; grain < h / 1.6; grain += 1) {
    const top = y + hash(seed + grain, 730) * h;
    ctx.strokeStyle = `rgba(20,10,2,${(0.05 + hash(seed + grain, 731) * 0.16).toFixed(3)})`;
    ctx.lineWidth = 0.6 + hash(seed + grain, 732) * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.bezierCurveTo(x + w * 0.3, top + (hash(seed + grain, 733) - 0.5) * 12, x + w * 0.65, top + (hash(seed + grain, 734) - 0.5) * 12, x + w, top + (hash(seed + grain, 735) - 0.5) * 6);
    ctx.stroke();
  }
  for (let plank = 1; plank < planks; plank += 1) {
    ctx.fillStyle = "rgba(10,5,0,0.6)";
    ctx.fillRect(x, y + (h * plank) / planks, w, 2.5);
  }
}

function folds(ctx, [x, y, w, h], seed, strength) {
  for (let at = 0; at < w; at += BUILD.foldEvery) {
    const wide = BUILD.foldEvery * (0.7 + hash(seed + at, 740) * 0.8);
    const start = x + at + (hash(seed + at, 741) - 0.5) * 40;
    const fold = ctx.createLinearGradient(start, y, start + wide, y + h * (hash(seed + at, 742) - 0.5));
    const deep = strength * (0.4 + hash(seed + at, 743) * 0.6);
    [[0, "rgba(0,0,0,0)"], [0.35, `rgba(0,0,0,${deep.toFixed(3)})`], [0.55, `rgba(255,255,255,${(deep * 0.8).toFixed(3)})`], [1, "rgba(255,255,255,0)"]].forEach(([stop, tone]) => fold.addColorStop(stop, tone));
    ctx.fillStyle = fold;
    ctx.fillRect(start, y, wide, h);
  }
}

function cloth(ctx, { back }, box) {
  washed(ctx, back, box);
}

function curtain(ctx, { back }, box, seed) {
  washed(ctx, back, box);
  folds(ctx, box, seed, 0.5);
}

function shutter(ctx, { back }, box, seed) {
  washed(ctx, back, box);
  const [x, y, w, h] = box;
  const step = h / BUILD.slats;
  for (let slat = 0; slat < BUILD.slats; slat += 1) {
    const top = y + slat * step;
    ctx.fillStyle = `rgba(255,255,255,${(0.1 + hash(seed + slat, 770) * 0.14).toFixed(3)})`;
    ctx.fillRect(x, top, w, step * 0.4);
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.fillRect(x, top + step * 0.8, w, step * 0.2);
  }
  ctx.fillStyle = "rgba(50,52,54,0.9)";
  ctx.fillRect(x, y + h - step * 1.4, w, step * 1.4);
}

function flat(ctx, { back }, box) {
  washed(ctx, back, box);
}

const CLEAR = () => {};

export const BACKS = Object.freeze({ lightbox, letters, metal, tin, wood, cloth, curtain, shutter, board: flat, paper: flat, chalk: flat, led: flat, enamel: flat, glass: CLEAR, spray: CLEAR });

function frame(ctx, [x, y, w, h], tones) {
  const rim = Math.max(3, Math.min(w, h) * BUILD.rim);
  const [light, mid, dark] = tones;
  ctx.fillStyle = mid;
  [[x, y, w, rim], [x, y + h - rim, w, rim], [x, y, rim, h], [x + w - rim, y, rim, h]].forEach((edge) => ctx.fillRect(...edge));
  ctx.fillStyle = light;
  ctx.fillRect(x, y, w, rim * 0.3);
  ctx.fillRect(x, y, rim * 0.3, h);
  ctx.fillStyle = dark;
  ctx.fillRect(x + rim, y + rim, w - rim * 2, rim * 0.35);
  ctx.fillRect(x, y + h - rim * 0.3, w, rim * 0.3);
  ctx.fillRect(x + w - rim * 0.3, y, rim * 0.3, h);
}

const ALUMINIUM = Object.freeze(["#d9dbdb", "#a5a9aa", "rgba(20,20,20,0.5)"]);
const STEEL = Object.freeze(["#5b5d60", "#33353a", "rgba(0,0,0,0.6)"]);
const TIMBER = Object.freeze(["#a57a4a", "#75522e", "rgba(20,10,0,0.55)"]);

function ragged(ctx, [x, y, w, h], seed) {
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w / 2, y + h * 0.1, x + w, y);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  for (let step = 0; step <= 12; step += 1) ctx.lineTo(x + (w * step) / 12, y + h - h * (0.02 + hash(seed + step, 750) * 0.05));
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function clothFinish(ctx, art, box, seed) {
  const [x, y, w, h] = box;
  folds(ctx, box, seed, 0.2);
  [[0.012, 0.16], [0.988, 0.16], [0.012, 0.88], [0.988, 0.88], [0.33, 0.13], [0.67, 0.13]].forEach(([u, v]) => {
    ctx.fillStyle = "#8f9294";
    ctx.beginPath();
    ctx.arc(x + w * u, y + h * v, BUILD.eyelet, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#141414";
    ctx.beginPath();
    ctx.arc(x + w * u, y + h * v, BUILD.eyelet * 0.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ragged(ctx, box, seed);
}

function paperFinish(ctx, art, [x, y, w, h], seed) {
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  const cut = w * (0.05 + hash(seed, 760) * 0.16);
  [[x, y, 1, 1], [x + w, y + h, -1, -1]].forEach(([cx, cy, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + sx * cut, cy);
    ctx.lineTo(cx, cy + sy * cut * 1.3);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();
  ctx.fillStyle = "rgba(226,214,170,0.65)";
  [[0.3, 0], [0.3, 0.965]].forEach(([u, v]) => ctx.fillRect(x + w * u, y + h * v, w * 0.4, h * 0.035));
}

function enamelFinish(ctx, art, [x, y, w, h]) {
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);
}

const framed = (tones) => (ctx, art, box) => frame(ctx, box, tones);

export const FINISHES = Object.freeze({
  lightbox: framed(ALUMINIUM), letters: CLEAR, metal: framed(STEEL), tin: CLEAR, wood: CLEAR, cloth: clothFinish, curtain: CLEAR, shutter: CLEAR,
  board: framed(ALUMINIUM), chalk: framed(TIMBER), led: framed(STEEL), paper: paperFinish, glass: CLEAR, spray: CLEAR, enamel: enamelFinish,
});
