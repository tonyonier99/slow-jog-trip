const TURN = Math.PI * 2;
const css = (hex, alpha = 1) => `rgba(${(hex >> 16) & 255}, ${(hex >> 8) & 255}, ${hex & 255}, ${alpha})`;

const placer = (rect, look) => ({
  toX: (s) => rect.left + ((look.from - s) / look.length) * rect.width,
  toY: (h) => rect.top + (1 - h) * rect.height,
  metre: rect.width / look.length,
  high: rect.height / look.wallHeight,
});

export function shorePart(look, part) {
  const span = look.length / look.parts;
  return { ...look, from: look.from - span * part + look.pad, length: span + look.pad * 2 };
}

function smooth(context, points) {
  points.slice(1).forEach((to, index) => {
    const from = points[index];
    const before = points[index - 1] ?? from;
    const after = points[index + 2] ?? to;
    context.bezierCurveTo(from[0] + (to[0] - before[0]) / 6, from[1] + (to[1] - before[1]) / 6, to[0] - (after[0] - from[0]) / 6, to[1] - (after[1] - from[1]) / 6, ...to);
  });
}

function paintArea(context, f, { color, top, bottom }) {
  const place = (line) => line.map(([s, h]) => [f.toX(s), f.toY(h)]);
  const [upper, lower] = [place(top), place(bottom).reverse()];
  context.fillStyle = css(color);
  context.beginPath();
  context.moveTo(...upper[0]);
  smooth(context, upper);
  context.lineTo(...lower[0]);
  smooth(context, lower);
  context.closePath();
  context.fill();
}

function wingLine(context, side, half, lift) {
  context.moveTo(side * half * 0.06, 0);
  context.bezierCurveTo(side * half * 0.16, -lift * 0.55, side * half * 0.3, -lift * 0.86, side * half * 0.46, -lift * 0.84);
  context.bezierCurveTo(side * half * 0.66, -lift * 0.8, side * half * 0.86, -lift * 0.2, side * half, lift * 0.3);
  context.bezierCurveTo(side * half * 0.8, -lift * 0.14, side * half * 0.66, -lift * 0.5, side * half * 0.48, -lift * 0.52);
  context.bezierCurveTo(side * half * 0.34, -lift * 0.5, side * half * 0.22, -lift * 0.2, side * half * 0.12, lift * 0.14);
  context.moveTo(side * half * 0.46, -lift * 0.84);
  context.lineTo(side * half * 0.6, -lift * 0.42);
}

function paintGull(context, f, { at: [s, h], span, tilt }, ink) {
  const half = span / 2;
  const lift = half * ink.rise;
  context.save();
  context.translate(f.toX(s), f.toY(h));
  context.scale(f.metre, f.high);
  context.rotate(tilt);
  context.strokeStyle = css(ink.color, ink.alpha);
  context.lineWidth = ink.width;
  context.beginPath();
  wingLine(context, -1, half, lift);
  wingLine(context, 1, half, lift);
  context.moveTo(-half * 0.12, lift * 0.14);
  context.quadraticCurveTo(0, lift * 0.36, half * 0.3, lift * 0.1);
  context.quadraticCurveTo(half * 0.1, -lift * 0.06, -half * 0.06, 0);
  context.stroke();
  context.restore();
}

function paintChips(context, f, rect, { count, size, shades, alpha }, random) {
  for (let k = 0; k < count; k += 1) {
    const radius = size[0] + random() * (size[1] - size[0]);
    context.fillStyle = css(shades[k % shades.length], alpha);
    context.beginPath();
    context.ellipse(rect.left + random() * rect.width, rect.top + random() * rect.height, radius * f.metre, radius * f.high, 0, 0, TURN);
    context.fill();
  }
}

export function paintShore(context, rect, look, random) {
  const f = placer(rect, look);
  context.save();
  context.beginPath();
  context.rect(rect.left, rect.top, rect.width, rect.height);
  context.clip();
  context.fillStyle = css(look.ground);
  context.fillRect(rect.left, rect.top, rect.width, rect.height);
  look.areas.forEach((area) => paintArea(context, f, area));
  paintChips(context, f, rect, look.chips, random);
  look.gulls.birds.forEach((bird) => paintGull(context, f, bird, look.gulls.ink));
  context.restore();
}
