import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { POOL_COAST } from "./poolCoastConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 171 條「第三輪：游泳館臨海岸路面」（H13：綠白長棚、棚下深色、拉網）。
const mid = ([a, b]) => (a + b) / 2;

function stations([from, to], every) {
  const count = Math.max(1, Math.round((to - from) / every));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
}

export function poolCoastPieces(x, z0) {
  const { front, eave, rise, out, film, trim, wall, column, net, back, roof } = POOL_COAST;
  const [length, middle] = [x[1] - x[0], mid(x)];
  const top = eave + film.height;
  const columns = stations([x[0] + 0.3, x[1] - 0.3], column.every);
  const ribs = stations(x, QUALITY.id === "low" ? film.every * 2 : film.every);
  const line = (y, z, size, material) => box(material, [length + 0.2, size[1], size[0]], [middle, y, z]);
  const gable = (at, side) => metricGrid(roof, [[[at, eave, z0], [at, eave, z0 + front]], [[at, top, z0 - out], [at, top + rise, z0 + front]]], [side, 0, 0]);
  return [
    box(wall.material, [length, wall.height, wall.thick], [middle, 0, z0 + wall.set]),
    box(back.material, [length, eave, 0.2], [middle, 0, z0 + back.set]),
    line(eave, z0 - out, [0.12, film.height], film.material),
    ...ribs.map((at) => box(trim.material, [trim.rib, film.height, 0.08], [at, eave, z0 - out - 0.08])),
    line(eave + film.height * 0.5, z0 - out - 0.07, [0.06, trim.rib], trim.material),
    line(eave - trim.bar, z0 - out, [0.3, trim.bar], trim.material),
    line(top, z0 - out, [0.4, trim.bar], trim.material),
    beam(roof, [middle, top + trim.bar, z0 - out], [middle, top + rise, z0 + front], [length + 0.4, 0.14]),
    metricGrid(back.material, [[[x[0], eave - 0.05, z0 - out], [x[1], eave - 0.05, z0 - out]], [[x[0], eave - 0.05, z0 + front], [x[1], eave - 0.05, z0 + front]]], [0, -1, 0]),
    ...[[x[0], -1], [x[1], 1]].map(([at, side]) => gable(at, side)),
    ...columns.map((at) => box(column.material, [column.width, eave, column.width], [at, 0, z0 + 0.3])),
    ...net.levels.map((y) => line(y, z0 + 0.15, [net.thick, net.thick], net.material)),
  ];
}
