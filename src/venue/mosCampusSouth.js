import { beam, post } from "../city/landmarkParts.js";
import { MOS_CAMPUS as C } from "./mosCampusConfig.js";
import { L, rod } from "./mosGateKit.js";
import { quadMesh, slab, slopeWall } from "./mosParts.js";

// 規則見 docs/技術規範.md 第 9 節第 196 條「南端」：玻璃斜棚下的樓板與鋼柱、白色室外樓梯、地下停車場坡道口、路邊弧形鋼架。
const S = C.south;
const rangeOf = (count) => Array.from({ length: count }, (_, index) => index);

// 地面挖不下去：坡道用深色路面、兩側斜矮牆與低矮的黑洞口表示。
function ramp() {
  const { x, mouth, hood, door, curb, skin, bar } = S.ramp;
  const face = hood.x[1] + 0.01;
  const sides = [mouth[0] - curb.width, mouth[1]];
  const wall = (z) => ({ inner: z, outer: z + curb.width });
  const faces = sides.map(wall).flatMap(({ inner, outer }) => {
    const [h0, h1] = curb.h;
    const side = (z, sign) => ({ points: [[x[0], 0, z], [x[1], 0, z], [x[1], h1, z], [x[0], h0, z]], toward: [0, 0, sign] });
    return [side(inner, -1), side(outer, 1), { points: [[x[0], h0, inner], [x[1], h1, inner], [x[1], h1, outer], [x[0], h0, outer]], toward: [0, 1, 0] }, { points: [[x[1], 0, inner], [x[1], 0, outer], [x[1], h1, outer], [x[1], h1, inner]], toward: [1, 0, 0] }];
  });
  return [
    slab(L.old, hood.x, [0, hood.y], hood.z),
    quadMesh(L.old, faces),
    quadMesh(L.dark, [
      { points: [[face, 0, mouth[0]], [face, 0, mouth[1]], [face, door, mouth[1]], [face, door, mouth[0]]], toward: [1, 0, 0] },
      { points: [[face, skin, mouth[0]], [face, skin, mouth[1]], [face + 1.4, skin, mouth[1]], [face + 1.4, skin, mouth[0]]], toward: [0, 1, 0] },
    ]),
    quadMesh(L.inlay, [{ points: [[face + 1.4, skin, mouth[0]], [face + 1.4, skin, mouth[1]], [x[1], skin, mouth[1]], [x[1], skin, mouth[0]]], toward: [0, 1, 0] }]),
    slab("mosAmber", [face + 0.02, face + 0.1], bar.y, bar.z),
  ];
}

function flight() {
  const { x: [x0, x1], from, to, base, top, steps, wall } = S.flight;
  const run = (to - from) / steps;
  const rise = (top - base) / steps;
  const treads = rangeOf(steps).flatMap((index) => {
    const [front, back] = [from + run * index, from + run * (index + 1)];
    const [low, high] = [base + rise * index, base + rise * (index + 1)];
    return [
      { points: [[x0, low, front], [x1, low, front], [x1, high, front], [x0, high, front]], toward: [0, 0, 1] },
      { points: [[x0, high, front], [x1, high, front], [x1, high, back], [x0, high, back]], toward: [0, 1, 0] },
    ];
  });
  const under = { points: [[x0, base - 0.1, from + run], [x1, base - 0.1, from + run], [x1, top - 0.35, to], [x0, top - 0.35, to]], toward: [0, -1, 0] };
  const parapet = (x) => [-1, 1].map((sign) => ({ points: [[x + sign * 0.06, base, from], [x + sign * 0.06, top - 0.35, to], [x + sign * 0.06, top + wall, to], [x + sign * 0.06, base + wall, from]], toward: [sign, 0, 0] }));
  return [quadMesh(L.step, treads), quadMesh("mosCream", [under, ...parapet(x0), ...parapet(x1)])];
}

function frame() {
  const { roof, floor, columns, column, planter, braces } = S;
  const top = C.canopy.low;
  return [
    slab(C.looks.concrete, roof.x, roof.y, roof.z),
    slab(L.soffit, [roof.x[0], roof.x[1] - 0.2], [roof.y[0] - 0.06, roof.y[0]], roof.z),
    slab(C.looks.concrete, floor.x, floor.y, floor.z),
    slab(L.old, planter.x, planter.y, planter.z),
    ...columns.map(([x, z]) => post(L.white, column.radius, top - planter.y[1], [x, planter.y[1], z], column.sides)),
    ...braces.map(({ from, to }) => rod(L.white, from, to, 0.06, 6)),
  ];
}

function roadsideArch() {
  const { foot: [x, z], height, reach, parts, width, thick } = S.arch;
  const point = (share) => {
    const turn = Math.max(0, (share - 0.55) / 0.45) * (Math.PI / 2);
    const straight = height - reach;
    return share < 0.55 ? [x, (straight * share) / 0.55, z] : [x, straight + Math.sin(turn) * reach, z + (1 - Math.cos(turn)) * reach];
  };
  return rangeOf(parts).map((index) => beam(L.white, point(index / parts), point((index + 1.05) / parts), [width, thick]));
}

export function southEndPieces() {
  return [...ramp(), ...flight(), ...frame(), ...roadsideArch(), slopeWall(L.old, [55.9, 56.15], [-9.7, -5.6], [0.7, 1.15])];
}
