import * as THREE from "three";
import { beam, box, piece, posed, post } from "../city/landmarkParts.js";
import { CLIMB_TOWER, GYM_DRUM, GYM_FRONT_COLUMNS, GYM_SKIN, GYM_VAULT } from "./campusLookConfig.js";
import { CAMPUS } from "./venueKitConfig.js";
import { gymDress } from "./landmarkDress.js";
import { renyanTower } from "./renyanTower.js";
import { drumLevels, drumLink, drumLocal, gymDrum } from "./gymDrum.js";
import { bandedBlock, bodyLevels } from "./gymSkin.js";
import { gymDecks, gymStair } from "./gymStair.js";
import { landmarkFit } from "./landmarkFootprint.js";
import { SKIN_KEYS as SKIN } from "./landmarkSkinConfig.js";

const SIDES = Object.freeze([-1, 1]);
function vaultEnd(radius, half, [pane, edge], centre) {
  const { end, segments, arch } = GYM_VAULT;
  const face = new THREE.CircleGeometry(radius, segments, Math.PI / 2 - half, 2 * half).rotateY(Math.PI / 2 * Math.sign(pane)).translate(pane, centre, 0);
  const rib = new THREE.TorusGeometry(radius, arch.tube, arch.sides, segments, 2 * half).rotateZ(Math.PI / 2 - half).rotateY(Math.PI / 2).translate(edge, centre, 0);
  const { every, thick, out, material, from } = GYM_VAULT.endBars;
  const top = centre + radius;
  const widthAt = (y) => 2 * Math.min(Math.sqrt(Math.max(0, radius * radius - (y - centre) ** 2)), (y - centre) * Math.tan(half));
  const bars = Array.from({ length: Math.max(0, Math.floor((top - from) / every)) }, (_, index) => from + index * every).map((y) => box(material, [out, thick, widthAt(y)], [pane + (Math.sign(pane) * out) / 2, y, 0]));
  return [piece(end, face), piece(arch.material, rib), ...bars];
}

function skin(fit, { height, glass }) {
  const top = height - GYM_SKIN.stained.crown.height;
  return bandedBlock({ width: fit.width, depth: fit.depth, bottom: glass, top, levels: bodyLevels(drumLevels(), glass, top) });
}

function stainedBands(fit, { height, glass, eave }) {
  const { parapet, crown } = GYM_SKIN.stained;
  return [
    box(SKIN.stained, [fit.width + eave, parapet, fit.depth + eave], [0, glass - parapet, 0]),
    box(SKIN.stained, [fit.width + crown.out * 2, crown.height, fit.depth + crown.out * 2], [0, height - crown.height, 0]),
  ];
}

function swapEnds(array, size, first) {
  for (let item = 0; item < size; item += 1) {
    const [a, c] = [array.getComponent(first, item), array.getComponent(first + 2, item)];
    array.setComponent(first, item, c);
    array.setComponent(first + 2, item, a);
  }
}

function underside(geometry) {
  const flipped = geometry.clone();
  const normal = flipped.getAttribute("normal");
  for (let index = 0; index < normal.count; index += 1) normal.setXYZ(index, -normal.getX(index), -normal.getY(index), -normal.getZ(index));
  if (flipped.index) {
    const order = flipped.index;
    for (let first = 0; first < order.count; first += 3) [order.getX(first), order.getX(first + 2)].reverse().forEach((value, step) => order.setX(first + step * 2, value));
    return flipped;
  }
  const attributes = Object.values(flipped.attributes);
  for (let first = 0; first < normal.count; first += 3) attributes.forEach((attribute) => swapEnds(attribute, attribute.itemSize, first));
  return flipped;
}

function eaveRibs(fit, shellY, [length, span]) {
  const { every, size, drop, material } = GYM_VAULT.ribs;
  const along = (extent) => Array.from({ length: Math.max(2, Math.round(extent / every) + 1) }, (_, index) => -extent / 2 + (extent * index) / Math.max(1, Math.round(extent / every)));
  const sides = SIDES.flatMap((side) => along(length).map((x) => beam(material, [x, shellY(fit.depth / 2) - drop, (side * fit.depth) / 2], [x, shellY(span / 2) - drop, (side * span) / 2], size)));
  const ends = SIDES.flatMap((side) => along(span).map((z) => beam(material, [(side * fit.width) / 2, shellY(z) - drop, z], [(side * length) / 2, shellY(z) - drop, z], size)));
  return [...sides, ...ends];
}

