import { PALACE_HALL as P, PALACE_RAIL as R } from "./landmarkPalaceConfig.js";
import { box, posed } from "./landmarkParts.js";

function run(length, spec) {
  const count = Math.max(1, Math.round(length / spec.spacing));
  const posts = Array.from({ length: count + 1 }, (_, index) => box("granite", [spec.post, spec.height, spec.post], [(length * index) / count, 0, 0]));
  const panel = box("granite", [length, spec.panel[1], spec.panel[0]], [length / 2, spec.panel[2], 0]);
  const rail = box("granite", [length, spec.rail[1], spec.rail[0]], [length / 2, spec.height - spec.rail[1] - spec.rail[2], 0]);
  return [...posts, panel, rail];
}

function piece([ax, az], [bx, bz], spec = R, y = 0) {
  const length = Math.hypot(bx - ax, bz - az);
  return run(length, spec).map((item) => posed(item, { yaw: -Math.atan2(bz - az, bx - ax), at: [ax, y, az] }));
}

export function plazaRail() {
  if (!R) return [];
  const [[ax, az], [bx, bz]] = R.edge;
  const at = (x) => [x, az + ((bz - az) * (x - ax)) / (bx - ax)];
  return [piece(at(ax), at(-R.gap)), piece(at(R.gap), at(bx))].flat();
}

function sideRuns([hx, hz], side) {
  const plain = (x) => [[[x, -hz], [x, hz]]];
  const split = (x) => [[[x, -hz], [x, side.at - side.width / 2]], [[x, side.at + side.width / 2], [x, hz]]];
  return [[[hx, -hz], [-hx, -hz]], ...[-hx, hx].flatMap((x) => (side && Math.sign(x) === side.sign ? split(x) : plain(x)))];
}

export function platformRail([hx, hz], y, opening, side, at = 0) {
  const spec = { ...R, ...P.stoneRail };
  const front = opening > 0 ? [[[-hx, hz], [at - opening / 2, hz]], [[at + opening / 2, hz], [hx, hz]]] : [[[-hx, hz], [hx, hz]]];
  return [...front, ...sideRuns([hx, hz], side)].flatMap(([a, b]) => piece(a, b, spec, y));
}
