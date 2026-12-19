// 規則見 docs/技術規範.md 第 9 節第 92、96 條：草地與空地的真高低起伏（CITY.ground.swells）。離路、離房子、離範圍邊緣都漸回原地面；沒設定的地點原樣。不引入 three。
import { distanceToSegment, insideRing, openRing } from "./planMath.js";

const lattice = (i, j, seed) => {
  const value = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
};

const smooth = (t) => t * t * (3 - 2 * t);

function valueNoise(x, z, seed) {
  const [i, j] = [Math.floor(x), Math.floor(z)];
  const [u, v] = [smooth(x - i), smooth(z - j)];
  const top = lattice(i, j, seed) * (1 - u) + lattice(i + 1, j, seed) * u;
  const bottom = lattice(i, j + 1, seed) * (1 - u) + lattice(i + 1, j + 1, seed) * u;
  return top * (1 - v) + bottom * v;
}

function swellNoise(x, z, { scale, seed }) {
  const coarse = valueNoise(x / scale, z / scale, seed);
  const fine = valueNoise((x / scale) * 2.3, (z / scale) * 2.3, seed + 1);
  return (coarse * 0.7 + fine * 0.3 - 0.5) * 2;
}

const ramp = (distance, from, width) => smooth(Math.min(1, Math.max(0, (distance - from) / width)));

function lineDistance(x, z, line) {
  return line.slice(1).reduce((best, to, index) => Math.min(best, distanceToSegment(x, z, line[index], to)), Infinity);
}

function boxOf(ring, reach) {
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  return [Math.min(...xs) - reach, Math.min(...zs) - reach, Math.max(...xs) + reach, Math.max(...zs) + reach];
}

const touches = (box, points) => points.some(([x, z]) => x >= box[0] && x <= box[2] && z >= box[1] && z <= box[3]);

function keepAway(swell, roads, buildings) {
  const box = boxOf(swell.ring, swell.clear + swell.edge + 20);
  const nearRoads = roads.filter(({ line }) => touches(box, line));
  const nearRings = buildings.map(openRing).filter((ring) => touches(box, ring));
  return (x, z) => {
    const road = nearRoads.reduce((best, { line, half }) => Math.min(best, lineDistance(x, z, line) - half), Infinity);
    const house = nearRings.reduce((best, ring) => (insideRing(x, z, ring) ? -1 : Math.min(best, lineDistance(x, z, [...ring, ring[0]]))), Infinity);
    return Math.min(road, house);
  };
}

// swell.incline：離 base 線越遠越高（rise 公尺、run 公尺內爬完），做成往後爬升的坡；沒設定＝只有起伏（見 docs/技術規範.md 第 9 節第 96 條）。
const inclineAt = (incline, x, z) => (incline ? incline.rise * ramp(lineDistance(x, z, incline.base), 0, incline.run) : 0);

function swellAt(swell, away, ring) {
  return (x, z) => {
    if (!insideRing(x, z, ring)) return 0;
    const edge = ramp(lineDistance(x, z, [...ring, ring[0]]), 0, swell.edge);
    const clear = ramp(away(x, z), swell.clear, swell.edge);
    return (swell.height * swellNoise(x, z, swell) + inclineAt(swell.incline, x, z)) * edge * clear;
  };
}

export function withSwells(heights, frame, swells, roads, buildings) {
  if (!swells?.length) return heights;
  const out = Float32Array.from(heights);
  swells.forEach((swell) => {
    const ring = openRing(swell.ring);
    const lift = swellAt(swell, keepAway(swell, roads, buildings), ring);
    const [x0, z0, x1, z1] = boxOf(ring, 0);
    const [c0, r0] = [Math.max(0, Math.floor((x0 - frame.west) / frame.cell)), Math.max(0, Math.floor((z0 - frame.north) / frame.cell))];
    const [c1, r1] = [Math.min(frame.columns - 1, Math.ceil((x1 - frame.west) / frame.cell)), Math.min(frame.rows - 1, Math.ceil((z1 - frame.north) / frame.cell))];
    for (let row = r0; row <= r1; row += 1) {
      for (let column = c0; column <= c1; column += 1) out[row * frame.columns + column] += lift(frame.west + column * frame.cell, frame.north + row * frame.cell);
    }
  });
  return out;
}
