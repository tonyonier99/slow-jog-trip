import { SHONAN, frameOf, pointOf, pushBox, pushSkin, pushSlope, roofTop } from "./yuigahama_parts.js";

const GABLE = Object.freeze({ parallel: 0.85, square: 0.35, minRun: 0.8, minLength: 1.2, lift: 0.04, board: 0.22, boardThick: 0.06, most: 6 });

function ridgeAxis(building) {
  const facing = building.edges.filter((edge) => edge.faces);
  const longest = (facing.length > 0 ? facing : building.edges).reduce((best, edge) => (edge.length > best.length ? edge : best));
  return [(longest.b[0] - longest.a[0]) / longest.length, (longest.b[1] - longest.a[1]) / longest.length];
}

export function gableSides(building) {
  const axis = ridgeAxis(building);
  const [cx, cz] = building.center;
  return building.edges
    .filter((edge) => edge.length >= GABLE.minLength)
    .map((edge) => {
      const frame = frameOf(edge);
      const dot = Math.abs(frame.along[0] * axis[0] + frame.along[1] * axis[1]);
      const run = Math.abs((edge.mid[0] - cx) * axis[1] - (edge.mid[1] - cz) * axis[0]);
      const apex = (cx - edge.a[0]) * frame.along[0] + (cz - edge.a[1]) * frame.along[1];
      if (dot >= GABLE.parallel && run >= GABLE.minRun) return { edge, frame, kind: "eave", run };
      if (dot <= GABLE.square && apex > 0 && apex < edge.length) return { edge, frame, kind: "end", apex };
      return null;
    })
    .filter(Boolean)
    .sort((p, q) => q.edge.length - p.edge.length)
    .slice(0, GABLE.most);
}

function pushEave(buffers, side, top, rise, eave) {
  const { reach, overhang, fascia } = eave;
  const drop = (rise * reach) / side.run;
  const span = [-overhang, side.edge.length + overhang];
  pushSlope(buffers, side.frame, span, { top: top + GABLE.lift, drop, reach }, eave.roof);
  pushBox(buffers, side.frame, span, [top - drop - fascia, top - drop + GABLE.lift], [reach - GABLE.boardThick, reach], eave.edge);
}

function pushVerge(buffers, side, top, rise, eave) {
  const { frame, apex, edge } = side;
  const peak = top + rise + GABLE.lift;
  const out = eave.overhang;
  const halves = [[[0, top], [apex, peak]], [[apex, peak], [edge.length, top]]];
  halves.forEach(([[s0, y0], [s1, y1]]) => {
    pushSkin(buffers, [pointOf(frame, s0, y0 + GABLE.lift, 0), pointOf(frame, s1, y1, 0), pointOf(frame, s1, y1, out), pointOf(frame, s0, y0 + GABLE.lift, out)], eave.roof, 0.55);
    pushSkin(buffers, [pointOf(frame, s0, y0, out), pointOf(frame, s1, y1, out), pointOf(frame, s1, y1 - GABLE.board, out), pointOf(frame, s0, y0 - GABLE.board, out)], eave.edge, 0.8);
  });
}

export function pushGableRoof(buffers, building, rise, eave) {
  const top = roofTop(building);
  gableSides(building).forEach((side) => (side.kind === "eave" ? pushEave(buffers, side, top, rise, eave) : pushVerge(buffers, side, top, rise, eave)));
}

export const slateEave = (overrides) => Object.freeze({ reach: 0.6, overhang: 0.45, fascia: 0.16, roof: SHONAN.slate, edge: SHONAN.fascia, ...overrides });
