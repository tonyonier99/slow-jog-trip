// 規則見 docs/技術規範.md 第 9 節第 201 條（招牌版面：店名靠左加右欄、反白條、分格品項、照片、箭頭、直書、菜單、告示）。
import { photoOf } from "./signFonts.js";
import { partOf, writeColumn, writeDots, writeLine } from "./signText.js";

const NATURAL = Object.freeze({ stretch: Object.freeze([0.6, 1.02]) });
const LEFT = Object.freeze({ align: "left", stretch: Object.freeze([0.7, 1.05]) });
const SOLID_MAKES = new Set(["letters", "metal"]);

const penOf = (art, mono) => {
  if (mono) return { mono: true };
  const solid = SOLID_MAKES.has(art.make) ? { color: art.make === "letters" ? "rgba(70,66,60,1)" : "rgba(14,14,16,1)", scale: art.scale } : null;
  return { ink: art.ink, rim: art.rim, shade: art.shade, solid };
};
const pen = (ink, mono) => (mono ? { mono: true } : { ink });

function plate(ctx, box, color, mono, radius = 0) {
  if (mono) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(...box, radius);
  ctx.fill();
}

function drawPhoto(ctx, name, [x, y, w, h], round) {
  const photo = photoOf(name);
  if (!photo) return false;
  const side = Math.min(w, h);
  const [sw, sh] = w > h ? [photo.size, (photo.size * h) / w] : [(photo.size * w) / h, photo.size];
  ctx.save();
  ctx.beginPath();
  if (round) ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  else ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(photo.image, photo.x + (photo.size - sw) / 2, photo.y + (photo.size - sh) / 2, sw, sh, x, y, w, h);
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = side * 0.025;
  if (round) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  return true;
}

function sealed(ctx, art, box, mono) {
  if (!art.seal) return 0.03;
  const [x, y, w, h] = partOf(box, [0.02, 0.14, 0.02, 0.86]);
  const size = h;
  const disc = [x, y, size, size];
  plate(ctx, disc, art.sealBack, mono, art.seal.length > 1 ? size * 0.16 : size / 2);
  const inner = partOf(disc, [0.12, 0.12, 0.88, 0.88]);
  if (art.seal.length > 1) writeColumn(ctx, art.seal, art.font, partOf(inner, [0.2, 0, 0.8, 1]), pen("#fff", mono));
  else writeLine(ctx, art.seal, "black", inner, pen("#fff", mono), { stretch: [1, 1] });
  return (x + size - box[0]) / box[2] + 0.02 + w * 0;
}

function side(ctx, art, box, mono) {
  const from = sealed(ctx, art, box, mono);
  writeLine(ctx, art.title, art.font, partOf(box, [from, 0.07, 0.655, 0.93]), penOf(art, mono), { slant: art.slant });
  const [first, second] = art.side;
  writeLine(ctx, first, "plain", partOf(box, [0.69, 0.14, 0.97, 0.48]), pen(art.sideInk, mono), NATURAL);
  if (!mono) {
    ctx.fillStyle = art.sideInk;
    ctx.globalAlpha *= 0.6;
    ctx.fillRect(...partOf(box, [0.69, 0.495, 0.97, 0.51]));
    ctx.globalAlpha /= 0.6;
  }
  writeLine(ctx, second, "plain", partOf(box, [0.69, 0.53, 0.97, 0.88]), pen(art.sideInk, mono), NATURAL);
}

function modern(ctx, art, box, mono) {
  const wide = art.title.length * 0.105 + 0.02;
  writeLine(ctx, [...art.title].join(" "), art.font, partOf(box, [0.5 - wide, 0.1, 0.5 + wide, 0.68]), penOf(art, mono), { stretch: [0.6, 1.05] });
  const latin = /^[\x20-\x7e]+$/.test(art.en ?? "") ? "latin" : "plain";
  writeLine(ctx, art.en, art.script ? "script" : latin, partOf(box, [0.25, 0.72, 0.75, 0.92]), pen(art.ink, mono), { stretch: [0.7, 1.3], fill: 0.9 });
}

function items(ctx, art, box, mono) {
  writeLine(ctx, art.title, art.font, partOf(box, [0.03, 0.08, 0.6, 0.92]), penOf(art, mono));
  art.items.forEach((item, index) => {
    const [column, row] = [index % 2, Math.floor(index / 2)];
    const cell = partOf(box, [0.63 + column * 0.175, 0.13 + row * 0.38, 0.795 + column * 0.175, 0.47 + row * 0.38]);
    plate(ctx, cell, art.itemBack, mono, 6);
    writeLine(ctx, item, "plain", partOf(cell, [0.08, 0.06, 0.92, 0.94]), pen(art.itemInk, mono), NATURAL);
  });
}

