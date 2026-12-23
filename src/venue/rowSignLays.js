import { hash } from "../city/planMath.js";
import { photoOf } from "../city/signs/signFonts.js";
import { partOf, writeColumn, writeLine } from "../city/signs/signText.js";

const WIDE = Object.freeze({ stretch: Object.freeze([0.6, 1.6]) });
const spanBox = (box, x0, y0, x1, y1) => partOf(box, [x0, y0, x1, y1]);
const penOf = (art, mono) => (mono ? { mono } : { ink: art.ink, rim: art.rim, shade: art.shade });

function rect(ctx, tone, box) {
  ctx.fillStyle = tone;
  ctx.fillRect(...box);
}

function glowAt(ctx, tone, [cx, cy], radius, alpha) {
  const fill = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  fill.addColorStop(0, `rgba(${tone},${alpha})`);
  fill.addColorStop(1, `rgba(${tone},0)`);
  rect(ctx, fill, [cx - radius, cy - radius, radius * 2, radius * 2]);
}

function photoIn(ctx, name, [x, y, w, h], round = 0.08) {
  const photo = photoOf(name);
  if (!photo) return;
  const crop = Math.min(photo.size, (photo.size * h) / w);
  const wide = Math.min(photo.size, (photo.size * w) / h);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(w, h) * round);
  ctx.clip();
  ctx.drawImage(photo.image, photo.x + (photo.size - wide) / 2, photo.y + (photo.size - crop) / 2, wide, crop, x, y, w, h);
  ctx.restore();
}

function stars(ctx, [x, y, w, h], count, seed) {
  for (let index = 0; index < count; index += 1) {
    const size = 1 + hash(index, seed) * 2.4;
    rect(ctx, `rgba(255,246,214,${(0.3 + hash(index, seed + 1) * 0.6).toFixed(2)})`, [x + hash(index, seed + 2) * w, y + hash(index, seed + 3) * h, size, size]);
  }
}

