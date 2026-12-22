// 規則見 docs/技術規範.md 第 9 節第 193 條：科學與航太館北側——西北玻璃塔、內凹的外廊與斜撐牆、字牆、門廳、空橋。
import { SCI, SCI_COLORS as C } from "./sciAeroConfig.js";
import { boxQuads, faceOf, fine, pair, quad, range, wallQuads } from "./adminHallParts.js";
import { glassGrid, strutQuads } from "./sciAeroParts.js";
import { SCI_PLACE as P } from "./sciAeroSouth.js";

const TOP = SCI.top;
const FULL = pair(0, TOP);
const width = ([a, b]) => b - a;

function curtain(face, span) {
  const { band, bars, upright } = SCI.towerFace;
  const storeys = range(10).map((index) => index * SCI.each);
  const cuts = range(Math.max(0, Math.round(width(span) / upright) - 1)).map((index) => span[0] + (index + 1) * upright);
  return [
    ...storeys.flatMap((y, row) => [face.pane(span, [y, Math.min(TOP, y + SCI.each)], 0, C.dark[row % 4]), face.pane(span, [y + SCI.each - band, y + SCI.each], 0.03, C.towerBand)]),
    face.pane(span, [storeys[9] + SCI.each, TOP], 0.03, C.towerBand),
    ...fine(storeys.flatMap((y) => bars.map((share) => face.pane(span, [y + SCI.each * share, y + SCI.each * share + 0.07], 0.04, C.towerBar)))),
    ...fine(cuts.map((s) => face.pane([s - 0.06, s + 0.06], FULL, 0.05, C.towerBar))),
  ];
}

function towerCanopy(face) {
  const { v, y, out, thick, deep } = SCI.towerFace.canopy;
  return y.flatMap((level, index) => face.ledge(v, [level, level + thick], [0.1, out - index * deep], C.canopy));
}

function tower() {
  const { u, v } = SCI.tower;
  const north = faceOf(P, "north", [u[0], v[0]]);
  const west = faceOf(P, "west", [u[0], 0]);
  const east = faceOf(P, "east", [u[1], 0]);
  return [...curtain(north, [0, width(u)]), ...curtain(west, v), ...curtain(east, [v[0], SCI.notch.v]), ...towerCanopy(west)];
}

function gallery() {
  const { rows, slab, out, rail, posts, bar, panes, soffit } = SCI.gallery;
  const face = faceOf(P, "north", [SCI.notch.u[0], SCI.notch.v]);
  const span = pair(0, width(SCI.notch.u));
  const count = Math.round(span[1] / posts);
  const spots = range(count + 1).map((index) => (span[1] * index) / count);
  const level = (y, row) => {
    const top = Math.min(TOP, y + SCI.each - slab);
    return [
      ...glassGrid(face, span, [y, top], 0, { cols: Math.round(span[1] / panes), rows: [0, 0.3, 0.78, 1], tints: C.dark, bar: 0.08, frame: C.edge, salt: row }),
      ...(row === 0 ? [] : [...face.ledge(span, [y - slab, y], [0, out], C.deck), face.pane(span, [y - soffit, y], out + 0.02, C.edge)]),
      ...fine([rail, rail * 0.62, rail * 0.3].map((h) => face.pane(span, [y + h - bar / 2, y + h + bar / 2], out - 0.08, C.rail))),
      ...fine(spots.map((s) => face.pane([Math.max(0, s - bar / 2), Math.min(span[1], s + bar / 2)], [y, y + rail], out - 0.09, C.rail))),
    ];
  };
  return [...rows.flatMap(level), face.pane(span, [rows[9] + SCI.each - slab, TOP], out, C.deck)];
}

