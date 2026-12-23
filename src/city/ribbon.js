import * as THREE from "three";
import { segmentsOf } from "./planMath.js";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);
const NO_SIDE = Object.freeze([0, 0]);

export function createStrip(tile = 1, { across = false } = {}) {
  const positions = [];
  const uvs = [];
  const sides = [];
  const corner = (x, y, z, side = NO_SIDE) => {
    positions.push(x, y, z);
    uvs.push(x / tile, z / tile);
    sides.push(...side);
  };
  return {
    quad([ax, az], [bx, bz], width, lift, cap = 0) {
      const length = Math.hypot(bx - ax, bz - az);
      if (length === 0) return;
      const [ux, uz] = [(bx - ax) / length, (bz - az) / length];
      const [cx, cz, sx, sz] = [ux * cap, uz * cap, (uz * width) / 2, (-ux * width) / 2];
      const corners = [
        [ax - cx + sx, az - cz + sz],
        [ax - cx - sx, az - cz - sz],
        [bx + cx - sx, bz + cz - sz],
        [bx + cx + sx, bz + cz + sz],
      ];
      QUAD.forEach((index) => corner(corners[index][0], lift, corners[index][1], [index === 0 || index === 3 ? width / 2 : -width / 2, width / 2]));
    },
    band([ax, az], [bx, bz], [minus, plus], lift) {
      const length = Math.hypot(bx - ax, bz - az);
      if (length === 0) return;
      const [nx, nz] = [(bz - az) / length, -(bx - ax) / length];
      const corners = [
        [ax + nx * plus, az + nz * plus],
        [ax - nx * minus, az - nz * minus],
        [bx - nx * minus, bz - nz * minus],
        [bx + nx * plus, bz + nz * plus],
      ];
      QUAD.forEach((index) => corner(corners[index][0], lift, corners[index][1]));
    },
    wall([ax, az], [bx, bz], low, high) {
      const corners = [[ax, low, az], [bx, low, bz], [bx, high, bz], [ax, high, az]];
      QUAD.forEach((index) => {
        positions.push(...corners[index]);
        uvs.push((corners[index][0] + corners[index][2]) / tile, corners[index][1] / tile);
        sides.push(...NO_SIDE);
      });
    },
    // 見 docs/技術規範.md 第 9 節第 214 條「路緣石」（sides.y 為 −1 的是路緣石，sides.x 是沿路公尺數）。
    kerb([ax, az], [bx, bz], [ox, oz], { along, high, width }) {
      const length = Math.hypot(bx - ax, bz - az);
      const profile = [[0, 0, 0], [0, high, high], [width, high, high + width]];
      profile.slice(1, width > 0 ? 3 : 2).forEach(([reach, y, turn], index) => {
        const [lowReach, lowY, lowTurn] = profile[index];
        const corners = [[ax, lowReach, lowY, 0, lowTurn, az], [bx, lowReach, lowY, length, lowTurn, bz], [bx, reach, y, length, turn, bz], [ax, reach, y, 0, turn, az]];
        QUAD.map((at) => corners[at]).forEach(([x, out, lift, run, over, z]) => {
          positions.push(x + ox * out, lift, z + oz * out);
          uvs.push((along + run) / tile, over / tile);
          sides.push(along + run, -1);
        });
      });
    },
    ramp([ax, az], [bx, bz], [ox, oz], reach, high, low) {
      const corners = [[ax, high, az], [bx, high, bz], [bx + ox * reach, low, bz + oz * reach], [ax + ox * reach, low, az + oz * reach]];
      QUAD.forEach((index) => {
        positions.push(...corners[index]);
        uvs.push(corners[index][0] / tile, corners[index][2] / tile);
        sides.push(...NO_SIDE);
      });
    },
    triangles(vertices, lift) {
      vertices.forEach(({ x, z, side, lift: own = lift }) => corner(x, own, z, side));
    },
    mesh(material) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      if (across) geometry.setAttribute("aAcross", new THREE.Float32BufferAttribute(sides, 2));
      geometry.computeVertexNormals();
      const mesh = new THREE.Mesh(geometry, material);
      mesh.receiveShadow = true;
      return mesh;
    },
    isEmpty: () => positions.length === 0,
  };
}

export function ribbonMesh(lines, width, lift, material) {
  const strip = createStrip();
  lines.forEach((line) => segmentsOf(line).forEach(([a, b]) => strip.quad(a, b, width, lift, width / 2)));
  return strip.mesh(material);
}
