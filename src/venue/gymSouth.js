import { post } from "../city/landmarkParts.js";
import { FINE, GYM_LOOKS, GYM_ROOF, GYM_SOUTH as S } from "./gymHallConfig.js";
import { roofHeight } from "./gymRoof.js";
import { band, bar, lerp, lines, rail, range, ribbon, slab, stripes } from "./gymSkin.js";

// 規則見 docs/技術規範.md 第 9 節第 192 條「南面」。
const front = ([from, to], z) => [[from, z], [to, z]];
const under = (x) => roofHeight(x) - GYM_ROOF.thick;

function hallBay([x0, x1]) {
  const { z, low, sash, every, bar: width } = S.hall;
  const top = Math.min(under(x0), under(x1));
  const split = Math.max(low + 0.6, top - sash);
  const path = front([x0, x1], z);
  const rows = [split, ...(split - low > 2 ? [lerp(low, split, 0.5)] : [])];
  return [
    ribbon("frost", path, [low, split]),
    ribbon("dark", path, [split, top + 0.5]),
    ...stripes("mullion", path, [low, top], { every, width }),
    ...lines("mullion", path, [...rows, (split + top) / 2], width),
  ];
}

function hallPieces() {
  const { x: [west, east], z, low, pier: [wide, out] } = S.hall;
  const stops = [west, ...S.piers, east];
  return [
    ...stops.slice(1).flatMap((to, index) => hallBay([stops[index], to])),
    ...S.piers.map((x) => slab("pier", [x - wide / 2, x + wide / 2], [low, under(x) + 0.3], [z, z + out])),
  ];
}

function bayPieces() {
  const { x, z, base, glass, top, rows, every, bar: width, column: [cx, cz, radius] } = S.bay;
  const path = [[x[0], S.face], [x[0], z], [x[1], z], [x[1], S.face]];
  const sides = path.slice(1).map((to, index) => [path[index], to]);
  const deep = S.hall.z;
  return [
    slab("steel", x, base, [deep, z]),
    ...sides.flatMap((side) => [ribbon("dark", side, glass), ...stripes("steel", side, glass, { every, width }), ...lines("steel", side, [...rows, glass[1] - width], width)]),
    slab("cream", x, top, [deep, z]),
    post(GYM_LOOKS.pale, radius, base[0], [cx, 0, cz], 12),
  ];
}

function sidePieces() {
  const { x, z, bands, every, bar: width } = S.side;
  return bands.flatMap((y) => [ribbon("dark", front(x, z), y), ...stripes("steel", front(x, z), y, { every, width }), ...lines("steel", front(x, z), [y[0] + 0.05, lerp(...y, 0.6), y[1]], width)]);
}

function awningPieces() {
  const { x: [x0, x1], z: [z0, z1], y: [high, low], count, size } = S.awning;
  return range(count + 1).map((index) => lerp(x0, x1, index / count)).map((x) => bar("frame", [x, high, z0], [x, low, z1], size));
}

function groundPieces() {
  const { at, z, radius, top } = S.columns;
  const wall = S.walls[S.walls.length - 1];
  return [
    ...at.map((x) => post(GYM_LOOKS.pale, radius, top, [x, 0, z], FINE ? 12 : 8)),
    ...S.panels.map((span) => slab("tan", span, wall.y, [wall.z, wall.z + 0.5])),
    ...stripes("mullion", front(S.span, wall.z), wall.y, { every: 1.9, width: 0.07 }),
    ...lines("mullion", front(S.span, wall.z), [2.9], 0.08),
  ];
}

export function southPieces() {
  const { span, slabs, rails, walls, bars, braces } = S;
  const wide = [span[0] - 6, span[1]];
  return [
    ...hallPieces(),
    ...slabs.flatMap(({ look, y, z, deep }) => band(look, front(span, z), y, deep)),
    ...rails.flatMap(({ y, z }) => rail(front([span[0], S.bay.x[0]], z), y)),
    ...walls.map(({ y, z, look }) => ribbon(look, front(wide, z), y)),
    ...stripes("mullion", front(span, bars.z), bars.y, bars),
    ...braces.xs.map((x) => bar("pale", [x, 11.6, S.hall.z], [x + braces.run, 12.9, S.face - 0.6], braces.size)),
    ...bayPieces(),
    ...sidePieces(),
    ...awningPieces(),
    ...groundPieces(),
  ];
}
