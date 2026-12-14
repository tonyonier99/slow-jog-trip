import { footprintBox } from "../city/landmarkPick.js";
import * as THREE from "three";
import { box, frustum, piece, posed, post } from "../city/landmarkParts.js";
import { CLIMB_TOWER, GYM_VAULT, TOWER_CREAM } from "./campusLookConfig.js";
import { paintKey } from "./venueMaterials.js";
import { CAMPUS } from "./venueKitConfig.js";
import { gymDress, towerDress } from "./landmarkDress.js";

const SIDES = Object.freeze([-1, 1]);
const CREAM = paintKey(TOWER_CREAM);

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
    box(CREAM, [end, height + crown.end, fit.depth + 0.5], [side * (fit.width / 2 - end / 2), 0, 0]),
    ...rows.flatMap((level) => [
      box(CREAM, [red, stripe, fit.depth + 0.24], [redAt, level, 0]),
      ...Array.from({ length: panes }, (_, pane) => box("windowBand", [paneWidth, floor - stripe - sill, fit.depth + 0.14], [redAt - red / 2 + (red * (pane + 0.5)) / panes, level + stripe + sill / 2, 0])),
    ]),
    box("glassGrey", [bay, glazed, fit.depth + 0.2], [bayAt, base * floor, 0]),
    ...Array.from({ length: mullions + 1 }, (_, index) => box(CREAM, [0.3, glazed, fit.depth + 0.36], [bayAt - bay / 2 + (bay * index) / mullions, base * floor, 0])),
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
    box(CREAM, [middle, height + crown.middle, fit.depth + 0.6], [0, 0, 0]),
    frustum(CREAM, [middle, fit.depth + 0.6], [middle * 0.12, fit.depth * 0.3], crown.gable, [0, height + crown.middle, 0]),
    box("brickRed", [fit.width + 0.4, 0.6, fit.depth + 0.4], [0, height, 0]),
    ...towerDress(fit, height),
  ];
}

function vault(fit, base) {
  const { rise, eave, segments, skylight } = GYM_VAULT;
  const span = fit.depth + eave;
  const radius = (span * span) / 4 / (2 * rise) + rise / 2;
  const half = Math.asin(span / 2 / radius);
  const shell = new THREE.CylinderGeometry(radius, radius, fit.width + eave, segments, 1, false, Math.PI / 2 - half, 2 * half).rotateZ(Math.PI / 2).translate(0, base + rise - radius, 0);
  const lights = Math.max(1, Math.floor(span / skylight.every));
  const rows = Array.from({ length: lights }, (_, index) => ((index + 0.5) / lights - 0.5) * span * 0.6);
  return [
    piece("roofWhite", shell),
    ...rows.map((z) => box("glassBlue", [fit.width * skylight.share, skylight.lift, skylight.width], [0, base + rise - (z * z) / (2 * radius), z])),
  ];
}

function gym(fit) {
  const { height, glass, columnEvery, column, eave } = CAMPUS.gym;
  const count = Math.max(2, Math.round(fit.width / columnEvery));
  const columns = Array.from({ length: count + 1 }, (_, index) => post("columnGrey", column, glass, [-fit.width / 2 + column + ((fit.width - 2 * column) * index) / count, 0, fit.depth / 2 - column], 14));
  return [
    box("glassDark", [fit.width - 1, glass, fit.depth - 4 * column], [0, 0, 0]),
    box("wallWhite", [fit.width, height - glass, fit.depth], [0, glass, 0]),
    box("glassBlue", [fit.width * 0.9, (height - glass) * 0.35, fit.depth + 0.1], [0, glass + (height - glass) * 0.3, 0]),
    ...columns,
    box("wallWhite", [fit.width + eave, 0.6, fit.depth + eave], [0, glass - 0.6, 0]),
    ...vault(fit, height),
    ...gymDress(fit),
  ];
}

function pavilion(side) {
  const { height, deck, rail, posts, roof, finial, sides } = CLIMB_TOWER;
  const ring = side / 2 / Math.cos(Math.PI / sides) + deck.out;
  const floor = height + deck.thick;
  const top = floor + posts.height;
  const corners = Array.from({ length: sides }, (_, index) => (index + 0.5) * ((2 * Math.PI) / sides));
  return [
    post("concrete", ring, deck.thick, [0, height, 0], sides),
    post("roofWhite", ring - posts.radius, rail, [0, floor, 0], sides),
    ...corners.map((angle) => post("roofWhite", posts.radius, posts.height, [Math.sin(angle) * (ring - posts.radius), floor, Math.cos(angle) * (ring - posts.radius)], 8)),
    post("roofWhite", ring + roof.overhang, roof.eave, [0, top, 0], sides),
    post("roofWhite", ring + roof.overhang, roof.rise, [0, top + roof.eave, 0], sides, roof.tip),
    post("columnGrey", finial[0], finial[1], [0, top + roof.eave + roof.rise, 0], 8),
  ];
}

function climbing(fit) {
  const { height, plinth } = CLIMB_TOWER;
  const side = Math.max(fit.width, fit.depth);
  return [
    box("concrete", [side + plinth.out * 2, plinth.height, side + plinth.out * 2], [0, 0, 0]),
    box("rock", [side, height, side], [0, 0, 0]),
    ...pavilion(side),
  ];
}

const MODELS = Object.freeze({ tower, gym, climbing });

export function landmarkPieces(landmark) {
  const [cx, cz] = footprintBox(landmark, [0, 1]).center;
  const far = Math.hypot(cx, cz) || 1;
  const fit = footprintBox(landmark, [-cx / far, -cz / far]);
  return MODELS[landmark.kind](fit, landmark).map((item) => posed(item, { yaw: fit.yaw, at: [fit.center[0], 0, fit.center[1]] }));
}
