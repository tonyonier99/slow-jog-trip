import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";

const LOW = QUALITY.id === "low";
const f = Object.freeze;
const line = (...points) => f(points.map((point) => f(point)));
const HEAD = f({
  arm: f({ from: f([0.04, 7.48]), to: f([1.62, 8.2]), thick: 0.065, material: "lampWhite" }),
  sail: f({ top: line([0.06, 8.14], [0.5, 8.08], [1, 8.12], [1.6, 8.22]), foot: line([0.3, 7.92], [0.5, 7.72], [1, 7.93], [1.6, 8.19]), material: "lampBow" }),
  leaf: f({ spine: line([1.56, 8.17, 0.04], [1.78, 8.36, 0.17], [2.02, 8.49, 0.24], [2.28, 8.52, 0.22], [2.52, 8.46, 0.13], [2.72, 8.36, 0.02]), dip: 0.07, material: "lampBow", lens: f({ at: 2.12, size: f([0.48, 0.05, 0.19]), drop: 0.1, material: "lampHead" }) }),
  moon: f({ y: f([6.18, 7.42]), out: 0.6, fat: 0.27, peak: 0.3, steps: 10, rim: 0.05, material: "lampBow", rimMaterial: "lampWhite", tail: line([-0.02, 6.2], [0.24, 6.24], [0.42, 6.34]) }),
});
const pairs = (items) => items.slice(1).map((next, index) => [items[index], next]);
const BOTH = [[0, 0, 1], [0, 0, -1]];
const flat = ([x, y]) => [x, y, 0];
const plate = (material, upper, lower) => BOTH.map((facing) => metricGrid(material, [lower.map(flat), upper.map(flat)], facing));

function leafPieces() {
  const { spine, dip, material, lens } = HEAD.leaf;
  const row = (side) => spine.map(([x, y, half]) => [x, y - (side === 0 ? 0 : dip * (half / 0.24)), half * side]);
  const rows = [-1, 0, 1].map(row);
  const [x, y] = [lens.at, spine[2][1]];
  return [metricGrid(material, rows, [0, 1, 0]), metricGrid(material, rows, [0, -1, 0]), ...(LOW ? [] : [box(lens.material, lens.size, [x, y - lens.drop, 0])])];
}

function moonPieces() {
  const { y, out, fat, peak, steps, rim, material, rimMaterial, tail } = HEAD.moon;
  const count = LOW ? steps / 2 : steps;
  const shares = Array.from({ length: count + 1 }, (_, index) => index / count);
  const inner = shares.map((share) => [-0.05 - out * Math.sin(share * Math.PI) ** 0.8, y[0] + (y[1] - y[0]) * share]);
  const swell = (share) => fat * Math.sin(Math.PI * share ** (Math.log(0.5) / Math.log(peak)));
  const outer = inner.map(([x, level], index) => [x - swell(shares[index]), level - swell(shares[index]) * (1 - shares[index]) * 0.6]);
  const rims = LOW ? [] : [...pairs(inner), ...pairs(tail)].map(([a, b]) => beam(rimMaterial, flat(a), flat(b), [rim, rim]));
  return [...plate(material, outer, inner), ...rims];
}

export function coastLampHeadPieces() {
  const { arm, sail } = HEAD;
  return [beam(arm.material, flat(arm.from), flat(arm.to), [arm.thick, arm.thick]), ...plate(sail.material, sail.top, sail.foot), ...leafPieces(), ...moonPieces()];
}
