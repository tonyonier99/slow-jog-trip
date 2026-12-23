import { hash } from "../city/planMath.js";
import { photoOf } from "../city/signs/signFonts.js";
import { partOf, writeColumn, writeLine } from "../city/signs/signText.js";
import { CORNER_INK as K } from "./cornerSignConfig.js";

// 見 docs/技術規範.md 第 9 節第 225 條「招牌」。
const WIDE = Object.freeze({ stretch: Object.freeze([0.6, 1.5]) });
const pen = (art) => ({ ink: art.ink, rim: art.rim });
const spanBox = (box, x0, y0, x1, y1) => partOf(box, [x0, y0, x1, y1]);

function rect(ctx, tone, box) {
  ctx.fillStyle = tone;
  ctx.fillRect(...box);
}

function roundPhoto(ctx, name, [cx, cy], [rx, ry]) {
  const photo = photoOf(name);
  if (!photo) return;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, -0.12, 0, Math.PI * 2);
  ctx.lineWidth = ry * 0.09;
  ctx.strokeStyle = "rgba(248,240,224,0.95)";
  ctx.stroke();
  ctx.clip();
  const crop = photo.size * Math.min(1, ry / rx);
  ctx.drawImage(photo.image, photo.x, photo.y + (photo.size - crop) / 2, photo.size, crop, cx - rx, cy - ry, rx * 2, ry * 2);
  ctx.restore();
}

function waves(ctx, [x, y, w, h]) {
  for (let index = 0; index < K.wave * 2; index += 1) {
    const from = x + (hash(index, 31) * 1.3 - 0.15) * w;
    const wide = w * (0.08 + hash(index, 32) * 0.16);
    ctx.fillStyle = index % 2 ? K.waveDark : K.waveLight;
    ctx.beginPath();
    ctx.moveTo(from, y + h);
    ctx.bezierCurveTo(from + wide * 0.4, y + h * 0.6, from + wide * 1.8, y + h * 0.5, from + wide * 2.6, y);
    ctx.lineTo(from + wide * 3, y);
    ctx.bezierCurveTo(from + wide * 2.1, y + h * 0.55, from + wide * 0.9, y + h * 0.65, from + wide * 0.7, y + h);
    ctx.fill();
  }
}

function spark(ctx, [cx, cy], radius, rays) {
  ctx.strokeStyle = K.spark;
  ctx.lineCap = "round";
  for (let ray = 0; ray < rays; ray += 1) {
    const turn = (ray / rays) * Math.PI * 2;
    const far = radius * (0.75 + hash(ray, 41) * 0.35);
    ctx.lineWidth = radius * 0.05;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(turn) * radius * 0.3, cy + Math.sin(turn) * radius * 0.3);
    ctx.lineTo(cx + Math.cos(turn) * far, cy + Math.sin(turn) * far);
    ctx.stroke();
  }
}

function seams(ctx, [x, y, w, h]) {
  const count = Math.round(w / K.seam);
  for (let index = 1; index < count; index += 1) rect(ctx, K.grid, [x + (w * index) / count, y, 2, h]);
  [0.34, 0.68].forEach((share) => rect(ctx, K.grid, [x, y + h * share, w, 2]));
}

function grillTitle(ctx, art, box) {
  const [x, y, w, h] = box;
  ctx.save();
  ctx.translate(x + w * K.title, y + h * 0.5);
  ctx.rotate(K.tilt);
  const area = [0, -h * 0.34, w * K.titleWide, h * 0.46];
  writeLine(ctx, art.title, art.font, area, { ink: "#f6f4ee", rim: "#f6f4ee", shade: "#1a2c63" }, WIDE);
  writeLine(ctx, art.title, art.font, area, pen(art), WIDE);
  writeLine(ctx, "炭火現烤", "plain", [w * 0.03, h * 0.18, w * 0.19, h * 0.2], { ink: "#f6f1e4", rim: "#1f4fa8" }, WIDE);
  ctx.restore();
}

