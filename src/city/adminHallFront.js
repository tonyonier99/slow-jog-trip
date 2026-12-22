// 規則見 docs/技術規範.md 第 9 節第 189 條「中央量體與門廊」：凸出的實牆、七扇窗的圓弧凸窗、平頂門廊、門廳；數字在 adminHallConfig.js。
import { ADMIN, ADMIN_COLORS } from "./adminHallConfig.js";
import { ADMIN_PLACE } from "./adminHallWalls.js";
import { boxQuads, faceOf, fine, mix, pair, pickFrom, quad, range, steps, wallQuads, windowQuads } from "./adminHallParts.js";

const A = ADMIN;
const C = ADMIN_COLORS;
const P = ADMIN_PLACE;
const B = A.block;
const FRONT = faceOf(P, "north", [0, -B.out]);
const WALL = faceOf(P, "north", [0, 0]);
const frameSpec = (extra) => ({ cols: [0, 1], rows: [0, 0.25, 0.8, 1], tints: C.glass, depth: 0.2, bar: 0.08, frame: C.frameNorth, reveal: C.wallNorth, ...extra });

function block() {
  const [b0, b1] = B.span;
  const { centre, half, low } = A.bay;
  const curved = pair(centre - half, centre + half);
  const rows = B.rows.map((y) => ({ y, holes: B.slits }));
  const flat = [[b0, curved[0]], [curved[1], b1]].flatMap((span, side) => wallQuads(FRONT, span, [B.low, B.top], rows.map(({ y }) => ({ y, holes: [B.slits[side]] })), C.wallNorth));
  const side = (s, sign) => FRONT.cheek(s, [B.low, B.top], [-B.back, 0], C.wallNorth, sign);
  return [
    ...flat, side(b0, -1), side(b1, 1),
    FRONT.pane(curved, [B.low, low], 0, C.wallNorth),
    FRONT.lid(B.span, B.low, [-B.out, 0], C.soffit, -1),
    FRONT.lid(B.span, B.top, [-B.back, 0], C.coping, 1),
    ...steps([b0, curved[0], curved[1], b1]).filter((_, index) => index !== 1).map((span) => FRONT.pane(span, [B.top - A.bay.coping, B.top], 0.05, C.coping)),
    ...B.rows.flatMap((y, row) => B.slits.flatMap((slit, index) => windowQuads(FRONT, slit, y, frameSpec({ rows: [0, 0.24, 0.8, 1] }), row * 2 + index))),
  ];
}

// 圓弧：angle 由 -spread 到 spread；窗佔每一格的 share，其餘是窗間牆。
function arcOf({ centre, half, bulge }) {
  const radius = (half * half) / (2 * bulge) + bulge / 2;
  const spread = Math.asin(half / radius);
  const origin = [centre, -B.out - bulge + radius];
  const spot = (angle, grow = 0) => [origin[0] + Math.sin(angle) * (radius + grow), origin[1] - Math.cos(angle) * (radius + grow)];
  const strip = ([a, b], [y0, y1], color, grow = 0) => {
    const [[u0, v0], [u1, v1]] = [spot(a, grow), spot(b, grow)];
    const mid = (a + b) / 2;
    return quad(P, [[u0, y0, v0], [u1, y0, v1], [u1, y1, v1], [u0, y1, v0]], [Math.sin(mid), 0, -Math.cos(mid)], color);
  };
  const lip = ([a, b], y, depth, color, up) => {
    const points = [spot(a), spot(b), spot(b, -depth), spot(a, -depth)].map(([u, v]) => [u, y, v]);
    return quad(P, points, [0, up, 0], color);
  };
  return { spread, strip, lip, spot };
}

function bayWindow(arc, [a, b], y, salt) {
  const { depth } = A.bay;
  const bar = (b - a) * 0.09;
  const [y0, y1] = y;
  const cuts = [0, 0.26, 0.8, 1].map((share) => mix(y0, y1, share));
  return [
    ...steps(cuts).map((row, index) => arc.strip([a, b], row, pickFrom(C.glass[index === 1 ? 2 : index], salt, index), -depth)),
    ...fine([...[[a, a + bar], [b - bar, b]].map((edge) => arc.strip(edge, y, C.frameNorth, -depth + 0.04)),
    ...cuts.map((level) => arc.strip([a, b], [Math.max(y0, level - 0.04), Math.min(y1, level + 0.04)], C.frameNorth, -depth + 0.04)),
    arc.lip([a, b], y0, depth, C.wallNorth, 1),
    arc.lip([a, b], y1, depth, C.wallNorth, -1)]),
  ];
}

