import { LANDMARK_SHAPES as SHAPES } from "./landmarkConfig.js";
import { hallPlatform } from "./landmarkLayout.js";
import { box } from "./landmarkParts.js";
import { steps, tiledRoof } from "./landmarkRoof.js";
import { brackets, ceiling, columns, frieze, friezeDepth, lantern, latticeFace, railing, stairs } from "./landmarkTimber.js";

const H = SHAPES.hall;
const T = SHAPES.timber;

function frontWall([hx, hz], bays, floor, top) {
  const front = hz - H.recess;
  const high = top - friezeDepth();
  const doorways = bays.flatMap((bay, index) =>
    H.openBays.includes(index)
      ? [box("dark", [bay.to - bay.from - H.column * 2, (high - floor) * H.door, T.lattice.back], [(bay.from + bay.to) / 2, floor, front + T.lattice.back])]
      : latticeFace("lacquer", [bay.from + H.column, bay.to - H.column], [floor + T.lattice.sill, high], front + T.lattice.inset, 1, T.lattice.shallow),
  );
  return [box("planks", [hx * 2 - H.column, top - floor, hz * 2 - H.recess], [0, floor, -H.recess / 2]), ...doorways];
}

export function hall(fit) {
  const platform = hallPlatform(fit);
  const body = [fit.width / 2 - H.overhang, fit.depth / 2 - H.overhang];
  const floor = H.platform.height;
  const top = floor + H.columnHeight;
  const wallTop = top + H.bracket;
  const xs = steps(H.bays, -body[0], body[0]);
  const zs = steps(H.bays, -body[1], body[1]);
  const bays = xs.slice(1).map((to, index) => ({ from: xs[index], to }));
  return [
    box("stone", [platform[0] * 2, floor, platform[1] * 2], [0, 0, 0]),
    ...stairs("stone", H.stairs, floor, platform[1]),
    ...railing(platform.map((value) => value - T.railing.post), floor, H.stairs.width),
    ...columns(xs, [-body[1], body[1]], floor, H.columnHeight, H.column),
    ...columns([-body[0], body[0]], zs.slice(1, -1), floor, H.columnHeight, H.column),
    ...frontWall(body, bays, floor, top),
    ...frieze(body, top),
    ...brackets(body, top, H.bracket),
    ceiling(body, top),
    ...tiledRoof({ ...H.roof, half: [fit.width / 2, fit.depth / 2], base: wallTop - T.eave.drop, body, soffit: wallTop, steps: H.roofSteps }),
    ...H.lanterns.flatMap((hung) => lantern({ ...hung, at: [(bays[hung.bay].from + bays[hung.bay].to) / 2, body[1] - H.recess / 2], top: top - friezeDepth() })),
  ];
}