function chevronWall() {
  const { rows, beam, out, size, foot, tip, plate: [wide, high], guard, lines } = SCI.chevron;
  const face = faceOf(P, "west", [SCI.notch.u[1], 0]);
  const deep = SCI.notch.v;
  const mid = deep / 2;
  const level = (y) => {
    const top = Math.min(TOP, y + SCI.each);
    const arms = [[0.25, mid - tip], [deep - 0.25, mid + tip]].flatMap(([from, to]) => strutQuads(P, face, { from: [from, y + foot], to: [to, top - 0.35], size, reach: [0.02, out] }, C.brace, C.beam));
    return [
      face.pane([0, deep], [y, top], 0, C.infill),
      ...face.ledge([0, deep], [y - 0.05, y + beam - 0.05], [0, out + 0.08], C.beam),
      ...arms, face.pane([mid - wide / 2, mid + wide / 2], [top - high - 0.05, top - 0.08], out + 0.03, C.brace),
      face.pane([mid - guard.half, mid + guard.half], [y + beam, y + beam + guard.high], 0.06, C.guard),
      ...fine(range(lines).map((index) => y + beam + ((index + 1) * (SCI.each - beam)) / (lines + 1)).map((at) => face.pane([0, deep], [at, at + 0.05], 0.02, C.infillLine))),
      ...fine([mid - 1.1, mid, mid + 1.1].map((s) => face.pane([s - 0.03, s + 0.03], [y + beam, top], 0.03, C.infillLine))),
    ];
  };
  return [...rows.flatMap(level), ...face.fin([0, 0.55], FULL, [0, out + 0.12], C.signEdge)];
}

const slatted = (face, span, [low, high], count) => [
  face.pane(span, [low, high], -0.12, C.hole),
  ...fine(range(count).map((index) => low + ((index + 0.3) * (high - low)) / count).map((y) => face.pane(span, [y, y + 0.055], -0.06, C.ventLip))),
  ...fine([0.25, 0.5, 0.75].map((share) => span[0] + (span[1] - span[0]) * share).map((s) => face.pane([s - 0.03, s + 0.03], [low, high], -0.05, C.vent))),
];
const hood = (face, span, { y, out, thick }) => face.ledge([span[0] - 0.05, span[1] + 0.05], [y, y + thick], [0, out], C.frame);

function signWall() {
  const { vents, span, slats, windows, big, every, crease } = SCI.sign;
  const long = width(SCI.signWall.u);
  const face = faceOf(P, "north", [SCI.signWall.u[0], 0]);
  const storeys = range(8).map((index) => index * every);
  const bands = storeys.map((up) => pair(windows.low + up, Math.min(TOP - 1, windows.high + up)));
  const upper = range(6).map((index) => pair(big.y[0] + index * every, Math.min(TOP - 1, big.y[1] + index * every)));
  const cuts = [...vents, ...bands, ...upper].flat().sort((a, b) => a - b).filter((y, index, all) => index === 0 || y > all[index - 1]);
  const inside = (y, bandList) => bandList.some(([low, high]) => y > low && y < high);
  const rows = cuts.slice(1).map((high, index) => pair(cuts[index], high)).map((y) => ({ y, holes: [...(inside((y[0] + y[1]) / 2, upper) ? [big.span] : []), ...(inside((y[0] + y[1]) / 2, [...vents, ...bands]) ? [span] : [])] })).filter(({ holes }) => holes.length);
  return [
    ...wallQuads(face, [0, long], FULL, rows, C.sign),
    ...vents.flatMap((y) => slatted(face, span, y, slats)),
    ...bands.flatMap((y, index) => [...glassGrid(face, span, y, -0.12, { cols: 4, rows: [0, 0.62, 1], tints: C.sky, bar: 0.06, frame: C.frame, salt: index }), ...hood(face, span, { ...windows.shade, y: y[0] + windows.shade.y - windows.low })]),
    ...upper.flatMap((y, index) => glassGrid(face, big.span, y, -0.12, { cols: big.cols, rows: big.rows, tints: C.sky, bar: 0.05, frame: C.signJoint, salt: index + 9 })),
    ...fine(range(10).map((index) => index * every + 3.45).map((y) => face.pane([0, long], [y, y + 0.03], 0.012, C.signJoint))),
    ...fine([face.pane([crease, crease + 0.04], FULL, 0.014, C.signJoint)]),
    faceOf(P, "east", [SCI.signWall.u[1], 0]).pane([0, SCI.lobby.v], FULL, 0, C.signEdge),
  ];
}