function grill(ctx, art, box, mono) {
  if (mono) return;
  const [x, y, w, h] = box;
  waves(ctx, box);
  K.sparks.forEach(([u, v, radius, rays]) => spark(ctx, [x + w * u, y + h * v], radius, rays));
  K.photos.forEach(([u, v, size, name]) => roundPhoto(ctx, name, [x + w * u, y + h * v], [(w * size) / 2, h * 0.36]));
  grillTitle(ctx, art, box);
  K.tags.forEach((u, index) => {
    const tag = [x + w * u, y + h * 0.87, w * 0.1, h * 0.08];
    rect(ctx, K.tag, tag);
    writeLine(ctx, ["外送外帶", "現點現烤", "0900-000-000"][index], "plain", tag, { ink: "#e9e4d8" }, { stretch: [0.6, 1], fill: 0.7 });
  });
  const [u, v, size, ring, face] = K.sticker;
  [[1, ring], [0.72, face]].forEach(([share, tone]) => {
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.ellipse(x + w * u, y + h * v, w * size * share, w * size * 0.62 * share, -0.1, 0, Math.PI * 2);
    ctx.fill();
  });
  writeLine(ctx, "好味", "brush", [x + w * (u - 0.03), y + h * (v - 0.09), w * 0.06, h * 0.18], { ink: "#2c5a24" }, WIDE);
  seams(ctx, box);
}

function sky(ctx, art, [x, y, w, h], mono) {
  if (mono) return;
  for (let index = 0; index < K.cloud; index += 1) {
    const [cx, cy, size] = [x + hash(index, 51) * w, y + (0.25 + hash(index, 52) * 0.75) * h, h * (0.25 + hash(index, 53) * 0.6)];
    const puff = ctx.createRadialGradient(cx, cy, 0, cx, cy, size);
    const tone = K.blush[index % 3 === 0 ? 1 : 0];
    puff.addColorStop(0, `${tone}88`);
    puff.addColorStop(1, `${tone}00`);
    rect(ctx, puff, [cx - size, cy - size, size * 2, size * 2]);
  }
  seams(ctx, [x, y, w, h]);
}

function optical(ctx, art, box, mono) {
  const [x, y, w, h] = box;
  if (!mono) {
    const warm = ctx.createLinearGradient(x, 0, x + w, 0);
    warm.addColorStop(0.35, "rgba(232,190,70,0)");
    warm.addColorStop(1, "rgba(232,186,60,0.95)");
    rect(ctx, warm, box);
  }
  writeLine(ctx, [...art.title].join(" "), art.font, spanBox(box, 0.16, 0.14, 0.9, 0.82), mono ? { mono } : { ink: art.ink, rim: "rgba(255,252,240,0.9)" }, WIDE);
}

function opticalSide(ctx, art, box, mono) {
  writeLine(ctx, [...art.title].join(" "), art.font, spanBox(box, 0.2, 0.2, 0.62, 0.78), mono ? { mono } : pen(art), WIDE);
}

function square(ctx, art, box, mono) {
  art.title.forEach((line, row) => writeLine(ctx, [...line].join(" "), art.font, spanBox(box, 0.08, 0.1 + row * 0.4, 0.76, 0.48 + row * 0.4), mono ? { mono } : { ink: art.ink, rim: "rgba(255,250,230,0.8)" }, WIDE));
  writeColumn(ctx, art.side, "plain", spanBox(box, 0.79, 0.14, 0.95, 0.84), mono ? { mono } : { ink: art.sideInk });
}

function upstairs(ctx, art, box, mono) {
  const ink = mono ? { mono } : { ink: art.ink };
  writeLine(ctx, art.title, art.font, spanBox(box, 0.12, 0.52, 0.88, 0.92), ink, WIDE);
  writeColumn(ctx, "上樓", "plain", spanBox(box, 0.12, 0.08, 0.46, 0.5), ink);
  writeColumn(ctx, "選鏡", "plain", spanBox(box, 0.54, 0.08, 0.88, 0.5), mono ? { mono } : { ink: "#22211f" });
}

function stripe(ctx, art, box, mono) {
  if (mono) return;
  art.bands.forEach(([from, to, tone]) => rect(ctx, tone, spanBox(box, 0, from, 1, to)));
}

