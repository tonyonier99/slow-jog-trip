// 規則見 docs/技術規範.md 第 9 節第 187 條：忠勤樓北側長條樓（西棟、中段、圓弧、東棟、東側兩層）；數字在 zhongqinConfig.js。
import { ZQ, ZQ_COLORS, ZQ_ROWS } from "./zhongqinConfig.js";
import { box, chance, cooler, coolerFan, cross, darkWindow, faceOf, group, lid, officeWindow, onFace, pair, pane, parapet, pick, sloped, wallWith } from "./zhongqinParts.js";

const C = ZQ_COLORS;
const D = ZQ.reveal;
const ROOF = pair(0, ZQ.roof);
const COPING = 0.55;

const halves = ([a, b], { gap }) => [pair(a, (a + b) / 2 - gap / 2), pair((a + b) / 2 + gap / 2, b)];

function ledges(face, bays) {
  const under = cross(bays, ZQ_ROWS.wide);
  const sill = ({ span, y }) => onFace(face, span, [y[0] - 0.1, y[0]], [0, 0.12], C.corbel);
  const corbel = ({ span, y }) => [0.25, 0.72].map((share) => span[0] + (span[1] - span[0]) * share).map((s) => onFace(face, [s - 0.16, s + 0.16], [y[0] - 0.55, y[0] - 0.1], [0, 0.2], C.corbel));
  return { boxes: under.map(sill), fineBoxes: under.flatMap(corbel) };
}

function coolers(face, bays, share) {
  const spots = cross(bays, ZQ_ROWS.wide).filter(({ span, y }) => chance(span[1], y[0] + 3) < share).map(({ span, y }) => [span[0] + 0.6 + chance(y[0], span[0]) * (span[1] - span[0] - 1.2), y[1] - 0.62]);
  return { fineBoxes: spots.flatMap(([s, y]) => cooler(face, s, y)), fine: spots.map(([s, y]) => coolerFan(face, s, y)) };
}

export function westWing() {
  const { x, z, bays, split, conduits, north } = ZQ.west;
  const west = faceOf("x", x[0], -1);
  const back = faceOf("z", z[0], -1);
  const openings = [...cross(bays, [ZQ_ROWS.ground, ...ZQ_ROWS.wide]), ...cross(bays.flatMap((bay) => halves(bay, split)), ZQ_ROWS.tall)];
  const front = [bays, bays.flatMap((bay) => halves(bay, split))].map((spans, index) => wallWith(west, z, index === 0 ? [0, ZQ_ROWS.wide.at(-1)[1] + 0.5] : [ZQ_ROWS.wide.at(-1)[1] + 0.5, ZQ.roof], openings.filter(({ span, y }) => spans.some((item) => item.join() === span.join()) && (index === 0 ? y[1] < ZQ_ROWS.tall[0][0] : y[0] >= ZQ_ROWS.tall[0][0])), { depth: D, color: C.wall }));
  const shaded = cross([north.slits], [...ZQ_ROWS.wide, ...ZQ_ROWS.tall]);
  return group(
    { boxes: [box([x[0] + D, x[1]], ROOF, [z[0] + D, z[1]], C.wall), ...parapet(x, z, ZQ.roof, COPING)], quads: [pane(faceOf("z", z[1], 1), x, ROOF, 0.01, C.warm)], fineBoxes: conduits.map((y) => onFace(west, z, [y, y + 0.09], [0, 0.08], C.conduit)) },
    ...front,
    wallWith(back, x, ROOF, shaded, { depth: D, color: C.wall, window: darkWindow }),
    ledges(west, bays),
    coolers(west, bays, 0.18),
  );
}

export function middleSlab() {
  const { x, z, bays } = ZQ.slab;
  const south = faceOf("z", z[1], 1);
  return group(
    { boxes: [box(x, ROOF, [z[0], z[1] - D], C.wall), ...parapet(x, z, ZQ.roof, COPING)] },
    wallWith(south, x, [ZQ.front.roof - 0.5, ZQ.roof], cross(bays, ZQ_ROWS.tall), { depth: D, color: C.warm }),
  );
}

const toward = ([ax, az], [bx, bz], depth) => {
  const size = Math.hypot(bx - ax, bz - az);
  const out = [(bz - az) / size, -(bx - ax) / size];
  return ([x, z], reach) => [x + out[0] * (reach - depth), z + out[1] * (reach - depth)];
};

