const POT_SIDES = 10;

export function doorParts(door, frame, look, kit) {
  const { door: D, colors: C } = look;
  const u = door.at * frame.width;
  const parts = [
    kit.box("paint", [door.width + 2 * D.frame, door.height + D.frame, 0.04], [u, (door.height + D.frame) / 2, -0.03], C.doorFrame),
    kit.box("paint", [door.width, door.height, 0.04], [u, door.height / 2, -0.055], door.tone ?? C.door),
  ];
  if (!door.couplets) return parts;
  const [stripWidth, stripTall] = D.couplet;
  const reach = door.width / 2 + D.frame + stripWidth / 2 + 0.03;
  const strips = [-1, 1].map((side) => kit.box("paint", [stripWidth, stripTall, 0.012], [u + side * reach, D.from + stripTall / 2, -0.056], C.couplet));
  const banner = kit.box("paint", [door.width + 2 * D.frame, D.banner, 0.012], [u, door.height + D.frame + D.banner / 2 + 0.04, -0.056], C.couplet);
  return [...parts, ...strips, banner];
}

function grilleParts(win, u, look, kit) {
  const { window: G, colors: C } = look;
  const [width, tall, bottom] = [win.width, win.height, win.sill];
  const count = Math.max(2, Math.floor(width / G.every));
  const bars = Array.from({ length: count + 1 }, (_, k) => kit.box("paint", [G.bar, tall, G.bar], [u - width / 2 + (k * width) / count, bottom + tall / 2, -G.out], C.grille));
  const rails = Array.from({ length: G.rows + 2 }, (_, k) => kit.box("paint", [width + G.bar, G.bar, G.bar], [u, bottom + (k * tall) / (G.rows + 1), -G.out], C.grille));
  return [...bars, ...rails];
}

export function windowParts(win, frame, look, kit) {
  const { window: G, colors: C } = look;
  const u = win.at * frame.width;
  const [width, tall, bottom, edge] = [win.width, win.height, win.sill, G.frame];
  const parts = [
    kit.box("paint", [width, tall, 0.03], [u, bottom + tall / 2, -0.03], C.glass),
    ...[bottom - edge / 2, bottom + tall + edge / 2].map((y) => kit.box("paint", [width + 2 * edge, edge, 0.07], [u, y, -0.045], win.tone ?? C.winFrame)),
    ...[-1, 1].map((side) => kit.box("paint", [edge, tall, 0.07], [u + side * (width / 2 + edge / 2), bottom + tall / 2, -0.045], win.tone ?? C.winFrame)),
  ];
  return win.grille ? [...parts, ...grilleParts(win, u, look, kit)] : parts;
}

export function benchParts(bench, frame, look, kit) {
  const u = bench.at * frame.width;
  const v = -(bench.depth / 2 + 0.12);
  const legs = [-1, 1].map((side) => kit.box("plank", [bench.leg, bench.seat - bench.top, bench.depth * 0.9], [u + side * (bench.length / 2 - 0.12), (bench.seat - bench.top) / 2, v], look.colors.post));
  return [kit.box("plank", [bench.length, bench.top, bench.depth], [u, bench.seat - bench.top / 2, v], look.colors.post), ...legs];
}

export function railParts(rail, frame, look, kit) {
  const R = look.rail;
  const [from, to] = [rail.from * frame.width, rail.to * frame.width];
  const count = Math.max(1, Math.round((to - from) / (rail.every ?? R.every)));
  const balusters = Array.from({ length: count + 1 }, (_, k) => kit.box("paint", [R.bar, R.height, R.bar], [from + (k * (to - from)) / count, R.height / 2, rail.v], look.colors.rail));
  const levels = Array.from({ length: rail.rows ?? 0 }, (_, k) => (R.height * (k + 1)) / (rail.rows + 1));
  const caps = [R.height - R.cap / 2, R.cap, ...levels].map((y) => kit.box("paint", [to - from + R.bar, R.cap, R.cap], [(from + to) / 2, y, rail.v], look.colors.rail));
  return [...balusters, ...caps];
}

export function potParts(pots, frame, look, kit) {
  const [from, to] = [pots.from * frame.width, pots.to * frame.width];
  const spots = [];
  for (let s = pots.spacing / 2; s < to - from; s += pots.spacing) spots.push(from + s);
  return spots.map((u, k) => kit.pot([u, pots.v], pots.radius, pots.height, k % 2 ? look.colors.potDark : look.colors.pot, POT_SIDES));
}
