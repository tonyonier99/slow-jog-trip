import { LANDMARK_SHAPES as SHAPES } from "./landmarkConfig.js";
import { gateLayout } from "./landmarkLayout.js";
import { box } from "./landmarkParts.js";
import { roofHeightAt, tiledRoof } from "./landmarkRoof.js";
import { balcony, brackets, ceiling, closedBay, columns, frieze, friezeDepth, lantern, latticeFace, plaque } from "./landmarkTimber.js";

const T = SHAPES.timber;
const BOTH = Object.freeze([-1, 1]);
const halves = ([w, d]) => [w / 2, d / 2];
const middle = (bay) => (bay.from + bay.to) / 2;

function lowerStorey(layout, shape) {
  const [hx, hz] = halves(layout.body);
  const top = shape.columnHeight;
  const [tieHeight, tieDepth] = T.tie;
  return [
    ...columns(layout.xs, layout.zs, 0, top),
    ...frieze([hx, hz], top),
    ...layout.xs.map((x) => box("lacquer", [tieDepth, tieHeight, hz * 2], [x, top - tieHeight, 0])),
    box("lacquer", [hx * 2, tieHeight, tieDepth], [0, top - tieHeight, 0]),
    ...layout.bays.filter((bay) => bay.closed).flatMap((bay) => closedBay(bay, hz, top - friezeDepth(), shape.plinth)),
    ...brackets([hx, hz], top),
    ceiling([hx, hz], top),
    ...shape.lanterns.flatMap((hung) => lantern({ ...hung, at: [middle(layout.bays[hung.bay]), 0], top: top - tieHeight })),
  ];
}

function roofOver(style, eave, body, wallTop) {
  return { ...style, half: eave, base: wallTop - T.eave.drop, body, soffit: wallTop };
}

function kaminarimon(fit, shape, layout) {
  const body = halves(layout.body);
  const wallTop = shape.columnHeight + T.bracket.height;
  return [
    ...lowerStorey(layout, shape),
    ...tiledRoof(roofOver(shape.roof, halves([fit.width, fit.depth]), body, wallTop)),
    ...plaque(shape.plaque, [0, shape.columnHeight + T.bracket.height / 2, body[1] + T.bracket.out + shape.plaque.size[1] * shape.plaque.tilt]),
  ];
}

function upperStorey(layout, { upper }, [ux, uz], floor) {
  const top = floor + upper.height;
  const xs = layout.xs.map((x) => x * upper.widthShare);
  const windows = upper.windowBays.flatMap((bay) => BOTH.flatMap((sign) => latticeFace("green", [xs[bay] + T.column, xs[bay + 1] - T.column], [floor + T.lattice.sill, top - friezeDepth()], sign * (uz + T.lattice.inset), sign, T.lattice.shallow)));
  return [
    box("plaster", [ux * 2 - T.column, upper.height, uz * 2 - T.column], [0, floor, 0]),
    ...columns(xs, [-uz, uz], floor, upper.height),
    ...frieze([ux, uz], top),
    ...windows,
    ...brackets([ux, uz], top),
    ceiling([ux, uz], top),
    ...balcony([ux, uz], floor, upper.balcony),
  ];
}

function hozomon(fit, shape, layout) {
  const body = halves(layout.body);
  const eave = halves([fit.width, fit.depth]);
  const lower = roofOver(shape.lowerRoof, eave, body, shape.columnHeight + T.bracket.height);
  const upper = [body[0] * shape.upper.widthShare, body[1] * shape.upper.depthShare];
  const floor = roofHeightAt(lower, eave[1] - upper[1]) + shape.upper.lift;
  const wallTop = floor + shape.upper.height + T.bracket.height;
  return [
    ...lowerStorey(layout, shape),
    ...tiledRoof(lower),
    ...upperStorey(layout, shape, upper, floor),
    ...tiledRoof(roofOver(shape.roof, eave.map((value) => value * shape.roof.scale), upper, wallTop)),
    ...plaque(shape.plaque, [0, floor + shape.upper.height / 2, upper[1] + shape.upper.balcony * 0.4]),
  ];
}

const STYLES = Object.freeze({ kaminarimon, hozomon });

export function gate(fit, spec) {
  const shape = SHAPES.gate[spec.style];
  return STYLES[spec.style](fit, shape, gateLayout(fit, shape));
}
