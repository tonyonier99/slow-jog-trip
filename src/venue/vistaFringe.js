import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { blockOf, eachFringeBlock } from "./vistaBlocks.js";

// 規則見 docs/技術規範.md 第 9 節第 86、91 條。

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

export function fringeGeometry(fringe, city) {
  const positions = [];
  const colors = [];
  const color = new THREE.Color();
  eachFringeBlock(fringe, (layer, salt, { centre, side, out, width, index }) => {
    if (layer.asBuildings) return;
    color.setHex(layer.color).multiplyScalar(city.tones[Math.floor(hash(salt + index, 3) * city.tones.length)]);
    blockOf({ ...layer, seed: salt }, city, index, width).forEach(({ size, span, inset = 0 }) => {
      const box = boxAt([centre[0] + out[0] * inset, centre[1] + out[1] * inset], side, out, size, [span[0] + fringe.base, span[1] - fringe.base]);
      positions.push(...box);
      for (let vertex = 0; vertex < box.length / 3; vertex += 1) colors.push(color.r, color.g, color.b);
    });
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}
