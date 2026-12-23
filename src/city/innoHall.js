// 規則見 docs/技術規範.md 第 9 節第 196 條「逢甲智慧創新港」：三樓外挑、窗上弧拱，一二樓白方柱分格，兩處瓦頂小雨庇與大門瓦頂，木格柵。
import { INNO, INNO_COLORS as C } from "./innoHallConfig.js";
import { box, faceOf, rangeOf, slopeQuad, windowOf, worldModel } from "./smallHallParts.js";

const { y: Y, jetty: J, bayAt } = INNO;
const NORTH = faceOf("north", INNO.main.z[0]);
const SOUTH = faceOf("south", INNO.wing.z[1]);
const EAST = faceOf("east", INNO.main.x[1]);
const WEST = faceOf("west", INNO.main.x[0]);
const SILL = Object.freeze({ ...INNO.sill, color: C.trim });
const LOOK = Object.freeze({ glass: C.glass, frame: C.frame });

function body() {
  const { main, wing } = INNO;
  const roof = ({ x, z }) => box([x[0] + 0.3, x[1] - 0.3], [Y.top, Y.top + 0.02], [z[0] + 0.3, z[1] - 0.3], C.roof);
  return { boxes: [
    box(main.x, [0, Y.jetty], main.z, C.brick),
    box(wing.x, [0, Y.jetty], wing.z, C.side),
    box(main.x, [Y.jetty, Y.top], [main.z[0] - J.out + J.reveal, main.z[1]], C.glass),
    box([wing.x[0], wing.x[1] + J.out - J.reveal], [Y.jetty, Y.top], [main.z[0], wing.z[1] - J.reveal], C.glass),
    box([wing.x[0], wing.x[1] + J.out], [Y.jetty, Y.top], [wing.z[1] - J.reveal, wing.z[1]], C.side),
    box(main.x, [Y.jetty, Y.top], [main.z[1] - J.reveal, main.z[1] + 0.01], C.brick),
    box([wing.x[0] - 0.01, wing.x[0] + J.reveal], [Y.jetty, Y.top], wing.z, C.side),
    box([main.x[0] - 0.01, main.x[0] + J.reveal], [Y.jetty, Y.top], [main.z[0] - J.out, main.z[1]], C.brick),
    roof(main), roof(wing), box(INNO.tank.x, INNO.tank.y, INNO.tank.z, C.column),
  ] };
}

// 窗頂的弧拱：兩個上角各補幾片三角形的磚牆。
function archCorners(face, centre, half, t) {
  const parts = 3;
  const base = Y.head - J.arch;
  const curve = (share) => base + J.arch * Math.sqrt(Math.max(0, 1 - share * share));
  return [-1, 1].flatMap((side) => rangeOf(parts).map((index) => {
    const [a, b] = [0.4 + (0.6 * index) / parts, 0.4 + (0.6 * (index + 1)) / parts];
    const s = (share) => centre + side * half * share;
    return { points: [face.point(s(a), curve(a), t), face.point(s(b), curve(b), t), face.point(s(b), Y.head, t), face.point(s(a), Y.head, t)], normal: face.normal, color: C.brick };
  }));
}

// 三樓外挑的一整面：窗台牆、窗間牆、窗頂牆是實體，窗洞深 reveal。
function jettyFace(face, [s0, s1], centres, out, color) {
  const half = J.window / 2;
  const depth = [out - J.reveal, out];
  const edges = [s0, ...centres.flatMap((centre) => [centre - half, centre + half]), s1];
  const piers = rangeOf(centres.length + 1).map((index) => [edges[index * 2], edges[index * 2 + 1]]);
  return {
    boxes: [
      face.slab([s0, s1], [Y.jetty, Y.sill], depth, color),
      face.slab([s0, s1], [Y.head, Y.top], depth, color),
      ...piers.map((span) => face.slab(span, [Y.sill, Y.head], depth, color)),
      face.slab([s0, s1], [Y.sill, Y.sill + 0.07], [out, out + 0.05], C.reveal),
      face.slab([s0, s1], [Y.top, Y.top + 0.12], [out - 0.3, out + 0.06], C.trim),
    ],
    quads: centres.flatMap((centre) => [
      ...archCorners(face, centre, half, out - 0.01),
      face.pane([centre - half, centre + half], [Y.sill + 0.75, Y.sill + 1.25], out - J.reveal + 0.02, C.light),
      face.pane([centre - 0.04, centre + 0.04], [Y.sill, Y.head], out - J.reveal + 0.03, C.frame),
      face.pane([centre - half, centre + half], [Y.sill + 0.68, Y.sill + 0.76], out - J.reveal + 0.03, C.frame),
    ]),
  };
}

