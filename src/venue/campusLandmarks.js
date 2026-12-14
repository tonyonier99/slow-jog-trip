import { footprintBox } from "../city/landmarkPick.js";
import { box, frustum, posed, post } from "../city/landmarkParts.js";
import { CAMPUS } from "./venueKitConfig.js";
import { gymDress, towerDress } from "./landmarkDress.js";

const SIDES = Object.freeze([-1, 1]);

function towerWing(fit, side, { floor, base, endPier, striped, glass, stripe, sill, mullionEvery, paneEvery, paneShare, crown }, height) {
  const [end, red, bay] = [fit.width * endPier, fit.width * striped, fit.width * glass];
  const middle = fit.width - 2 * (end + red + bay);
  const [redAt, bayAt] = [side * (fit.width / 2 - end - red / 2), side * (middle / 2 + bay / 2)];
  const glazed = height - (base + 1) * floor;
  const rows = Array.from({ length: Math.round(height / floor) - base }, (_, index) => (base + index) * floor);
  const mullions = Math.round(bay / mullionEvery);
  const panes = Math.round(red / paneEvery);
  const paneWidth = (red / panes) * paneShare;
  return [
    box("towerCream", [end, height + crown.end, fit.depth + 0.5], [side * (fit.width / 2 - end / 2), 0, 0]),
    ...rows.flatMap((level) => [
      box("towerCream", [red, stripe, fit.depth + 0.24], [redAt, level, 0]),
      ...Array.from({ length: panes }, (_, pane) => box("windowBand", [paneWidth, floor - stripe - sill, fit.depth + 0.14], [redAt - red / 2 + (red * (pane + 0.5)) / panes, level + stripe + sill / 2, 0])),
    ]),
    box("glassGrey", [bay, glazed, fit.depth + 0.2], [bayAt, base * floor, 0]),
    ...Array.from({ length: mullions + 1 }, (_, index) => box("towerCream", [0.3, glazed, fit.depth + 0.36], [bayAt - bay / 2 + (bay * index) / mullions, base * floor, 0])),
  ];
}

function tower(fit, landmark) {
  const spec = CAMPUS.tower;
  const { floor, floors, base, endPier, striped, glass, sill, crown } = spec;
  const height = (floors ?? landmark.levels) * floor;
  const middle = fit.width * (1 - 2 * (endPier + striped + glass));
  const shopfront = fit.width * (1 - 2 * endPier) - 1;
  return [
    box("brickRed", [fit.width, height, fit.depth], [0, 0, 0]),
    ...Array.from({ length: base }, (_, index) => box("windowBand", [shopfront, floor - sill, fit.depth + 0.12], [0, index * floor + sill / 2, 0])),
    ...SIDES.flatMap((side) => towerWing(fit, side, spec, height)),
    box("towerCream", [middle, height + crown.middle, fit.depth + 0.6], [0, 0, 0]),
    frustum("towerCream", [middle, fit.depth + 0.6], [middle * 0.12, fit.depth * 0.3], crown.gable, [0, height + crown.middle, 0]),
    box("brickRed", [fit.width + 0.4, 0.6, fit.depth + 0.4], [0, height, 0]),
    ...towerDress(fit, height),
  ];
}

function gym(fit) {
  const { height, glass, columnEvery, column, roofRise, eave } = CAMPUS.gym;
  const count = Math.max(2, Math.round(fit.width / columnEvery));
  const columns = Array.from({ length: count + 1 }, (_, index) => post("columnGrey", column, glass, [-fit.width / 2 + column + ((fit.width - 2 * column) * index) / count, 0, fit.depth / 2 - column], 14));
  return [
    box("glassDark", [fit.width - 1, glass, fit.depth - 4 * column], [0, 0, 0]),
    box("wallWhite", [fit.width, height - glass, fit.depth], [0, glass, 0]),
    box("glassBlue", [fit.width * 0.9, (height - glass) * 0.35, fit.depth + 0.1], [0, glass + (height - glass) * 0.3, 0]),
    ...columns,
    box("wallWhite", [fit.width + eave, 0.6, fit.depth + eave], [0, glass - 0.6, 0]),
    frustum("roofWhite", [fit.width + eave, fit.depth + eave], [fit.width * 0.6, fit.depth * 0.3], roofRise, [0, height, 0]),
    ...gymDress(fit),
  ];
}

function climbing(fit) {
  const { height, roof, posts } = CAMPUS.climbing;
  const side = Math.max(fit.width, fit.depth);
  return [
    box("rock", [side, height, side], [0, 0, 0]),
    ...SIDES.flatMap((x) => SIDES.map((z) => post("concrete", 0.18, posts, [x * (side / 2 - 0.4), height, z * (side / 2 - 0.4)], 8))),
    frustum("roofWhite", [side + 2.4, side + 2.4], [0.6, 0.6], roof, [0, height + posts, 0]),
  ];
}

const MODELS = Object.freeze({ tower, gym, climbing });

export function landmarkPieces(landmark) {
  const [cx, cz] = footprintBox(landmark, [0, 1]).center;
  const far = Math.hypot(cx, cz) || 1;
  const fit = footprintBox(landmark, [-cx / far, -cz / far]);
  return MODELS[landmark.kind](fit, landmark).map((item) => posed(item, { yaw: fit.yaw, at: [fit.center[0], 0, fit.center[1]] }));
}
