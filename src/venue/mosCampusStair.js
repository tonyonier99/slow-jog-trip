import { MOS_CAMPUS as C } from "./mosCampusConfig.js";
import { L, rod } from "./mosGateKit.js";
import { pickets } from "./mosCampusRail.js";
import { quadMesh } from "./mosParts.js";

// 規則見 docs/技術規範.md 第 9 節第 196 條「斜梯」：往北升到二樓的實心側牆斜梯，梯下半圓拱開口，兩側白色欄杆。
const S = C.stair;
const rangeOf = (count) => Array.from({ length: count }, (_, index) => index);
const RUN = (S.x[1] - S.x[0]) / S.steps;
const RISE = (S.top - S.base) / S.steps;

export const stairY = (x) => (x <= S.x[1] ? S.top : S.base + ((x - S.x[0]) / (S.x[1] - S.x[0])) * (S.top - S.base));

function treads() {
  const quads = rangeOf(S.steps).flatMap((index) => {
    const [front, back] = [S.x[0] + RUN * index, S.x[0] + RUN * (index + 1)];
    const [low, high] = [S.base + RISE * index, S.base + RISE * (index + 1)];
    const [z0, z1] = S.z;
    return [
      { points: [[front, low, z0], [front, low, z1], [front, high, z1], [front, high, z0]], toward: [1, 0, 0] },
      { points: [[front, high, z0], [front, high, z1], [back, high, z1], [back, high, z0]], toward: [0, 1, 0] },
    ];
  });
  return quadMesh(L.step, quads);
}

function archY(x) {
  const { centre, radius, rise } = S.arch;
  const share = (x - centre) / radius;
  return Math.abs(share) >= 1 ? 0 : rise * Math.sqrt(1 - share * share);
}

function wallCuts() {
  const { centre, radius, parts } = S.arch;
  const arch = rangeOf(parts + 1).map((index) => centre + radius * Math.cos((Math.PI * index) / parts));
  return [S.x[0], ...arch, S.x[1], S.end].sort((a, b) => b - a);
}

function sideWall(z, sign, holed) {
  const cuts = wallCuts();
  const low = (x) => (holed ? archY(x) : 0);
  return cuts.slice(1).map((b, index) => {
    const a = cuts[index];
    return { points: [[a, low(a), z], [b, low(b), z], [b, stairY(b), z], [a, stairY(a), z]], toward: [0, 0, sign] };
  });
}

function vault() {
  const [z0, z1] = S.z;
  const { centre, radius } = S.arch;
  const cuts = wallCuts().filter((x) => Math.abs(x - centre) <= radius + 1e-6);
  return cuts.slice(1).map((b, index) => {
    const a = cuts[index];
    return { points: [[a, archY(a), z0], [b, archY(b), z0], [b, archY(b), z1], [a, archY(a), z1]], toward: [centre - (a + b) / 2, -1, 0] };
  });
}

function handrail(z) {
  const [x0, x1] = S.x;
  const count = Math.round(Math.abs(x1 - x0) / S.every);
  const spots = rangeOf(count + 1).map((index) => x0 + ((x1 - x0) * index) / count);
  const line = (lift, radius) => rod("mosCream", [x0, stairY(x0) + lift, z], [x1, S.top + lift, z], radius, 5);
  return [line(S.rail, S.bar * 0.7), line(S.rail * 0.55, S.bar * 0.4), pickets(spots.map((x) => [x, stairY(x)]), z, S.rail, S.bar)];
}

export function stairPieces() {
  const [z0, z1] = S.z;
  const band = [[S.x[0], S.x[1]], [S.x[1], S.end]].map(([a, b]) => ({ points: [[a, stairY(a) - S.stringer, z0 - 0.02], [b, stairY(b) - S.stringer, z0 - 0.02], [b, stairY(b) + 0.03, z0 - 0.02], [a, stairY(a) + 0.03, z0 - 0.02]], toward: [0, 0, -1] }));
  return [
    treads(),
    quadMesh(C.looks.concrete, [...sideWall(z0, -1, true), ...sideWall(z1, 1, false)]),
    quadMesh("mosCream", band),
    quadMesh(L.hole, [...vault(), ...sideWall(z1 - S.wall, -1, false).slice(1)]),
    ...[z0 + 0.1, z1 - 0.1].flatMap(handrail),
  ];
}