const bayCentre = (index) => bayAt(index) + INNO.bay / 2;

function jetties() {
  const { from, to, count } = INNO.eastFace;
  const step = (to - from) / count;
  const { x } = INNO.main;
  return [
    jettyFace(NORTH, [x[0], x[1] + J.out], rangeOf(12).map(bayCentre), J.out, C.brick),
    jettyFace(EAST, [INNO.main.z[0] - J.out, INNO.wing.z[1]], rangeOf(count).map((index) => from + step * (index + 0.5)), J.out, C.side),
    { boxes: [NORTH.slab([x[0], x[1] + J.out], [Y.jetty - 0.25, Y.jetty], [0, J.out - 0.15], C.reveal), EAST.slab([INNO.main.z[0], INNO.wing.z[1]], [Y.jetty - 0.25, Y.jetty], [0, J.out - 0.15], C.reveal)] },
  ];
}

function columns() {
  const { width, out } = INNO.column;
  const { from, to, count } = INNO.eastFace;
  const north = rangeOf(13).filter((index) => index !== 9).map((index) => Math.min(bayAt(index), INNO.main.x[1] - width / 2));
  const east = rangeOf(count + 1).map((index) => from + ((to - from) * index) / count);
  const post = (face) => (s) => face.slab([s - width / 2, s + width / 2], [0, Y.jetty - 0.25], [0, out], C.column);
  return { boxes: [...north.map(post(NORTH)), ...east.map(post(EAST)), NORTH.slab([bayAt(0), bayAt(8)], Y.band, [0, 0.06], C.reveal), NORTH.slab([bayAt(10), INNO.main.x[1]], Y.band, [0, 0.12], C.side)] };
}

const bayWindow = (index, { half, y, cols, rows }) => windowOf(NORTH, [bayCentre(index) - half, bayCentre(index) + half], y, { ...LOOK, cols, rows, sill: SILL });

function northWindows() {
  const { units, east, plaque } = INNO;
  const s = (offset) => bayAt(units.bay) + offset;
  const tall = east.bays.flatMap((index) => [east.high, east.low].map((y) => windowOf(NORTH, [bayAt(index) + east.inset, bayAt(index + 1) - east.inset], y, { ...LOOK, glass: C.pale, cols: east.cols, rows: east.rows, bar: 0.09 })));
  return [
    ...INNO.uppers.map((index) => bayWindow(index, INNO.upper)),
    ...INNO.lows.map((index) => bayWindow(index, INNO.lowUpper)),
    ...INNO.lowers.map((index) => bayWindow(index, INNO.lower)),
    ...units.slits.map(([a, b]) => windowOf(NORTH, [s(a), s(b)], units.y, { ...LOOK, cols: 1 })),
    { boxes: units.spots.map((offset) => NORTH.slab([s(offset), s(offset) + units.size.wide], units.size.y, units.size.out, C.unit)), quads: units.spots.map((offset) => NORTH.pane([s(offset) + 0.12, s(offset) + 0.62], [units.size.y[0] + 0.12, units.size.y[1] - 0.12], units.size.out[1] + 0.01, C.pale)) },
    { boxes: [NORTH.slab(plaque.x, plaque.y, [0, 0.12], C.plaque)] },
    ...tall,
  ];
}

// 瓦頂雨庇：斜瓦面、白色收邊、兩側三角。
function tiledRoof([s0, s1], { low, high, out, lip }) {
  const p = NORTH.point;
  const rows = 5;
  const seams = rangeOf(rows).slice(1).map((index) => index / rows);
  const cheek = (s, x) => ({ points: [p(s, low, 0), p(s, low, out), p(s, high, 0), p(s, high, 0)], normal: [x, 0, 0], color: C.fascia });
  const strip = (share) => {
    const [y, t] = [high + (low - high) * share, out * share];
    return slopeQuad([p(s0, y + 0.025, t - 0.05), p(s1, y + 0.025, t - 0.05), p(s1, y + 0.012, t + 0.02), p(s0, y + 0.012, t + 0.02)], C.reveal);
  };
  return {
    boxes: [NORTH.slab([s0, s1], [low - lip, low], [out - 0.08, out], C.fascia), NORTH.slab([s0, s1], [low - lip, low - lip + 0.04], [0, out], C.fascia)],
    quads: [slopeQuad([p(s0, high, 0), p(s1, high, 0), p(s1, low, out), p(s0, low, out)], C.tile), ...seams.map(strip), cheek(s0, -1), cheek(s1, 1)],
  };
}

