import { post } from "../city/landmarkParts.js";
import { FINE, GYM_CORE, GYM_LOOKS, GYM_NORTH as N, GYM_ROOF } from "./gymHallConfig.js";
import { roofHeight } from "./gymRoof.js";
import { band, bar, cuts, lerp, lines, offset, range, ribbon, slab, stripes } from "./gymSkin.js";

// 規則見 docs/技術規範.md 第 9 節第 192 條「北面」。牆線由東往西走，外側朝北。
const front = ([west, east], z) => [[east, z], [west, z]];
const WALLS = Object.freeze([front(N.span, N.face), [[N.span[0], N.face], [N.span[0], GYM_CORE.z[0]]], [[N.east.x, N.east.z[1]], [N.east.x, N.east.z[0]]], [[GYM_CORE.x[1] - 1, N.east.z[1]], [N.east.x, N.east.z[1]]]]);

function slatLines([, low, high]) {
  const { every, proud, height } = N.slats;
  const stops = cuts([low + every / 2, high - every / 2], FINE ? every : every * 2);
  return WALLS.flatMap((path) => lines("slat", path, stops, height, proud));
}

const upperPieces = () => N.bands.flatMap((row) => {
  const [look, low, high] = row;
  return [
    ...WALLS.map((path) => ribbon(look, path, [low, high])),
    ...(look === "louver" ? slatLines(row) : []),
    ...(look === "frost" ? stripes("mullion", WALLS[0], [low, high], { every: 1.54, width: 0.07 }) : []),
  ];
});

function hallPieces() {
  const z = GYM_CORE.z[0];
  const { x } = N.east;
  const top = N.bands[N.bands.length - 1][2];
  const stops = cuts([-92, -12], 8);
  const wall = stops.slice(1).map((to, index) => ribbon("dark", front([stops[index], to], z), [top - 3, roofHeight((stops[index] + to) / 2) - GYM_ROOF.thick + 0.3]));
  return [...wall, slab("pale", [N.span[0], x], [top - 0.5, top - 0.3], [N.face + 0.1, z]), slab("roof", [-15, x], [top - 0.5, top - 0.3], [z, N.east.z[1]])];
}

function bayGlass(from, to) {
  const { y, panes, rows, bar: width } = N.glass;
  const path = front([from, to], N.wall);
  return [ribbon("dark", path, y), ...stripes("mullion", path, y, { every: (to - from) / panes, width }), ...lines("mullion", path, [...rows, y[0] + 0.05], width)];
}

function baySill(from, to) {
  const { y, out, slope: [low, high], slopeOut } = N.sill;
  const path = front([from, to], N.wall - out);
  const wedge = bar("frost", [(from + to) / 2, high, N.wall], [(from + to) / 2, low, N.wall - slopeOut], [to - from - 1, 0.05]);
  return [...band("cream", path, y, out), wedge];
}

function bayWall(from, to) {
  const path = front([from, to], N.wall - 0.1);
  return [ribbon("pale", path, [0, N.glass.y[1]]), ...N.solid.strips.flatMap((y) => [ribbon("dark", front([from + 0.6, to - 0.6], N.wall - 0.14), y), ...stripes("mullion", front([from + 0.6, to - 0.6], N.wall - 0.14), y, { every: 1.5, width: 0.07 })])];
}

function groundPieces() {
  const { at, z, radius, top } = N.columns;
  const { beam, entry, solid, span } = N;
  const west = at.filter((x) => x < entry.x[0]);
  const east = [solid.from, ...at.filter((x) => x > solid.from), N.east.x];
  const bays = [...west, entry.x[0]];
  return [
    ...at.map((x) => post(GYM_LOOKS.pale, radius, top, [x, 0, x < span[0] ? GYM_CORE.z[0] : z], FINE ? 14 : 8)),
    ...bays.slice(1).flatMap((to, index) => [...bayGlass(bays[index], to), ...baySill(bays[index], to)]),
    ...east.slice(1).flatMap((to, index) => bayWall(east[index], to)),
    ...band("cream", front(span, beam.z), beam.y, 2.2),
    ...WALLS.slice(2).flatMap((path) => [ribbon("pale", path, [0, beam.y[1]]), ...N.sideWindows.flatMap((y) => [ribbon("dark", offset(path, 0.04), y), ...stripes("mullion", path, y, { every: 1.6, width: 0.08, proud: 0.07 })])]),
  ];
}

function entryPieces() {
  const { x, z, post: wide, floors, glass, top, bays, board: [boardX, boardY], wood: [woodX, woodY] } = N.entry;
  const inside = [x[0] + wide, x[1] - wide];
  const path = front(inside, z + 0.25);
  const sheets = floors.map((low) => [low, low + glass]);
  return [
    slab("dark", x, [0, top], [z + 0.3, N.wall]),
    ...x.map((edge, index) => slab("frame", [edge, edge + (index ? -wide : wide)], [0, top], [z - 0.15, z + 0.4])),
    ...floors.flatMap((low) => [slab("pale", inside, [low - 0.35, low], [z + 0.1, z + 0.35])]),
    slab("frame", inside, [top - 0.4, top], [z - 0.05, z + 0.35]),
    ...sheets.flatMap((y) => [...stripes("frame", path, y, { every: (inside[1] - inside[0]) / (bays * 2), width: 0.12 }), ...lines("mullion", path, [lerp(...y, 0.62)], 0.06)]),
    ...range(Math.floor(top / 1.6)).flatMap((index) => x.map((edge, side) => slab("shade", [edge + (side ? -wide + 0.12 : 0.12), edge + (side ? -0.12 : wide - 0.12)], [index * 1.6 + 1.2, index * 1.6 + 1.28], [z - 0.18, z - 0.14]))),
    slab("board", boardX, boardY, [z + 0.02, z + 0.12]),
    slab("wood", woodX, woodY, [z, z + 0.15]),
  ];
}

export const northPieces = () => [...upperPieces(), ...hallPieces(), ...groundPieces(), ...entryPieces()];