function clouds(ctx, [x, y, w, h], seed) {
  for (let index = 0; index < 34; index += 1) {
    const [cx, size] = [x + hash(index, seed) * w, h * (0.1 + hash(index, seed + 1) * 0.13)];
    ctx.fillStyle = index % 3 ? "#8fa8dc" : "#c9d4f0";
    ctx.beginPath();
    ctx.ellipse(cx, y + h * 1.02, size * 2.6, size, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function planet(ctx, [cx, cy], radius, [body, dark, ring]) {
  const ball = ctx.createRadialGradient(cx - radius * 0.35, cy - radius * 0.4, radius * 0.1, cx, cy, radius);
  ball.addColorStop(0, "#fff6ea");
  ball.addColorStop(0.35, body);
  ball.addColorStop(1, dark);
  ctx.fillStyle = ball;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  if (!ring) return;
  ctx.strokeStyle = ring;
  ctx.lineWidth = radius * 0.18;
  ctx.beginPath();
  ctx.ellipse(cx, cy, radius * 1.5, radius * 0.42, -0.3, -0.35, Math.PI + 0.35);
  ctx.stroke();
}

const PLANETS = Object.freeze([
  Object.freeze(["#e88ab4", "#7c2a5c", "#f4cfe0"]), Object.freeze(["#8fc7a0", "#2b5f48", null]), Object.freeze(["#e0b45c", "#7a4a18", "#f4e2b0"]),
  Object.freeze(["#8aa8e0", "#2c3f86", null]), Object.freeze(["#d87068", "#7a2430", "#f0c8b8"]), Object.freeze(["#b795dc", "#4a2c80", null]),
]);

function planetRow(ctx, box, from, to, count, seed) {
  const [x, y, w, h] = box;
  Array.from({ length: count }, (_, index) => index).forEach((index) => {
    const share = from + ((to - from) * (index + 0.5)) / count;
    planet(ctx, [x + w * share, y + h * (0.42 + (hash(index, seed) - 0.5) * 0.24)], h * (0.17 + hash(index, seed + 1) * 0.11), PLANETS[(index + seed) % PLANETS.length]);
  });
}

function plume(ctx, [x, y, w, h]) {
  const fill = ctx.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, "#f2a6d0");
  fill.addColorStop(1, "#8b4aa0");
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h * 0.36);
  ctx.fill();
}

function claw(ctx, art, box, mono) {
  if (!mono) {
    stars(ctx, box, 90, 11);
    clouds(ctx, box, 21);
    plume(ctx, spanBox(box, 0.03, 0.06, 0.74, 0.68));
    planetRow(ctx, box, 0.77, 0.99, 3, 31);
  }
  writeLine(ctx, art.title, art.font, spanBox(box, 0.045, 0.02, 0.725, 0.74), penOf(art, mono), WIDE);
  writeLine(ctx, art.sub, "plain", spanBox(box, 0.14, 0.72, 0.62, 0.93), mono ? { mono } : { ink: "#fff6dc", rim: "#3a2a6a" }, WIDE);
}

function planets(ctx, art, box, mono) {
  if (!mono) {
    stars(ctx, box, 90, 41);
    clouds(ctx, box, 51);
    planetRow(ctx, box, 0.02, 0.52, 6, 61);
    plume(ctx, spanBox(box, 0.56, 0.12, 0.96, 0.7));
  }
  writeLine(ctx, art.title, art.font, spanBox(box, 0.58, 0.08, 0.94, 0.76), penOf(art, mono), WIDE);
}

function prizes(ctx, art, box, mono) {
  if (mono) return;
  const [x, y, w, h] = box;
  const tones = ["214,120,150", "226,186,96", "128,164,206", "150,190,130", "228,224,212", "196,110,70", "150,120,180"];
  glowAt(ctx, "255,232,180", [x + w * 0.5, y], h * 0.75, 0.75);
  for (let index = 0; index < 54; index += 1) {
    const level = Math.floor(index / 18);
    const spot = [x + hash(index, 71) * w, y + h * (0.6 + level * 0.16 + hash(index, 72) * 0.1)];
    glowAt(ctx, tones[index % tones.length], spot, h * (0.1 + hash(index, 73) * 0.08), 0.95);
    glowAt(ctx, "255,250,235", [spot[0] - h * 0.02, spot[1] - h * 0.03], h * 0.045, 0.5);
  }
  ctx.strokeStyle = "rgba(226,226,220,0.85)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.56, y);
  ctx.lineTo(x + w * 0.56, y + h * 0.2);
  [-1, 0, 1].forEach((side) => {
    ctx.moveTo(x + w * 0.56, y + h * 0.2);
    ctx.quadraticCurveTo(x + w * (0.56 + side * 0.1), y + h * 0.26, x + w * (0.56 + side * 0.05), y + h * 0.4);
  });
  ctx.stroke();
  rect(ctx, "rgba(210,230,240,0.10)", [x + w * 0.06, y, w * 0.16, h]);
}

function deck(ctx, art, box, mono) {
  if (mono) return;
  rect(ctx, "#2b2622", spanBox(box, 0.07, 0.42, 0.42, 0.92));
  rect(ctx, "#3a332c", spanBox(box, 0.1, 0.5, 0.39, 0.62));
  rect(ctx, "#c2362c", spanBox(box, 0.5, 0.1, 0.93, 0.34));
  [["#d23a34", 0.56], ["#e8d23a", 0.7], ["#4aa05a", 0.84]].forEach(([tone, u]) => {
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.arc(box[0] + box[2] * u, box[1] + box[3] * 0.62, box[3] * 0.1, 0, Math.PI * 2);
    ctx.fill();
  });
  photoIn(ctx, "ice", spanBox(box, 0.1, 0.08, 0.4, 0.36));
}

const topper = (ctx, art, box, mono) => writeLine(ctx, art.title, art.font, spanBox(box, 0.08, 0.14, 0.92, 0.86), penOf(art, mono), WIDE);

function flag(ctx, art, box, mono) {
  if (!mono) rect(ctx, "rgba(90,111,146,0.5)", spanBox(box, 0, 0.02, 1, 0.1));
  writeColumn(ctx, art.title, art.font, spanBox(box, 0.2, 0.16, 0.8, 0.86), mono ? { mono } : { ink: art.ink });
}

function columns(ctx, art, box, mono) {
  if (mono) return;
  [0.08, 0.56].forEach((from, side) => {
    for (let row = 0; row < 15; row += 1) {
      const wide = 0.2 + hash(row, 81 + side) * 0.16;
      rect(ctx, row % 4 === 3 ? "#7a3f14" : art.ink, spanBox(box, from, 0.04 + row * 0.063, from + wide, 0.04 + row * 0.063 + 0.036));
    }
  });
}

function supper(ctx, art, box, mono) {
  const [x, y, w, h] = box;
  if (!mono) {
    ctx.strokeStyle = art.mark;
    ctx.lineCap = "round";
    [[0.3, 0.09, 0], [0.2, 0.07, 1.1], [0.1, 0.06, 2.3]].forEach(([radius, thick, turn]) => {
      ctx.lineWidth = h * thick;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.2, y + h * 0.5, h * radius * 1.25, h * radius, -0.2, turn, turn + 4.6);
      ctx.stroke();
    });
  }
  writeLine(ctx, [...art.title].join(" "), art.font, spanBox(box, 0.29, 0.1, 0.94, 0.72), penOf(art, mono), WIDE);
  writeLine(ctx, art.sub, "plain", spanBox(box, 0.34, 0.75, 0.86, 0.92), mono ? { mono } : { ink: "#4a4640" }, WIDE);
}