function photo(ctx, art, box, mono) {
  const shown = photoOf(art.photo) !== null;
  if (shown && !mono) drawPhoto(ctx, art.photo, partOf(box, [0.7, 0.02, 0.99, 0.98]), false);
  const to = shown ? 0.68 : 0.97;
  writeLine(ctx, art.title, art.font, partOf(box, [0.03, 0.05, to, 0.68]), penOf(art, mono), { slant: art.slant });
  writeLine(ctx, art.sub, "plain", partOf(box, [0.04, 0.71, to, 0.92]), pen(art.subInk, mono), NATURAL);
}

function strip(ctx, art, box, mono) {
  writeLine(ctx, art.title, art.font, partOf(box, [0.04, 0.05, 0.96, 0.69]), penOf(art, mono), { slant: art.slant, stretch: [0.7, 1.25] });
  plate(ctx, partOf(box, [0, 0.72, 1, 1]), art.stripBack, mono);
  writeLine(ctx, art.strip, "plain", partOf(box, [0.05, 0.74, 0.95, 0.95]), pen(art.stripInk, mono), { stretch: [0.7, 1.12] });
}

function pointer(ctx, [x, y, w, h], ink, mono) {
  ctx.fillStyle = mono ? "#fff" : ink;
  ctx.beginPath();
  [[0, 0.36], [0.55, 0.36], [0.55, 0.12], [1, 0.5], [0.55, 0.88], [0.55, 0.64], [0, 0.64]].forEach(([u, v], index) => ctx[index === 0 ? "moveTo" : "lineTo"](x + w * u, y + h * v));
  ctx.closePath();
  ctx.fill();
}

function arrow(ctx, art, box, mono) {
  const to = art.side ? 0.56 : 0.74;
  writeLine(ctx, art.title, art.font, partOf(box, [0.04, 0.1, to, 0.9]), penOf(art, mono));
  if (art.side) {
    writeLine(ctx, art.side[0], "plain", partOf(box, [0.59, 0.12, 0.83, 0.48]), pen(art.sideInk, mono), NATURAL);
    writeLine(ctx, art.side[1], "plain", partOf(box, [0.59, 0.52, 0.83, 0.88]), pen(art.sideInk, mono), NATURAL);
  }
  pointer(ctx, partOf(box, [art.side ? 0.85 : 0.77, 0.16, 0.97, 0.84]), art.side ? art.sideInk : art.ink, mono);
}

function smallBoard(ctx, art, box, mono) {
  if (art.make === "led") {
    writeDots(ctx, art.title, partOf(box, [0.03, 0.1, 0.97, 0.9]), mono ? "#fff" : art.ink);
    return;
  }
  const inner = art.make === "cloth" ? partOf(box, [0.05, 0.1, 0.95, 0.9]) : box;
  const low = art.sub ? 0.66 : 0.92;
  writeLine(ctx, art.title, art.font, partOf(inner, [0.05, 0.07, 0.95, low]), penOf(art, mono), { stretch: [0.7, 1.35] });
  writeLine(ctx, art.sub, "plain", partOf(inner, [0.06, 0.69, 0.94, 0.92]), pen(art.subInk, mono), { stretch: [0.7, 1.15] });
}

function bladeBoard(ctx, art, box, mono) {
  const top = art.head ? 0.24 : 0.04;
  if (art.head) {
    const [x, y, w] = partOf(box, [0.12, 0.03, 0.88, 0.2]);
    plate(ctx, [x, y, w, w], art.headBack, mono, w / 2);
    writeLine(ctx, art.head, "black", partOf([x, y, w, w], [0.15, 0.15, 0.85, 0.85]), pen("#fff", mono), { stretch: [1, 1] });
  }
  const chars = [...art.title].length;
  const low = Math.min(0.86, top + chars * 0.27);
  writeColumn(ctx, art.title, art.font, partOf(box, [0.1, top, 0.9, low]), penOf(art, mono), art.rim ? 0.82 : 0.94);
  writeLine(ctx, art.foot, "plain", partOf(box, [0.08, 0.88, 0.92, 0.97]), pen(art.ink, mono), { stretch: [0.5, 1.05] });
}

