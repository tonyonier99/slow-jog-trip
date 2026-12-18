import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { blockOf } from "./vistaCity.js";

// 規則見 docs/技術規範.md 第 9 節第 86 條。
const between = ([low, high], share) => low + (high - low) * share;

function boxAt(origin, side, out, [width, depth], [base, height]) {
  const corner = (s, d, y) => [origin[0] + side[0] * s + out[0] * d, y, origin[1] + side[1] * s + out[1] * d];
  const [l, r] = [-width / 2, width / 2];
  const top = base + height;
  const faces = [
    [corner(r, 0, base), corner(l, 0, base), corner(l, 0, top), corner(r, 0, top)],
    [corner(l, 0, base), corner(l, depth, base), corner(l, depth, top), corner(l, 0, top)],
    [corner(r, depth, base), corner(r, 0, base), corner(r, 0, top), corner(r, depth, top)],
    [corner(r, 0, top), corner(l, 0, top), corner(l, depth, top), corner(r, depth, top)],
  ];
  return faces.flatMap(([a, b, c, d]) => [a, c, b, a, d, c]).flat();
}

const clearOfCuts = (row, start, end, cut) => row.cuts.every((at) => end < at - cut || start > at + cut);

function rowBlocks(row, layer, city, salt) {
  const length = Math.hypot(row.to[0] - row.from[0], row.to[1] - row.from[1]);
  const side = [(row.to[0] - row.from[0]) / length, (row.to[1] - row.from[1]) / length];
  const out = [side[1], -side[0]];
  const along = Math.abs(side[0]) > Math.abs(side[1]) ? 0 : 1;
  const blocks = [];
  for (let index = 0, run = 0; run < length; index += 1) {
    const width = between(layer.width, hash(salt + index, 1));
    const centre = [row.from[0] + side[0] * (run + width / 2) + out[0] * layer.offset, row.from[1] + side[1] * (run + width / 2) + out[1] * layer.offset];
    const [start, end] = [row.from[along] + side[along] * run, row.from[along] + side[along] * (run + width)].sort((p, q) => p - q);
    if (run + width <= length && clearOfCuts(row, start, end, layer.cut)) blocks.push({ centre, side, out, width, index });
    run += width + between(layer.gap, hash(salt + index, 4));
  }
  return blocks;
}

export function fringeGeometry(fringe, city) {
  const positions = [];
  const colors = [];
  const color = new THREE.Color();
  fringe.rows.forEach((row, rowIndex) => fringe.layers.forEach((layer, layerIndex) => {
    const salt = layer.seed + rowIndex * fringe.saltStep + layerIndex;
    rowBlocks(row, layer, city, salt).forEach(({ centre, side, out, width, index }) => {
      color.setHex(layer.color).multiplyScalar(city.tones[Math.floor(hash(salt + index, 3) * city.tones.length)]);
      blockOf({ ...layer, seed: salt }, city, index, width).forEach(({ size, span, inset = 0 }) => {
        const box = boxAt([centre[0] + out[0] * inset, centre[1] + out[1] * inset], side, out, size, [span[0] + fringe.base, span[1] - fringe.base]);
        positions.push(...box);
        for (let vertex = 0; vertex < box.length / 3; vertex += 1) colors.push(color.r, color.g, color.b);
      });
    });
  }));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}
