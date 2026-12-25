const TURN = Math.PI * 2;
const css = (hex, alpha = 1) => `rgba(${(hex >> 16) & 255}, ${(hex >> 8) & 255}, ${hex & 255}, ${alpha})`;

const placer = (rect, look) => ({
  toX: (s) => rect.left + ((look.from - s) / look.length) * rect.width,
  toY: (h) => rect.top + (1 - h) * rect.height,
  metre: rect.width / look.length,
  high: rect.height / look.wallHeight,
});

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

function paintGull(context, f, { at: [s, h], span, tilt }, ink) {
  const half = (span / 2) * f.metre;
  const lift = (span / 2) * f.high;
  const wing = (side) => {
    context.moveTo(0, 0);
    context.bezierCurveTo(side * half * 0.22, -lift * 0.5, side * half * 0.55, -lift * 0.66, side * half, -lift * 0.3);
    context.bezierCurveTo(side * half * 0.66, -lift * 0.34, side * half * 0.32, -lift * 0.12, side * half * 0.1, lift * 0.1);
    [0.36, 0.54, 0.72].forEach((t) => {
      context.moveTo(side * half * t, -lift * (0.42 + t * 0.1));
      context.lineTo(side * half * (t + 0.08), -lift * (0.1 + t * 0.3));
    });
  };
  context.save();
  context.translate(f.toX(s), f.toY(h));
  context.rotate(tilt);
  context.strokeStyle = css(ink.color);
  context.lineWidth = ink.width * f.high;
  context.beginPath();
  wing(-1);
  wing(1);
  context.moveTo(-half * 0.1, lift * 0.1);
  context.quadraticCurveTo(0, lift * 0.24, half * 0.22, lift * 0.1);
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