function bay() {
  const { centre, half, windows, share, low, rows, coping } = A.bay;
  const arc = arcOf(A.bay);
  const width = (arc.spread * 2) / windows;
  const cells = range(windows).map((index) => -arc.spread + width * index);
  const inner = (from) => [from + (width * (1 - share)) / 2, from + (width * (1 + share)) / 2];
  const bands = steps([low, ...rows.flat(), B.top]).filter((_, index) => index % 2 === 0);
  const walls = cells.flatMap((from) => bands.flatMap((y) => [arc.strip([from, from + width / 2], y, C.wallNorth), arc.strip([from + width / 2, from + width], y, C.wallNorth)]));
  const piers = cells.flatMap((from) => rows.flatMap((y) => [arc.strip([from, inner(from)[0]], y, C.wallNorth), arc.strip([inner(from)[1], from + width], y, C.wallNorth)]));
  const panes = cells.flatMap((from, index) => rows.flatMap((y, row) => bayWindow(arc, inner(from), y, index + row * 11)));
  const top = cells.flatMap((from) => {
    const [[u0, v0], [u1, v1]] = [arc.spot(from), arc.spot(from + width)];
    return [quad(P, [[u0, B.top, v0], [u1, B.top, v1], [u1, B.top, -B.out], [u0, B.top, -B.out]], [0, 1, 0], C.coping), arc.strip([from, from + width], [B.top - coping, B.top], C.coping, 0.05)];
  });
  const floor = FRONT.pane([centre - half, centre + half], [low - 0.05, low], 0, C.wallNorth);
  return [...walls, ...piers, ...panes, ...top, floor];
}

function porch() {
  const { centre, columns, column, roof, deck, inner } = A.porch;
  const span = (half) => pair(centre - half, centre + half);
  const posts = columns.flatMap((offset) => {
    const u = pair(centre + offset - column.width / 2, centre + offset + column.width / 2);
    const v = pair(-column.front, -column.front + column.deep);
    return [...boxQuads(P, u, [deck.high + column.base, roof.y[0]], v, C.pierNorth), ...boxQuads(P, [u[0] - 0.02, u[1] + 0.02], [deck.high, deck.high + column.base], [v[0] - 0.02, v[1] + 0.02], C.riser)];
  });
  const slim = inner.at.flatMap((offset) => boxQuads(P, [centre + offset - inner.width / 2, centre + offset + inner.width / 2], [deck.high, roof.y[0]], [-inner.t - inner.deep, -inner.t], C.pierNorth));
  const [low, high] = roof.y;
  return [
    ...posts, ...slim,
    ...WALL.block(span(roof.half), [low, high], [B.out, roof.out], C.fasciaNorth),
    ...WALL.block(span(roof.half + roof.rimOut), [high, high + roof.rim], [B.out, roof.out + roof.rimOut], C.coping),
    WALL.lid(span(roof.half - roof.soffit), low - 0.01, [0, roof.out - roof.soffit], C.soffit, -1),
    ...[[centre - roof.half, B.span[0]], [B.span[1], centre + roof.half]].map((part) => WALL.lid(part, high, [0, B.out], C.coping, 1)),
    ...WALL.block(span(deck.half), [0, deck.high], [0, deck.out], C.riser),
    WALL.lid(span(deck.half), deck.high + 0.005, [0, deck.out], C.deck, 1),
    ...WALL.block(span(deck.half), [0, deck.step], [deck.out, deck.stepOut], C.step),
  ];
}

function gate() {
  const { centre } = A.porch;
  const { half, head, leaves, lattice, latticeY, cells: [cols, rows], windows } = A.gate;
  const [b0, b1] = B.span;
  const door = pair(centre - half, centre + half);
  const views = [pair(centre - windows[1], centre - windows[0]), pair(centre + windows[0], centre + windows[1])];
  const [sill, top] = A.window.y;
  const wall = wallQuads(WALL, [b0, b1], [0, B.low], [{ y: pair(0, sill), holes: [door] }, { y: pair(sill, head), holes: [door, ...views] }, { y: pair(head, top), holes: views }], C.wallNorth);
  const looks = views.flatMap((view, index) => windowQuads(WALL, view, A.window.y, { ...A.window, tints: C.glass, frame: C.frameNorth, reveal: C.wallNorth }, index + 20));
  const doors = windowQuads(WALL, door, [A.porch.deck.high, head], { cols: range(leaves + 1).map((index) => index / leaves), rows: [0, 0.28, 0.82, 1], tints: [[C.door], [C.doorGlass, C.recess, 0x7d8480], [C.recess]], depth: 0.35, bar: 0.16, frame: C.door, reveal: C.door });
  const panels = [-1, 1].flatMap((side) => {
    const [a, b] = [centre + side * lattice[0], centre + side * lattice[1]].sort((m, n) => m - n);
    const [w, h] = [(b - a) / cols, (latticeY[1] - latticeY[0]) / rows];
    const holes = range(cols * rows).map((index) => { const [s, y] = [a + ((index % cols) + 0.5) * w, latticeY[0] + (Math.floor(index / cols) + 0.5) * h]; return WALL.pane([s - w * 0.3, s + w * 0.3], [y - h * 0.3, y + h * 0.3], 0.14, C.hole); });
    return [...WALL.fin([a, b], latticeY, [0, 0.12], C.lattice), ...fine(holes)];
  });
  const feet = [[b0, b0 + B.foot.width], [b1 - B.foot.width, b1]].flatMap((u) => boxQuads(P, u, [0, B.low], [-B.foot.deep, 0], C.pierNorth));
  return [...wall, ...looks, ...doors, ...panels, ...feet];
}

export const adminFront = () => [...block(), ...bay(), ...porch(), ...gate()];
