import * as THREE from "three";
import { beam, box, disc, piece, posed, post } from "../city/landmarkParts.js";
import { FINE } from "./cornerKit.js";
import { BIKE, BLOCKS, CONE, CONES, COVERS, RAIL, SIGN_STAND, STREET_LAMP, WALK_LEVEL } from "./cornerStreetConfig.js";

// 見 docs/技術規範.md 第 9 節第 225 條「街角小物」。

function hoop(look, radius, thick, [x, y, z], sides) {
  return piece(look, new THREE.TorusGeometry(radius, thick, 5, sides).translate(x, y, z));
}

function spokes([x, y], radius) {
  return Array.from({ length: 7 }, (_, index) => (index / 7) * Math.PI).map((turn) => {
    const [dx, dy] = [Math.cos(turn) * radius, Math.sin(turn) * radius];
    return beam("cornerSteel", [x - dx, y - dy, 0], [x + dx + 0.0001, y + dy, 0.0001], [0.006, 0.006]);
  });
}

function basketPieces([x, y, w, h, d]) {
  const bars = Array.from({ length: 6 }, (_, index) => -d / 2 + (d * index) / 5);
  const levels = [0, 0.33, 0.66, 1];
  return [
    ...levels.flatMap((share) => [-1, 1].map((side) => box("cornerBlack", [w, 0.012, 0.012], [x, y + h * share, (side * d) / 2]))),
    ...levels.flatMap((share) => [-1, 1].map((side) => box("cornerBlack", [0.012, 0.012, d], [x + (side * w) / 2, y + h * share, 0]))),
    ...bars.flatMap((z) => [-1, 1].map((side) => box("cornerBlack", [0.01, h, 0.01], [x + (side * w) / 2, y, z]))),
  ];
}

function bikePieces() {
  const { at: [x, z], yaw, lean, wheel, tyre, base, sides, frame, tube, seat, bar, basket } = BIKE;
  const hubs = [-base / 2, base / 2].map((s) => [s, wheel]);
  const parts = [
    ...hubs.flatMap(([s, y]) => [hoop("cornerBlack", wheel - tyre, tyre, [s, y, 0], sides), hoop("cornerSteel", wheel - tyre * 2.4, tyre * 0.45, [s, y, 0], sides), ...spokes([s, y], wheel - tyre * 2)]),
    ...frame.map(([[a, low], [b, high]]) => beam("cornerYellow", [a, low, 0], [b, high, 0.0001], [tube, tube])),
    box("cornerBlack", [0.26, 0.07, 0.16], [seat[0], seat[1], 0]),
    box("cornerSteel", [0.03, 0.03, bar[2]], [bar[0], bar[1], 0]),
    ...[-1, 1].map((side) => box("cornerBlack", [0.12, 0.035, 0.035], [bar[0] - 0.05, bar[1], (side * bar[2]) / 2])),
    disc("cornerBlack", 0.1, 0.02, [-0.08, 0.32, 0.03], 14),
    ...basketPieces(basket),
  ];
  return parts.map((item) => posed(posed(item, { tip: lean }), { yaw, at: [x, WALK_LEVEL, z] }));
}

function conePieces([x, z]) {
  const { foot, high, radius } = CONE;
  const band = (from, to) => post("cornerWhite", radius * (1 - from) + 0.012, high * (to - from), [x, WALK_LEVEL + 0.04 + high * from, z], 14, radius * (1 - to) + 0.012);
  return [box("cornerCone", [foot, 0.04, foot], [x, WALK_LEVEL, z]), post("cornerCone", radius, high, [x, WALK_LEVEL + 0.04, z], 14, 0.025), band(0.42, 0.62)];
}

function blockPieces() {
  const { from: [x, z], size: [w, h, d], rows, hole } = BLOCKS;
  return rows.flatMap((row, level) => row.flatMap((look, index) => {
    if (!look) return [];
    const [cx, y] = [x + index * (w + 0.02), WALK_LEVEL + level * (h + 0.005)];
    const holes = [-0.28, 0, 0.28].map((share) => box("cornerNight", [hole[0], hole[1], d + 0.006], [cx + share * w, y + (h - hole[1]) / 2, z]));
    return [box(look, [w, h, d], [cx, y, z]), ...holes];
  }));
}

function railPieces() {
  const { from, to, high, tube } = RAIL;
  const ends = [from, to];
  return [
    ...ends.map(([x, z]) => post("cornerAlu", tube / 2, high, [x, 0, z], 8)),
    ...[high, high * 0.5].map((y) => beam("cornerAlu", [from[0], y, from[1]], [to[0], y, to[1]], [tube, tube])),
  ];
}

function lampPieces() {
  const { at: [x, z], radius, high, sides, arm, thick, head, signal } = STREET_LAMP;
  const points = arm.map(([dx, y, dz]) => [x + dx, y, z + dz]);
  const [sw, sh, sd] = signal.size;
  return [
    post("cornerSteel", radius, high, [x, 0, z], sides, radius * 0.75),
    post("cornerSteel", radius * 1.8, 0.35, [x, 0, z], sides, radius * 1.1),
    ...points.slice(1).map((to, index) => beam("cornerSteel", points[index], to, [thick, thick])),
    box("cornerAlu", [head.to - head.from, head.size[0], head.size[1]], [x + (head.from + head.to) / 2, head.y, z + 0.14]),
    box("cornerWhite", [head.to - head.from - 0.1, 0.02, head.size[1] - 0.06], [x + (head.from + head.to) / 2, head.y - 0.02, z + 0.14]),
    box("cornerBlack", [sw, sh, sd], [x - 0.22, signal.y, z + 0.05]),
    ...[0.72, 0.28].map((share, index) => posed(disc(index ? "cornerDark" : "cornerRed", 0.1, 0.03, [0, 0, 0], 14), { at: [x - 0.22, signal.y + sh * share, z + 0.05 + sd / 2] })),
  ];
}

function standPieces() {
  const { at: [x, z], high, radius, plate } = SIGN_STAND;
  return [
    post("cornerIron", radius, high, [x, 0, z], 8),
    disc("cornerRed", plate.radius, 0.03, [x, plate.y, z + 0.05], 22),
    disc("cornerWhite", plate.radius * 0.74, 0.034, [x, plate.y, z + 0.052], 22),
    beam("cornerRed", [x - 0.16, plate.y + 0.16, z + 0.075], [x + 0.16, plate.y - 0.16, z + 0.075], [0.05, 0.01]),
  ];
}

function coverPieces() {
  const lift = WALK_LEVEL + 0.004;
  return [
    ...COVERS.round.map(([x, z, radius]) => post("cornerDark", radius, 0.012, [x, lift, z], 24)),
    ...COVERS.grates.map(([x, z, w, d, yaw]) => posed(box("cornerDark", [w, 0.012, d], [0, 0, 0]), { yaw, at: [x, lift, z] })),
  ];
}

export function cornerStreetPieces() {
  const base = [...lampPieces(), ...railPieces()];
  return FINE ? [...base, ...bikePieces(), ...CONES.flatMap(conePieces), ...blockPieces(), ...standPieces(), ...coverPieces()] : base;
}
