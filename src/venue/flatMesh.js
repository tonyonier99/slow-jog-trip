import * as THREE from "three";
import { NO_WIDTH, acrossOf } from "./lineSides.js";

const cross = ([ax, az], [bx, bz], [cx, cz]) => (bx - ax) * (cz - az) - (bz - az) * (cx - ax);

export function createFlat(tile = 1) {
  const positions = [];
  const uvs = [];
  const acrosses = [];
  const corner = ({ at: [x, z], across, spot = [x, z] }, lift) => {
    positions.push(x, lift, z);
    uvs.push(spot[0] / tile, spot[1] / tile);
    acrosses.push(across[0], across[1], across[2]);
  };
  const plain = (at) => ({ at, across: NO_WIDTH });
  const triangle = (a, b, c, lift) => (cross(a.at, b.at, c.at) < 0 ? [a, b, c] : [a, c, b]).forEach((point) => corner(point, lift));
  const flat = {
    // spots：四個角的鋪面座標（公尺），見 docs/技術規範.md 第 9 節第 220 條「順著路的鋪面」；沒給用世界座標。
    quad(corners, lift, spots = corners) {
      const across = acrossOf(corners);
      const [a, b, c, d] = corners.map((at, index) => ({ at, across: across[index], spot: spots[index] }));
      triangle(a, b, c, lift);
      triangle(a, c, d, lift);
      return flat;
    },
    band(inner, outer, lift) {
      inner.forEach((point, index) => {
        const next = (index + 1) % inner.length;
        flat.quad([point, outer[index], outer[next], inner[next]], lift);
      });
      return flat;
    },
    path(points, width, lift) {
      points.slice(1).forEach((to, index) => {
        const from = points[index];
        const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
        if (length === 0) return;
        const side = [((to[1] - from[1]) / length) * (width / 2), (-(to[0] - from[0]) / length) * (width / 2)];
        flat.quad([[from[0] + side[0], from[1] + side[1]], [to[0] + side[0], to[1] + side[1]], [to[0] - side[0], to[1] - side[1]], [from[0] - side[0], from[1] - side[1]]], lift);
      });
      return flat;
    },
    fan(centre, rim, lift) {
      rim.forEach((point, index) => triangle(plain(centre), plain(point), plain(rim[(index + 1) % rim.length]), lift));
      return flat;
    },
    geometry() {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geometry.setAttribute("across", new THREE.Float32BufferAttribute(acrosses, 3));
      geometry.computeVertexNormals();
      return geometry;
    },
    mesh(material) {
      const mesh = new THREE.Mesh(flat.geometry(), material);
      mesh.receiveShadow = true;
      return mesh;
    },
  };
  return flat;
}