function lobbyCanopy(face) {
  const { canopy, beam } = SCI.lobbyFace;
  const [a, b] = canopy.span;
  const [low, high] = canopy.y;
  const sheet = (span, lift, color, up) => quad(P, [face.p(span[0], low + lift, 0.1), face.p(span[1], low + lift, 0.1), face.p(span[1], high + lift, canopy.out), face.p(span[0], high + lift, canopy.out)], [0, up, 0], color);
  const ribs = range(canopy.ribs + 1).map((index) => a + ((b - a) * index) / canopy.ribs);
  return [
    sheet([a, b], 0.03, C.canopy, 1), sheet([a, b], 0, C.canopy, -1), face.pane([a, b], [high - 0.05, high + 0.1], canopy.out, C.frame),
    ...fine(ribs.map((s) => sheet([s - canopy.rib / 2, s + canopy.rib / 2], -0.03, C.frame, -1))),
    ...face.block(beam.span, beam.y, [beam.t, beam.t + 0.3], C.frame),
    ...beam.posts.flatMap((s) => face.fin([s, s + beam.post], [0, beam.y[0]], [beam.t, beam.t + beam.post], C.frame)),
  ];
}

function lobby() {
  const L = SCI.lobbyFace;
  const long = width(SCI.lobby.u);
  const face = faceOf(P, "north", [SCI.lobby.u[0], SCI.lobby.v]);
  const span = pair(0, long);
  const [d0, d1] = L.door;
  const storey = (y, row) => [
    face.pane(span, [y, y + L.band], 0, C.ribbonWall),
    ...glassGrid(face, span, [y + L.band, Math.min(TOP, y + SCI.each)], -0.1, { cols: 8, rows: [0, 0.55, 1], tints: C.sky, bar: 0.07, frame: C.frame, salt: row + 30 }),
    ...hood(face, span, { ...L.shade, y: y + L.band + L.shade.at }),
  ];
  return [
    face.pane(span, [0, L.glass[0]], 0, C.floor),
    ...glassGrid(face, span, L.glass, -0.1, { cols: L.cols, rows: L.rows, tints: C.dark, bar: 0.1, frame: C.frame, salt: 50 }),
    face.pane([long * d0 - long * 0.4, long * d1 - long * 0.4], [L.glass[0], 2.75], -0.05, C.gallery),
    face.pane(span, [L.glass[1], L.rows2[0]], 0, C.ribbonWall),
    ...L.rows2.flatMap(storey),
    face.pane(span, [L.rows2[7] + SCI.each, TOP], 0, C.ribbonWall),
    ...lobbyCanopy(face),
    ...face.block([0, SCI.porchBox.u[0] - SCI.lobby.u[0]], [0, L.step.high], [0, L.step.out], C.floor),
    ...face.block([0, SCI.porchBox.u[0] - SCI.lobby.u[0]], [0, L.step.low], [L.step.out, L.step.lowOut], C.floor),
  ];
}

function porchBox() {
  const { u, v, high, cols, rows } = SCI.porchBox;
  const spec = { rows, tints: C.sky, bar: 0.1, frame: C.frame };
  return [
    ...glassGrid(faceOf(P, "north", [u[0], v[0]]), [0, width(u)], [0, high], 0, { ...spec, cols, salt: 60 }),
    ...glassGrid(faceOf(P, "east", [u[1], v[0]]), [0, width(v)], [0, high], 0, { ...spec, cols: 2, salt: 61 }),
    ...glassGrid(faceOf(P, "west", [u[0], v[0]]), [0, width(v)], [0, high], 0, { ...spec, cols: 2, salt: 62 }),
    faceOf(P, "north", [u[0], v[1]]).lid([0, width(u)], high, [0, width(v)], C.frame, 1),
  ];
}

function bridge() {
  const { x, v, y, slab, panes } = SCI.bridge;
  const side = (name, corner) => {
    const face = faceOf(P, name, [x[0], corner]);
    const span = pair(0, width(x));
    return [...glassGrid(face, span, [y[0] + slab, y[1] - slab], 0, { cols: panes, rows: [0, 0.35, 1], tints: C.sky, bar: 0.12, frame: C.bridge, salt: corner }), face.pane(span, [y[0], y[0] + slab], 0.02, C.bridge), face.pane(span, [y[1] - slab, y[1]], 0.02, C.bridge)];
  };
  return [...side("north", v[0]), ...side("south", v[1]), ...boxQuads(P, x, [y[0], y[0] + 0.02], v, C.bridge), ...boxQuads(P, x, [y[1] - 0.02, y[1]], v, C.bridge)];
}

export const sciNorth = () => [...tower(), ...gallery(), ...chevronWall(), ...signWall(), ...lobby(), ...porchBox(), ...bridge()];