function entry() {
  const { x, y, canopy, glass, doors, pier } = INNO.entry;
  return [
    { boxes: [NORTH.slab(pier, [0, y], [0, 0.3], C.brick), NORTH.slab([x[0] + 0.3, x[1] - 0.3], [6.2, 6.8], [0, 0.1], C.reveal), NORTH.slab([glass.x[1], x[1] - 0.25], [glass.y[0], glass.y[1]], [0, 0.12], C.fascia)], quads: [NORTH.pane([x[0] + 0.3, x[1] - 0.3], [0, y], 0.03, C.dark)] },
    ...doors.map((span) => windowOf(NORTH, span, [0.1, y - 0.25], { ...LOOK, cols: 4, rows: [0.72], bar: 0.08 })),
    windowOf(NORTH, glass.x, glass.y, { ...LOOK, glass: C.pale, cols: glass.cols, rows: glass.rows, bar: 0.09 }),
    tiledRoof([x[0] - 0.1, x[1] + canopy.over], canopy),
    ...INNO.awnings.flatMap(({ bay, from, to, door }) => [
      tiledRoof([bayAt(bay) + from, bayAt(bay) + to], INNO.awning),
      { quads: [NORTH.pane([bayAt(bay) + door[0], bayAt(bay) + door[1]], [0.05, 2.4], 0.04, C.dark), NORTH.pane([bayAt(bay) + door[0] - 0.75, bayAt(bay) + door[0] - 0.15], [1.0, 2.4], 0.04, C.glass)] },
    ]),
  ];
}

const slats = (face, span, [y0, y1], count, slat, t) => rangeOf(count).map((index) => y0 + ((y1 - y0 - slat) * index) / (count - 1)).map((low) => face.slab(span, [low, low + slat], [t, t + 0.05], C.wood));

function screens() {
  const { screen, fence } = INNO;
  const side = faceOf("east", fence.x);
  const posts = Math.round((fence.z[1] - fence.z[0]) / fence.every);
  return { boxes: [
    ...slats(NORTH, screen.x, screen.y, screen.slats, screen.slat, screen.out),
    ...slats(side, fence.z, fence.y, fence.slats, fence.slat, 0),
    ...rangeOf(posts + 1).map((index) => fence.z[0] + ((fence.z[1] - fence.z[0]) * index) / posts).map((s) => side.slab([s - fence.post / 2, s + fence.post / 2], [0, fence.y[1]], [-0.1, 0], C.wood)),
  ] };
}

function otherFaces() {
  const { southFace: S, plain } = INNO;
  const small = (face, span, y) => windowOf(face, span, y, { ...LOOK, cols: plain.cols, frame: C.light, sill: SILL });
  const back = faceOf("south", INNO.main.z[1]);
  const court = faceOf("west", INNO.wing.x[0]);
  const row = (face, centres) => centres.flatMap((centre) => plain.ys.map((y) => small(face, [centre - plain.half, centre + plain.half], y)));
  return [
    ...S.upper.map((span) => small(SOUTH, span, S.ys[0])),
    ...S.top.map((span) => small(SOUTH, span, S.ys[1])),
    { boxes: [SOUTH.slab(S.duct.x, S.duct.y, [0, S.duct.out], C.duct)] },
    ...row(back, rangeOf(8).map(bayCentre).filter((s) => s < INNO.wing.x[0] - 1)),
    ...row(court, [-100.5, -96.8, -93]),
    ...row(WEST, [-109, -105]),
    ...rangeOf(INNO.eastFace.count).flatMap((index) => {
      const step = (INNO.eastFace.to - INNO.eastFace.from) / INNO.eastFace.count;
      const middle = INNO.eastFace.from + step * (index + 0.5);
      return [windowOf(EAST, [middle - 1.1, middle + 1.1], [4.1, 6.3], { ...LOOK, cols: 3, rows: [0.6] })];
    }),
  ];
}

export const INNO_MODELS = Object.freeze([worldModel(INNO.near, [body(), ...jetties(), columns(), ...northWindows(), ...entry(), screens(), ...otherFaces()])]);
