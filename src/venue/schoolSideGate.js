import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { beam, box, metricGrid, plate, posed, post } from "../city/landmarkParts.js";
import { FLAG } from "./venueKitConfig.js";
import { SIDE_GATE_LOOK as LOOK, SIDE_GATES } from "./schoolSideGateConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 143 條（campus_10 側門：白色弧形門牆、門柱深色牌、一排紅旗）。
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a, b) => {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
};

function pierPieces({ at, yaw, size, plaque }) {
  const local = [box(LOOK.wall, size, [0, 0, 0]), box(LOOK.plaque, [plaque.size[0], plaque.size[1], plaque.proud], [0, plaque.lift, size[2] / 2 + plaque.proud / 2])];
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

function wingPieces({ from, to, thick, low, high, steps }, column) {
  const [dx, dz] = unit(from, to);
  const side = [-dz * (thick / 2), dx * (thick / 2)];
  const shares = Array.from({ length: steps + 1 }, (_, index) => index / steps);
  const heightAt = (t) => low + (high - low) * t * t;
  const row = (sign, top) => shares.map((t) => {
    const [x, z] = lerp(from, to, t);
    return [x + side[0] * sign, top ? heightAt(t) : 0, z + side[1] * sign];
  });
  const topRow = (sign) => row(sign, true);
  return [
    metricGrid(LOOK.wall, [row(1, false), topRow(1)], [side[0], 0, side[1]]),
    metricGrid(LOOK.wall, [row(-1, false), topRow(-1)], [-side[0], 0, -side[1]]),
    metricGrid(LOOK.wall, [topRow(1), topRow(-1)], [0, 1, 0]),
    box(LOOK.wall, [thick, low, thick], [from[0], 0, from[1]]),
    box(LOOK.column, [column.size, column.height, column.size], [to[0], 0, to[1]]),
  ];
}

function flagSpots({ from, to }, { count }) {
  return Array.from({ length: count }, (_, index) => lerp(from, to, (index + 0.5) / count));
}

function planterPieces(planter, flags) {
  const { from, to, width, height, wall } = planter;
  const [dx, dz] = unit(from, to);
  const shift = [-dz * (width / 2), dx * (width / 2)];
  const edge = (sign) => beam(LOOK.planter, [from[0] + shift[0] * sign, height / 2, from[1] + shift[1] * sign], [to[0] + shift[0] * sign, height / 2, to[1] + shift[1] * sign], [wall, height]);
  const poles = flagSpots(planter, flags).map(([x, z]) => post(LOOK.pole, flags.base, flags.tall, [x, height, z], flags.sides, flags.top));
  return [edge(1), edge(-1), beam(LOOK.soil, [from[0], height * 0.4, from[1]], [to[0], height * 0.4, to[1]], [width - wall, height * 0.8]), ...poles];
}

export function sideGatePieces(venueId) {
  return (SIDE_GATES[venueId] ?? []).flatMap((gate) => [...pierPieces(gate.pier), ...wingPieces(gate.wing, gate.column), ...planterPieces(gate.planter, gate.flags)]);
}

function clothGeometry(gate) {
  const { planter, flags } = gate;
  const [dx, dz] = unit(planter.from, planter.to);
  const yaw = Math.atan2(-dz, dx);
  return flagSpots(planter, flags).map(([x, z]) => {
    const y = planter.height + flags.tall - flags.drop - flags.cloth[1] / 2;
    return plate("flag", flags.cloth, [flags.cloth[0] / 2 + flags.gap, 0, 0]).geometry.rotateY(yaw).translate(x, y, z);
  });
}

export function sideGateFlags(venueId) {
  const gates = SIDE_GATES[venueId] ?? [];
  if (gates.length === 0) return [];
  const map = new THREE.TextureLoader().load(FLAG.url);
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.85, side: THREE.DoubleSide });
  return [new THREE.Mesh(mergeGeometries(gates.flatMap(clothGeometry)), material)];
}
