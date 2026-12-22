import { metricGrid } from "../city/landmarkParts.js";
import { GYM_LOOKS, GYM_ROOF } from "./gymHallConfig.js";
import { bar, lerp, range } from "./gymSkin.js";

// 規則見 docs/技術規範.md 第 9 節第 192 條「屋頂」。
export function roofHeight(x) {
  const { x: middle, y, drop, half } = GYM_ROOF.crown;
  return y - drop * ((x - middle) / half) ** 2;
}

const smooth = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);

function along(path, share) {
  const place = share * (path.length - 1);
  const index = Math.min(path.length - 2, Math.floor(place));
  const pick = (step) => path[Math.min(path.length - 1, Math.max(0, index + step))];
  return [0, 1].map((axis) => smooth(...[-1, 0, 1, 2].map((step) => pick(step)[axis]), place - index));
}

function spot(u, v, sink = 0) {
  const [north, south] = [along(GYM_ROOF.north, u), along(GYM_ROOF.south, u)];
  const x = lerp(north[0], south[0], v) - GYM_ROOF.westBow * (1 - u) ** 4 * 4 * v * (1 - v);
  return [x, roofHeight(x) - sink, lerp(north[1], south[1], v)];
}

const INSET = Object.freeze({ u: GYM_ROOF.lattice.width / 82, v: GYM_ROOF.lattice.width / 56 });
const inner = (u, v, sink) => spot(lerp(INSET.u, 1, u), lerp(INSET.v, 1 - INSET.v, v), sink);

function sheet(name, sink, up) {
  const { cols, rows } = GYM_ROOF;
  const points = range(rows + 1).map((row) => range(cols + 1).map((col) => inner(col / cols, row / rows, sink)));
  return metricGrid(GYM_LOOKS[name], points, [0, up, 0]);
}

const EDGES = Object.freeze([
  Object.freeze({ at: (t) => [t, 1], length: 82 }),
  Object.freeze({ at: (t) => [1 - t, 0], length: 82 }),
  Object.freeze({ at: (t) => [0, t], length: 48 }),
]);

function edgePieces({ at, length }) {
  const { every, rib, beam, mid } = GYM_ROOF.lattice;
  const count = Math.round(length / every);
  const stops = range(count + 1).map((index) => index / count);
  const pull = ([u, v], share) => [lerp(u, lerp(INSET.u, 1, u), share), lerp(v, lerp(INSET.v, 1 - INSET.v, v), share)];
  const outer = stops.map((t) => spot(...at(t), 0.15));
  const half = stops.map((t) => spot(...pull(at(t), 0.5), 0.15));
  const inside = stops.map((t) => spot(...pull(at(t), 1), 0.2));
  const sparse = (points) => points.filter((_, index) => index % 2 === 0 || index === points.length - 1);
  const run = (points, size, look) => sparse(points).slice(1).map((to, index) => bar(look, sparse(points)[index], to, size));
  const fascia = metricGrid(GYM_LOOKS.rim, [inside.map(([x, y, z]) => [x, y - GYM_ROOF.thick + 0.2, z]), inside.map(([x, y, z]) => [x, y + 0.2, z])], [outer[1][0] - inside[1][0], 0, outer[1][2] - inside[1][2]]);
  return [...run(outer, beam, "rim"), ...run(half, mid, "rim"), ...stops.map((_, index) => bar("rim", inside[index], outer[index], rib)), fascia];
}

function skylights() {
  const { xs, z: [north, south], width, lift } = GYM_ROOF.lights;
  return xs.map((x) => metricGrid(GYM_LOOKS.steel, [[[x - width / 2, roofHeight(x - width / 2) + lift, north], [x + width / 2, roofHeight(x + width / 2) + lift, north]], [[x - width / 2, roofHeight(x - width / 2) + lift, south], [x + width / 2, roofHeight(x + width / 2) + lift, south]]], [0, 1, 0]));
}

export const roofPieces = () => [sheet("roof", 0, 1), sheet("soffit", GYM_ROOF.thick, -1), ...EDGES.flatMap(edgePieces), ...skylights()];