function facet(a, b) {
  const { top, base, depth } = ZQ.arc;
  const shift = toward(a, b, 0);
  const out = shift([0, 0], 1);
  const quad = (reach, [y0, y1], color) => {
    const [p, q] = [shift(a, reach), shift(b, reach)];
    return sloped([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], color, [out[0], 0, out[1]]);
  };
  const rows = [...ZQ_ROWS.wide, ZQ_ROWS.tall[0]];
  const solid = [base, ...rows.flat(), top];
  const bands = Array.from({ length: solid.length / 2 }, (_, index) => quad(0, [solid[index * 2], solid[index * 2 + 1]], C.wall));
  const ledge = (y, up) => {
    const [p, q, r, s] = [shift(a, 0), shift(b, 0), shift(b, -depth), shift(a, -depth)];
    return sloped([[p[0], y, p[1]], [q[0], y, q[1]], [r[0], y, r[1]], [s[0], y, s[1]]], C.reveal, [0, up, 0]);
  };
  const mid = (share) => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];
  const upright = (y) => [0, 0.5].map((share) => { const [p, q] = [shift(mid(share), -0.05), shift(mid(share + 0.09), -0.05)]; return sloped([[p[0], y[0], p[1]], [q[0], y[0], q[1]], [q[0], y[1], q[1]], [p[0], y[1], p[1]]], C.wall, [out[0], 0, out[1]]); });
  return [...bands, ...rows.flatMap((y, index) => [quad(-depth, y, pick(index % 2 ? C.pale : C.dark, a[0], y[0])), ledge(y[0], 1), ledge(y[1], -1), ...upright(y)])];
}

export function northArc() {
  const { line, top, base, back } = ZQ.arc;
  const edges = line.slice(1).map((to, index) => [line[index], to]);
  const rim = ZQ.slab.z[0];
  const sheet = (y, up, color) => edges.map(([a, b]) => sloped([[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y, rim], [a[0], y, rim]], color, [0, up, 0]));
  const [x0, x1] = [line[0][0], line.at(-1)[0]];
  const deep = faceOf("z", back, -1);
  return group({
    boxes: [box([x0, x1], [0, base], [back, rim], C.deep), ...[0.3, 0.5, 0.7].map((share) => x0 + (x1 - x0) * share).map((x) => box([x - 0.3, x + 0.3], [0, base], [166.6, 167.2], C.column))],
    quads: [...edges.flatMap(([a, b]) => facet(a, b)), ...sheet(top, 1, C.roof), ...sheet(base, -1, C.soffit), pane(deep, [x0 + 3, x1 - 3], [0.2, 3], 0.03, C.shop[0])],
  });
}

export function eastWing() {
  const { x, z, bays, panel, single } = ZQ.east;
  const north = faceOf("z", z[0], -1);
  const south = faceOf("z", z[1], 1);
  const rows = [ZQ_ROWS.ground, ...ZQ_ROWS.wide, ...ZQ_ROWS.tall];
  return group(
    { boxes: [box(x, ROOF, [z[0] + D, z[1]], C.wall), ...parapet(x, z, ZQ.roof, COPING), onFace(north, panel, [0.6, 4.4], [0, 0.05], C.frame), onFace(north, [panel[1] + 0.35, panel[1] + 0.8], [0, ZQ.roof], [0, 0.18], C.wall)], quads: [pane(south, x, [ZQ.front.roof, ZQ.roof], 0.01, C.warm), pane(faceOf("x", x[1], 1), z, [0, ZQ.roof], 0.01, C.warm)] },
    wallWith(north, x, ROOF, [...cross([...bays, single], rows)], { depth: D, color: C.wall }),
    ...[...ZQ_ROWS.wide].map((y) => ({ quads: [pane(north, [panel[0] + 0.5, panel[0] + 1.4], [y[0] + 1.0, y[1]], 0.03, C.dark[0])] })),
    ledges(north, bays),
    coolers(north, [...bays, single], 0.55),
  );
}

export function eastAnnex() {
  const { x, z, roof, north, bays, rows, brick } = ZQ.annex;
  const [front, side, south] = [faceOf("x", x[1], 1), faceOf("z", z[0], -1), faceOf("z", z[1], 1)];
  const doors = (face, { span, y }, depth) => ({ quads: [pane(face, span, y, -depth + 0.02, C.shop[Math.floor(chance(span[0], 1) * 2)])], fine: officeWindow(face, { span, y }, depth).fine });
  return group(
    { boxes: [box([x[0], x[1] - D], [0, roof], [z[0] + D, z[1]], C.wall), ...parapet(x, z, roof, COPING), box(brick.x, [0, brick.top], brick.z, C.brick)], quads: [pane(south, x, [0, roof], 0.01, C.warm)] },
    wallWith(front, z, [0, roof], cross(bays, rows.slice(1)).concat(cross(bays, rows.slice(0, 1), { window: doors })), { depth: D, color: C.warm }),
    wallWith(side, x, [0, roof], cross([north], rows.map(([, top]) => pair(top - 2.2, top))), { depth: D, color: C.wall }),
    { fineBoxes: rows.flatMap(([, top]) => cooler(side, north[0] + 0.9, top - 0.62)), quads: [lid(x, roof + 0.02, z, C.roof)] },
  );
}