function stripBoard(ctx, art, box, mono) {
  if (art.make === "led") writeDots(ctx, art.title, partOf(box, [0.01, 0.1, 0.99, 0.9]), mono ? "#fff" : art.ink);
  else writeLine(ctx, art.title, art.font, partOf(box, [0.04, 0.16, 0.96, 0.84]), pen(art.ink, mono), { stretch: [0.7, 1.3] });
}

function menu(ctx, art, box, mono) {
  writeLine(ctx, art.title, art.font, partOf(box, [0.08, 0.04, 0.92, 0.18]), pen(art.ink, mono), NATURAL);
  const shown = mono ? 0 : art.photos.filter((name, index) => drawPhoto(ctx, name, partOf(box, [0.07 + index * 0.45, 0.2, (art.photos.length > 1 ? 0.5 : 0.93) + index * 0.43, 0.42]), false)).length;
  const top = shown > 0 ? 0.45 : 0.21;
  const step = (0.95 - top) / art.rows.length;
  art.rows.forEach(([name, price], index) => {
    const line = [0.09, top + step * index, 0.7, top + step * (index + 1)];
    writeLine(ctx, name, "plain", partOf(box, line), pen(art.rowInk, mono), { ...LEFT, fill: 0.78 });
    writeLine(ctx, price, "plain", partOf(box, [0.72, line[1], 0.92, line[3]]), pen(art.ink, mono), { ...NATURAL, fill: 0.78 });
  });
}

function hero(ctx, art, box, mono) {
  writeLine(ctx, art.title, art.font, partOf(box, [0.07, 0.05, 0.93, 0.27]), penOf(art, mono), { stretch: [0.6, 1.3] });
  if (!mono) drawPhoto(ctx, art.photos[0], partOf(box, [0.06, 0.28, 0.94, 0.76]), false);
  writeLine(ctx, `$${art.price}`, "black", partOf(box, [0.08, 0.77, 0.52, 0.95]), pen(art.ink, mono), NATURAL);
  writeLine(ctx, art.foot, "plain", partOf(box, [0.55, 0.8, 0.94, 0.93]), pen(art.ink, mono), NATURAL);
}

function notice(ctx, art, box, mono) {
  writeLine(ctx, art.title, art.font, partOf(box, [0.08, 0.1, 0.92, 0.42]), pen(art.ink, mono), { stretch: [0.5, 1.3] });
  const step = 0.46 / art.lines.length;
  const key = art.make === "spray" ? art.font : "plain";
  art.lines.forEach((line, index) => writeLine(ctx, line, key, partOf(box, [0.1, 0.45 + step * index, 0.9, 0.45 + step * (index + 1)]), pen(art.ink, mono), { ...NATURAL, fill: 0.72 }));
}

function door(ctx, art, box, mono) {
  writeLine(ctx, art.title, "plain", partOf(box, [0.08, 0.1, 0.62, 0.4]), pen(art.ink, mono), NATURAL);
  writeLine(ctx, art.number, "black", partOf(box, [0.08, 0.4, 0.74, 0.92]), pen(art.ink, mono), { stretch: [0.7, 1.05], fill: 1.05 });
  writeLine(ctx, "號", "plain", partOf(box, [0.76, 0.55, 0.93, 0.9]), pen(art.ink, mono), NATURAL);
}

function road(ctx, art, box, mono) {
  writeLine(ctx, art.title, "plain", partOf(box, [0.08, 0.08, 0.92, 0.62]), pen(art.ink, mono), { stretch: [0.8, 1.2] });
  writeLine(ctx, art.en, "plain", partOf(box, [0.1, 0.63, 0.9, 0.9]), pen(art.ink, mono), NATURAL);
}

function bold(ctx, art, box, mono) {
  writeLine(ctx, art.title, art.font, partOf(box, [0.05, 0.1, 0.95, 0.9]), penOf(art, mono), { stretch: [0.7, 1.4] });
  if (mono) return;
  ctx.strokeStyle = art.ink;
  ctx.lineWidth = box[3] * 0.018;
  ctx.strokeRect(...partOf(box, [0.012, 0.05, 0.988, 0.95]));
}

export const LAYS = Object.freeze({ side, bold, modern, items, photo, strip, arrow, small: smallBoard, blade: bladeBoard, banner: stripBoard, menu, hero, notice, door, road, plain: () => {} });