function phoneCase(ctx, [x, y, w, h], tone) {
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, w * 0.18);
  ctx.fill();
  ctx.fillStyle = "rgba(20,24,34,0.85)";
  ctx.beginPath();
  ctx.roundRect(x + w * 0.1, y + h * 0.05, w * 0.42, h * 0.24, w * 0.1);
  ctx.fill();
}

function phone(ctx, art, box, mono) {
  writeLine(ctx, art.title, art.font, spanBox(box, 0.2, 0.26, 0.6, 0.76), mono ? { mono } : { ink: art.ink }, WIDE);
  if (mono) return;
  ["#c9ccd2", "#8f949c", "#dcdfe4", "#e9ebee"].forEach((tone, index) => phoneCase(ctx, spanBox(box, 0.7 + index * 0.066, 0.24, 0.75 + index * 0.066, 0.76), tone));
}

function lease(ctx, art, box, mono) {
  if (mono) return;
  writeLine(ctx, art.mark, "black", spanBox(box, 0.02, 0.12, 0.3, 0.88), { ink: art.markInk }, WIDE);
  writeLine(ctx, art.title, art.font, spanBox(box, 0.34, 0.12, 0.96, 0.54), { ink: art.ink }, WIDE);
  writeLine(ctx, art.sub, "plain", spanBox(box, 0.34, 0.6, 0.96, 0.86), { ink: art.ink }, WIDE);
}

const line = (ctx, art, box, mono) => writeLine(ctx, art.title, art.font, spanBox(box, 0.06, 0.12, 0.94, 0.88), mono ? { mono } : { ink: art.ink }, WIDE);

function rows(ctx, art, box, mono) {
  if (mono) return;
  art.rows.forEach((text, index) => writeLine(ctx, text, "plain", spanBox(box, 0.08, art.top + index * art.step, 0.86, art.top + (index + 0.9) * art.step), { ink: art.ink }, { align: "left", stretch: [0.7, 1.4] }));
}

function curve(ctx, [x, y, w, h], tone, [from, to]) {
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.moveTo(x, y + h * from);
  ctx.bezierCurveTo(x + w * 0.7, y + h * from, x + w, y + h * (from + (to - from) * 0.4), x + w, y + h * to);
  ctx.lineTo(x + w, y + h * from - h * 0.2);
  ctx.lineTo(x, y + h * from - h * 0.2);
  ctx.fill();
}

function pillar(ctx, art, box, mono) {
  if (mono) return;
  curve(ctx, box, "#dd8442", [0.06, 0.2]);
  rect(ctx, "#dd8442", spanBox(box, 0.84, 0, 1, 1));
  rect(ctx, "#dd8442", spanBox(box, 0, 0.8, 1, 1));
  rect(ctx, "#24376b", spanBox(box, 0.08, 0.3, 0.8, 0.8));
  phoneCase(ctx, spanBox(box, 0.18, 0.56, 0.42, 0.74), "#c7cdd8");
  phoneCase(ctx, spanBox(box, 0.48, 0.52, 0.72, 0.7), "#b9793f");
  writeLine(ctx, "LUMO", "latin", spanBox(box, 0.16, 0.34, 0.74, 0.42), { ink: art.ink }, WIDE);
}

function wash(ctx, art, box, mono) {
  if (mono) return;
  rect(ctx, "rgba(246,239,233,0.85)", spanBox(box, 0, 0.17, 0.8, 0.178));
  rect(ctx, "rgba(246,239,233,0.85)", spanBox(box, 0, 0.8, 0.8, 0.806));
  writeColumn(ctx, art.title, art.font, spanBox(box, 0.8, 0.24, 0.96, 0.74), { ink: art.ink });
}

function tea(ctx, art, box, mono) {
  writeLine(ctx, [...art.title].join(" "), art.font, spanBox(box, 0.28, 0.16, 0.8, 0.66), mono ? { mono } : { ink: art.ink }, WIDE);
  writeLine(ctx, art.sub, "plain", spanBox(box, 0.36, 0.72, 0.72, 0.88), mono ? { mono } : { ink: art.ink });
  if (!mono) roundPhoto(ctx, "tea", [box[0] + box[2] * 0.17, box[1] + box[3] * 0.5], [box[3] * 0.4, box[3] * 0.4]);
}

