import { hash } from "../city/planMath.js";
import { photoOf } from "../city/signs/signFonts.js";
import { partOf, writeColumn, writeLine } from "../city/signs/signText.js";

const WIDE = Object.freeze({ stretch: Object.freeze([0.6, 1.5]) });
const SANS = '"PingFang TC", "Heiti TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif';
const span = (box, x0, y0, x1, y1) => partOf(box, [x0, y0, x1, y1]);
const pen = (art, mono, extra = {}) => (mono ? { mono } : { ink: art.ink, ...extra });

function rect(ctx, tone, box) {
  ctx.fillStyle = tone;
  ctx.fillRect(...box);
}

function oval(ctx, tone, [cx, cy, rx, ry]) {
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundPhoto(ctx, name, [cx, cy, radius]) {
  const photo = photoOf(name);
  if (!photo) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(photo.image, photo.x, photo.y, photo.size, photo.size, cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.restore();
}

function sans(ctx, text, [x, y, w, h], tone) {
  ctx.save();
  ctx.fillStyle = tone;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 ${h * 0.86}px ${SANS}`;
  ctx.fillText(text, x + w / 2, y + h / 2, w);
  ctx.restore();
}

function scribble(ctx, tone, box, rows, seed) {
  const [x, y, w, h] = box;
  Array.from({ length: rows }, (_, row) => row).forEach((row) => {
    let from = 0;
    for (let word = 0; word < 14 && from < 0.94; word += 1) {
      const wide = Math.min(0.96 - from, 0.04 + hash(seed + row * 17 + word, 61) * 0.1);
      rect(ctx, tone, [x + w * from, y + (h * (row + 0.28)) / rows, w * wide, (h / rows) * 0.4]);
      from += wide + 0.022;
    }
  });
}

const line = (ctx, art, box, mono) => writeLine(ctx, art.title, art.font, span(box, 0.05, 0.14, 0.95, 0.86), pen(art, mono), WIDE);
const column = (ctx, art, box, mono) => writeColumn(ctx, art.title, art.font, span(box, 0.12, 0.05, 0.88, 0.95), pen(art, mono));

function ice(ctx, art, box, mono) {
  const [x, y, w, h] = box;
  writeLine(ctx, art.latin, "latin", span(box, 0.4, 0.1, 0.94, 0.62), pen(art, mono), WIDE);
  writeLine(ctx, art.title, "soft", span(box, 0.46, 0.68, 0.9, 0.9), pen(art, mono), WIDE);
  if (mono) return;
  oval(ctx, "#f4f6fb", [x + w * 0.2, y + h * 0.5, h * 0.4, h * 0.4]);
  roundPhoto(ctx, art.photo, [x + w * 0.2, y + h * 0.5, h * 0.36]);
}

function fruit(ctx, art, box, mono) {
  if (!mono) ["#d8572c", "#e3b02c", "#7fa23a", "#d8572c", "#c8313a"].forEach((tone, index) => oval(ctx, tone, [box[0] + box[2] * (0.06 + index * 0.225), box[1] + box[3] * (index % 2 ? 0.78 : 0.3), box[3] * 0.17, box[3] * 0.15]));
  writeLine(ctx, art.title, art.font, span(box, 0.14, 0.08, 0.86, 0.66), pen(art, mono, { rim: "#141c48" }), WIDE);
  writeLine(ctx, art.sub, "plain", span(box, 0.2, 0.7, 0.8, 0.92), mono ? { mono } : { ink: "#e6e9f2" }, WIDE);
}

function sale(ctx, art, box, mono) {
  writeLine(ctx, art.title, art.font, span(box, 0.05, 0.1, 0.52, 0.52), pen(art, mono), WIDE);
  writeLine(ctx, art.price, "black", span(box, 0.54, 0.12, 0.92, 0.9), pen(art, mono, { rim: "#fff6da" }), WIDE);
  if (!mono) scribble(ctx, "rgba(90,40,30,0.6)", span(box, 0.06, 0.58, 0.5, 0.92), 2, 5);
}

function stripe(ctx, art, box, mono) {
  if (mono) return;
  art.bands.forEach(([from, to, tone]) => rect(ctx, tone, span(box, 0, from, 1, to)));
}

function flag(ctx, art, box, mono) {
  writeLine(ctx, art.title, art.font, span(box, 0.08, 0.12, 0.92, 0.62), pen(art, mono), WIDE);
  writeLine(ctx, art.sub, "plain", span(box, 0.16, 0.68, 0.84, 0.9), mono ? { mono } : { ink: "#f6d24a" }, WIDE);
}

function motor(ctx, art, box, mono) {
  writeLine(ctx, art.title, art.font, span(box, 0.06, 0.1, 0.94, 0.62), pen(art, mono), WIDE);
  writeLine(ctx, art.sub, "plain", span(box, 0.16, 0.68, 0.84, 0.9), mono ? { mono } : { ink: "#b52a24" }, WIDE);
}

function hoarding(ctx, art, box, mono) {
  if (mono) return;
  rect(ctx, "#cf3a4c", span(box, 0.03, 0.24, 0.09, 0.7));
  rect(ctx, "#eef3f4", span(box, 0.12, 0.22, 0.24, 0.72));
  writeLine(ctx, art.title, "plain", span(box, 0.125, 0.28, 0.235, 0.66), { ink: "#33566a" }, WIDE);
  sans(ctx, "施工期間　敬請見諒", span(box, 0.36, 0.28, 0.66, 0.62), art.ink);
  writeLine(ctx, art.latin, "latin", span(box, 0.7, 0.36, 0.95, 0.62), { ink: art.ink }, WIDE);
  scribble(ctx, "rgba(233,246,248,0.55)", span(box, 0.36, 0.72, 0.9, 0.86), 1, 11);
}

function cabin(ctx, art, box, mono) {
  if (mono) return;
  const [x, y, w, h] = box;
  [0.115, 0.33, 0.55, 0.77, 0.985].forEach((u) => rect(ctx, "rgba(70,96,116,0.35)", [x + w * u, y, 3, h]));
  sans(ctx, art.title, span(box, 0.24, 0.14, 0.52, 0.28), art.ink);
  writeLine(ctx, art.latin, "latin", span(box, 0.3, 0.32, 0.5, 0.39), { ink: art.ink }, WIDE);
  [[0.13, 0.2], [0.82, 0.22]].forEach(([u, v]) => { rect(ctx, "#7d97a8", span(box, u, v, u + 0.075, v + 0.17)); rect(ctx, "#b9c9d3", span(box, u + 0.006, v + 0.03, u + 0.036, v + 0.14)); });
  [[0.35, 0.86, 0.03, "#3f7fc0"], [0.46, 0.83, 0.02, "#6aa6d4"], [0.4, 0.88, 0.045, "#8dbbdb"], [0.62, 0.5, 0.02, "#8cb95a"], [0.93, 0.42, 0.035, "#86b552"], [0.95, 0.62, 0.028, "#a3c96a"], [0.92, 0.76, 0.03, "#7fae4c"], [0.7, 0.45, 0.018, "#5f97c8"]].forEach(([u, v, size, tone]) => oval(ctx, tone, [x + w * u, y + h * v, w * size * 0.5, h * size * 2]));
  scribble(ctx, "rgba(64,110,150,0.45)", span(box, 0.58, 0.78, 0.76, 0.9), 2, 23);
}

function gym(ctx, art, box, mono) {
  if (mono) return;
  const [x, y, w, h] = box;
  ctx.strokeStyle = art.ink;
  ctx.lineWidth = h * 0.02;
  ctx.beginPath();
  ctx.arc(x + w * 0.4, y + h * 0.24, h * 0.13, Math.PI, 0);
  ctx.stroke();
  writeLine(ctx, art.latin, "latin", span(box, 0.12, 0.38, 0.68, 0.56), { ink: art.ink }, WIDE);
  scribble(ctx, "rgba(222,222,226,0.75)", span(box, 0.14, 0.62, 0.66, 0.9), 3, 37);
  rect(ctx, "#c9b8a4", span(box, 0.76, 0.02, 1, 0.98));
  roundPhoto(ctx, "tea", [x + w * 0.88, y + h * 0.52, h * 0.2]);
}

function notice(ctx, art, box, mono) {
  if (mono) return;
  writeLine(ctx, art.title, art.font, span(box, 0.14, 0.06, 0.86, 0.3), { ink: art.ink }, WIDE);
  scribble(ctx, "rgba(40,42,48,0.7)", span(box, 0.12, 0.36, 0.9, 0.92), 7, 41);
}

function poster(ctx, art, box, mono) {
  if (mono) return;
  writeLine(ctx, art.title, art.font, span(box, 0.08, 0.06, 0.92, 0.3), { ink: art.ink }, WIDE);
  roundPhoto(ctx, art.photo, [box[0] + box[2] * 0.3, box[1] + box[3] * 0.64, box[3] * 0.27]);
  scribble(ctx, "rgba(70,44,30,0.65)", span(box, 0.56, 0.42, 0.94, 0.88), 5, 53);
}

function hallGlass(ctx, art, box, mono) {
  if (mono) return;
  const [x, y, w, h] = box;
  const fade = ctx.createLinearGradient(0, y, 0, y + h);
  [[0, "#8496a0"], [0.35, "#66797f"], [0.7, "#7c8c8f"], [1, "#b3bdb8"]].forEach(([stop, tone]) => fade.addColorStop(stop, tone));
  rect(ctx, fade, box);
  Array.from({ length: 34 }, (_, index) => index).forEach((index) => {
    const share = hash(index, 881) * 0.3;
    const u = index < 14 ? 0.02 + index * 0.018 : 0.62 + (index - 14) * 0.019;
    rect(ctx, `rgba(188,198,194,${(0.1 + share).toFixed(2)})`, [x + w * u, y + h * 0.04, w * 0.011, h * 0.93]);
  });
  Array.from({ length: 22 }, (_, index) => index).forEach((index) => oval(ctx, "rgba(40,54,50,0.07)", [x + w * hash(index, 882), y + h * (0.36 + hash(index, 883) * 0.16), w * (0.08 + hash(index, 884) * 0.14), h * 0.13]));
  [[0.3, 0.52], [0.47, 0.5], [0.55, 0.64], [0.83, 0.56]].forEach(([u, v]) => { oval(ctx, "rgba(240,214,160,0.35)", [x + w * u, y + h * v, w * 0.016, h * 0.018]); oval(ctx, "rgba(252,238,205,0.9)", [x + w * u, y + h * v, w * 0.006, h * 0.007]); });
}

export const NORTH_LAYS = Object.freeze({ line, column, ice, fruit, sale, stripe, flag, motor, hoarding, cabin, gym, notice, poster, hallGlass });
