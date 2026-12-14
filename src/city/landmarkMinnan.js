import { MINNAN_SHAPES as SHAPES } from "./landmarkMinnanConfig.js";
import { beam, box, lathe, metricGrid, post } from "./landmarkParts.js";
import { steps } from "./landmarkRoof.js";

const R = SHAPES.roof;
const BOTH = Object.freeze([-1, 1]);
const lowered = (line, drop) => line.map(([x, y, z]) => [x, y - drop, z]);
const raised = ([x, y, z], lift) => [x, y + lift, z];
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
const pairs = (line) => line.slice(1).map((to, index) => [line[index], to]);

function surface({ half: [a, b], base, rise, at }) {
  const height = (s, run) => {
    const t = run / b;
    const bend = Math.abs(s) ** R.power;
    return base + rise * ((1 - R.curve) * t + R.curve * t * t) + bend * (R.eaveLift * (1 - t) ** 2 + R.ridgeLift * t * t);
  };
  return { a, b, at, height, point: (s, run, sign) => [s * a, height(s, run), at + sign * (b - run)] };
}

export const minnanRoofHeight = (spec, s, run) => surface(spec).height(s, run);
export const gableWallAt = (halfWidth) => halfWidth - R.verge.inset * 2;

function slopes(roof) {
  const [rows, cols] = R.steps;
  const runs = steps(rows, 0, roof.b);
  const spots = steps(cols, -1, 1);
  return BOTH.map((sign) => metricGrid("clayTile", runs.map((run) => spots.map((s) => roof.point(s, run, sign))), [0, 1, sign]));
}

function eaves(roof, [ia, ib], soffit) {
  const spots = steps(R.steps[1], -1, 1);
  const { glaze, fascia } = R.edge;
  return BOTH.flatMap((sign) => {
    const line = spots.map((s) => roof.point(s, 0, sign));
    const under = lowered(line, glaze + fascia);
    return [
      metricGrid("glaze", [line, lowered(line, glaze)], [0, 0, sign]),
      metricGrid("lacquer", [lowered(line, glaze), under], [0, 0, sign]),
      metricGrid("lacquer", [under, line.map(([x]) => [clamp(x, ia), soffit, roof.at + sign * ib])], [0, -1, 0]),
    ];
  });
}

const ridgeTop = (roof, s) => roof.height(s, roof.b) + R.ridge.size[1] + R.ridge.cap[1];

function ridge(roof) {
  const line = steps(R.steps[1], -R.ridge.reach, R.ridge.reach).map((s) => [s * roof.a, roof.height(s, roof.b), roof.at]);
  const [thick, tall] = R.ridge.size;
  const [capWide, capTall] = R.ridge.cap;
  return pairs(line).flatMap(([from, to]) => [
    beam("ridge", raised(from, tall / 2), raised(to, tall / 2), [thick, tall]),
    beam("glaze", raised(from, tall + capTall / 2), raised(to, tall + capTall / 2), [capWide, capTall]),
  ]);
}

function tails(roof) {
  const { length, rise, power, steps: count, root, from, to, split } = R.tail;
  const reach = R.ridge.reach;
  const start = [reach * roof.a, roof.height(reach, roof.b) + R.ridge.size[1] * root];
  const spot = (side, prong, k) => [side * (start[0] + length * k), start[1] + rise * k ** power, roof.at + prong * split * k];
  const size = (k) => from.map((value, axis) => value + (to[axis] - value) * k);
  return BOTH.flatMap((side) => BOTH.flatMap((prong) => pairs(steps(count)).map(([k0, k1]) => beam("ridge", spot(side, prong, k0), spot(side, prong, k1), size((k0 + k1) / 2)))));
}

function verges(roof) {
  const { size, lift, inset } = R.verge;
  const s = 1 - inset / roof.a;
  const runs = pairs(steps(R.steps[0], 0, roof.b));
  return BOTH.flatMap((side) => BOTH.flatMap((sign) => runs.map(([r0, r1]) => beam("ridge", raised(roof.point(side * s, r0, sign), lift), raised(roof.point(side * s, r1, sign), lift), size))));
}

function dragons(roof) {
  const { from, to, wave, waves, lift, size, steps: count, head, headLift } = R.dragon;
  const spine = (side) => steps(count).map((k) => {
    const s = side * (from + (to - from) * k);
    return [s * roof.a, ridgeTop(roof, s) + lift + wave * Math.sin(k * waves * 2 * Math.PI), roof.at];
  });
  return BOTH.flatMap((side) => {
    const line = spine(side);
    const [x, y, z] = line[0];
    return [...pairs(line).map(([p, q]) => beam("glaze", p, q, size)), box("gold", head, [x, y + headLift - head[1] / 2, z])];
  });
}

export function gableWalls(spec, ground, [zFrom, zTo], thick) {
  const roof = surface(spec);
  const x = gableWallAt(roof.a);
  const s = x / roof.a;
  const spots = steps(R.wall.steps, zFrom, zTo);
  const top = (z) => roof.height(s, roof.b - Math.abs(z - roof.at)) - R.wall.gap;
  const face = (at, facing) => metricGrid("redBrick", [spots.map((z) => [at, ground, z]), spots.map((z) => [at, top(z), z])], [facing, 0, 0]);
  return BOTH.flatMap((side) => [face(side * x, side), face(side * (x - thick), -side)]);
}

export function minnanRoof(spec) {
  const roof = surface(spec);
  return [
    ...slopes(roof),
    ...eaves(roof, spec.body, spec.soffit),
    ...ridge(roof),
    ...tails(roof),
    ...verges(roof),
    ...(spec.dragons ? dragons(roof) : []),
    lathe("gold", R.finial, [0, ridgeTop(roof, 0), roof.at]),
  ];
}

export function roundLantern([x, top, z], radius, height) {
  const { points, neck, bulge, cap, tassel, cord, sides } = SHAPES.lantern;
  const profile = steps(points).map((t) => [radius * Math.max(neck, Math.sin(Math.PI * t) ** bulge), t * height]);
  const base = top - cord[1] - height;
  const rim = radius * cap[0];
  return [
    lathe("lantern", profile, [x, base, z], sides),
    post("gold", rim, cap[1], [x, base - cap[1] / 2, z], sides),
    post("gold", rim, cap[1], [x, base + height - cap[1] / 2, z], sides),
    post("gold", tassel[0], tassel[1], [x, base - tassel[1], z], 6),
    post("bronze", cord[0], cord[1], [x, top - cord[1], z], 6),
  ];
}

export function lanternRow(count, [from, to], [top, z], radius, height) {
  return steps(count - 1, from, to).flatMap((x) => roundLantern([x, top, z], radius, height));
}