function vault(fit, base) {
  const { rise, eave, segments, skylight } = GYM_VAULT;
  const span = fit.depth + eave;
  const radius = (span * span) / 4 / (2 * rise) + rise / 2;
  const half = Math.asin(span / 2 / radius);
  const length = fit.width + eave;
  const centre = base + rise - radius;
  const shellY = (z) => centre + Math.sqrt(Math.max(0, radius * radius - z * z));
  const shell = new THREE.CylinderGeometry(radius, radius, length, segments, 1, true, Math.PI / 2 - half, 2 * half).rotateZ(Math.PI / 2).translate(0, centre, 0);
  const ends = SIDES.flatMap((side) => vaultEnd(radius, half, [(side * fit.width) / 2, (side * length) / 2], centre));
  const lights = Math.max(1, Math.floor(span / skylight.every));
  const rows = Array.from({ length: lights }, (_, index) => ((index + 0.5) / lights - 0.5) * span * 0.6);
  return [
    piece("roofWhite", shell),
    piece("roofWhite", underside(shell)),
    ...ends,
    ...eaveRibs(fit, shellY, [length, span]),
    ...rows.map((z) => box("glassBlue", [fit.width * skylight.share, skylight.lift, skylight.width], [0, base + rise - (z * z) / (2 * radius), z])),
  ];
}

// 見 docs/技術規範.md 第 9 節第 156 條「體育館屋頂」：GYM_VAULT.across 為真時拱頂改成沿長邊起拱（從長邊看是中間高、兩端低的弧形屋頂環）；沒設照舊。
const roofOf = (fit, base) => (GYM_VAULT.across ? vault({ ...fit, width: fit.depth, depth: fit.width }, base).map((item) => posed(item, { yaw: Math.PI / 2 })) : vault(fit, base));

function frontColumns(fit, height) {
  const { side, radius, every, margin, inset, sides, material } = GYM_FRONT_COLUMNS;
  const span = fit.width - 2 * margin;
  const count = Math.max(1, Math.round(span / every));
  return Array.from({ length: count + 1 }, (_, index) => post(material, radius, height, [-span / 2 + (span * index) / count, 0, side * (fit.depth / 2 - inset)], sides));
}

function gymCore(fit) {
  const { height, glass, columnEvery, column } = CAMPUS.gym;
  const count = Math.max(2, Math.round(fit.width / columnEvery));
  const columns = Array.from({ length: count + 1 }, (_, index) => post("columnGrey", column, glass, [-fit.width / 2 + column + ((fit.width - 2 * column) * index) / count, 0, fit.depth / 2 - column], 14));
  return [
    box(SKIN.shopfront, [fit.width - 1, glass, fit.depth - 4 * column], [0, 0, 0]),
    ...skin(fit, CAMPUS.gym),
    ...stainedBands(fit, CAMPUS.gym),
    ...columns,
    ...frontColumns(fit, glass),
    ...roofOf(fit, height),
    ...gymDress(fit),
  ];
}

function gym(fit) {
  const at = drumLocal(fit);
  const side = Math.sign(at[0]) || 1;
  const cut = Math.max(0, fit.width / 2 - Math.abs(at[0]));
  const core = gymCore({ ...fit, width: fit.width - cut }).map((item) => posed(item, { at: [(-side * cut) / 2, 0, 0] }));
  const extras = GYM_DRUM.fine ? gymDecks(fit, at) : [];
  return [...core, ...gymDrum(at), ...drumLink(fit, at, side), ...gymStair(fit, at), ...extras];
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

function climbingHolds(side) {
  const { holds } = CLIMB_TOWER;
  const seed = (index, salt) => {
    const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
    return value - Math.floor(value);
  };
  return holds.faces.flatMap((yaw, face) => Array.from({ length: holds.count }, (_, index) => {
    const key = face * holds.count + index;
    const [across, up, size] = [(seed(key, 1) - 0.5) * (side - holds.margin), holds.from + seed(key, 2) * (holds.to - holds.from), holds.size[0] + seed(key, 3) * (holds.size[1] - holds.size[0])];
    const [x, z] = [Math.cos(yaw) * across + Math.sin(yaw) * (side / 2 + holds.proud / 2), -Math.sin(yaw) * across + Math.cos(yaw) * (side / 2 + holds.proud / 2)];
    return box(holds.materials[Math.floor(seed(key, 4) * holds.materials.length)], [size, size * holds.tall, size], [x, up, z]);
  }));
}

function climbing(fit) {
  const { height, plinth, wall } = CLIMB_TOWER;
  const side = Math.max(fit.width, fit.depth);
  return [
    box("concrete", [side + plinth.out * 2, plinth.height, side + plinth.out * 2], [0, 0, 0]),
    box(wall, [side, height, side], [0, 0, 0]),
    ...climbingHolds(side),
    ...pavilion(side),
  ];
}

const MODELS = Object.freeze({ tower: renyanTower, gym, climbing });

export function landmarkPieces(landmark) {
  const fit = landmarkFit(landmark);
  return MODELS[landmark.kind](fit, landmark).map((item) => posed(item, { yaw: fit.yaw, at: [fit.center[0], 0, fit.center[1]] }));
}