function stall(ctx, art, box, mono) {
  if (mono) return;
  [...art.title].forEach((letter, index) => writeLine(ctx, letter, art.font, spanBox(box, 0.08 + index * 0.13, 0.03, 0.2 + index * 0.13, 0.34), { ink: art.ink, rim: "#f7ecd2" }, WIDE));
  rect(ctx, "#1a1613", spanBox(box, 0.06, 0.38, 0.78, 0.55));
  rect(ctx, "#efece4", spanBox(box, 0.8, 0.36, 0.86, 0.6));
  art.rows.forEach((text, index) => {
    const x = 0.04 + index * 0.16;
    writeLine(ctx, text, "plain", spanBox(box, x, 0.64, x + 0.09, 0.78), { ink: "#f4f7e8" });
    writeLine(ctx, `$${40 + index * 5}`, "plain", spanBox(box, x + 0.095, 0.64, x + 0.145, 0.78), { ink: "#f6e36a" });
    writeLine(ctx, text, "plain", spanBox(box, x, 0.82, x + 0.09, 0.95), { ink: "#f4f7e8" });
    writeLine(ctx, `$${60 + index * 5}`, "plain", spanBox(box, x + 0.095, 0.82, x + 0.145, 0.95), { ink: "#f6e36a" });
  });
}

function loop(ctx, art, box, mono) {
  const ink = mono ? { mono } : { ink: art.ink };
  writeColumn(ctx, art.title.slice(0, 2), art.font, spanBox(box, 0.08, 0.1, 0.46, 0.32), ink);
  writeColumn(ctx, art.title.slice(2), art.font, spanBox(box, 0.52, 0.2, 0.92, 0.42), ink);
  if (mono) return;
  writeLine(ctx, "特餐", "plain", spanBox(box, 0.46, 0.47, 0.92, 0.53), ink);
  roundPhoto(ctx, art.photo, [box[0] + box[2] * 0.52, box[1] + box[3] * 0.74], [box[2] * 0.4, box[3] * 0.13]);
}

function food(ctx, art, box, mono) {
  if (mono) return;
  roundPhoto(ctx, art.photo, [box[0] + box[2] * 0.5, box[1] + box[3] * 0.42], [box[2] * 0.4, box[3] * 0.3]);
}

function flags(ctx, art, box, mono) {
  if (mono) return;
  [...art.title].forEach((letter, index) => writeLine(ctx, letter, art.font, spanBox(box, 0.02 + index * 0.33, 0.16, 0.31 + index * 0.33, 0.84), { ink: art.ink }, WIDE));
  [1, 2].forEach((index) => rect(ctx, "rgba(40,30,20,0.4)", spanBox(box, index / 3 - 0.004, 0, index / 3 + 0.004, 1)));
}

function frame(ctx, art, box, mono) {
  if (mono) return;
  writeLine(ctx, art.title, art.font, spanBox(box, 0.1, 0.08, 0.9, 0.32), { ink: art.ink }, WIDE);
  roundPhoto(ctx, "beef", [box[0] + box[2] * 0.5, box[1] + box[3] * 0.5], [box[2] * 0.34, box[3] * 0.14]);
  art.rows.forEach((text, index) => writeLine(ctx, text, "plain", spanBox(box, 0.14, 0.68 + index * 0.095, 0.6, 0.76 + index * 0.095), { ink: "#8a2a1e" }, { align: "left" }));
}

function banner(ctx, art, box, mono) {
  writeColumn(ctx, art.title, "plain", spanBox(box, 0.14, 0.2, 0.86, 0.94), mono ? { mono } : { ink: art.ink });
  if (!mono) rect(ctx, "#d9a92e", spanBox(box, 0, 0, 1, 0.13));
}

export const CORNER_LAYS = Object.freeze({ grill, banner, sky, optical, opticalSide, square, upstairs, stripe, phone, lease, line, rows, pillar, wash, tea, stall, loop, food, flags, frame, plain: () => {} });