function line(ctx, art, box, mono) {
  if (art.frame && !mono) {
    ctx.strokeStyle = art.frame;
    ctx.lineWidth = box[3] * 0.05;
    ctx.strokeRect(...spanBox(box, 0.015, 0.04, 0.985, 0.96));
  }
  const tall = (art.tall ?? 0.72) / 2;
  writeLine(ctx, art.title, art.font, spanBox(box, 0.08, 0.5 - tall, 0.92, 0.5 + tall), penOf(art, mono), WIDE);
}

function shape(ctx, art, box, mono) {
  if (!mono) photoIn(ctx, art.photo, spanBox(box, 0.1, 0.1, 0.9, 0.62), 0.5);
  writeLine(ctx, art.title, art.font, spanBox(box, 0.12, 0.68, 0.88, 0.94), penOf(art, mono), WIDE);
}

function menu(ctx, art, box, mono) {
  if (mono) return;
  writeLine(ctx, "招牌", art.font, spanBox(box, 0.1, 0.03, 0.9, 0.15), { ink: art.ink }, WIDE);
  art.photos.forEach((name, row) => {
    photoIn(ctx, name, spanBox(box, 0.07, 0.18 + row * 0.27, 0.5, 0.42 + row * 0.27));
    [0, 1, 2, 3].forEach((bar) => rect(ctx, bar === 0 ? "#6a2a1c" : "rgba(60,44,34,0.55)", spanBox(box, 0.56, 0.2 + row * 0.27 + bar * 0.055, 0.72 + hash(row * 4 + bar, 91) * 0.2, 0.225 + row * 0.27 + bar * 0.055)));
  });
}

function stall(ctx, art, box, mono) {
  if (mono) return;
  const [x, y, w, h] = box;
  [0.18, 0.5, 0.82].forEach((u) => glowAt(ctx, art.warm, [x + w * u, y + h * 0.1], h * 0.7, 0.55));
  [0.34, 0.52].forEach((v, shelf) => {
    rect(ctx, "rgba(20,14,8,0.6)", spanBox(box, 0.02, v, 0.98, v + 0.025));
    for (let index = 0; index < 26; index += 1) {
      const tall = 0.06 + hash(index, 95 + shelf) * 0.09;
      const tone = 90 + Math.round(hash(index, 97 + shelf) * 120);
      rect(ctx, `rgba(${tone},${Math.round(tone * 0.82)},${Math.round(tone * 0.6)},0.7)`, spanBox(box, 0.03 + index * 0.0365, v - tall, 0.055 + index * 0.0365, v));
    }
  });
  rect(ctx, "rgba(150,146,136,0.75)", spanBox(box, 0, 0.74, 1, 0.79));
  rect(ctx, "rgba(56,46,38,0.85)", spanBox(box, 0, 0.79, 1, 1));
  art.photos.forEach((name, index) => photoIn(ctx, name, spanBox(box, 0.06 + index * 0.235, 0.6, 0.23 + index * 0.235, 0.74), 0.3));
}

function shutter(ctx, art, box, mono) {
  if (mono) return;
  for (let row = 0; row < 34; row += 1) {
    rect(ctx, "rgba(0,0,0,0.32)", spanBox(box, 0, row / 34, 1, row / 34 + 0.006));
    rect(ctx, "rgba(255,255,255,0.09)", spanBox(box, 0, row / 34 + 0.008, 1, row / 34 + 0.014));
  }
}

const column = (ctx, art, box, mono) => writeColumn(ctx, art.title, art.font, spanBox(box, 0.12, 0.06, 0.88, 0.94), mono ? { mono } : { ink: art.ink });

export const ROW_LAYS = Object.freeze({ claw, planets, prizes, deck, topper, flag, columns, supper, line, shape, menu, stall, shutter, column });
