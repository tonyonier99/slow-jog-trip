import * as THREE from "three";
import { box, beam, disc, metricGrid, piece, posed, post } from "../city/landmarkParts.js";
import { clipRing } from "../city/convexClip.js";
import { hash } from "../city/planMath.js";
import { palmRowOf } from "./palmRows.js";
import { CHEVRON, CONE, KEEP_RIGHT, LAMP_POST, MEDIAN_LAMP, POLE_BOARD, RIB_FENCE, STREET_COLORS, STREET_SKINS, TIN_FENCE, UTILITY_BOX } from "./schoolStreetConfig.js";
import { bambooMesh } from "./minwuBamboo.js";
import { minwuBankMesh } from "./minwuBank.js";
import { streetExtras } from "./schoolStreetExtras.js";
import { buildGrassPatches } from "./grassPatches.js";
import { GRASS_PATCH } from "./grassPatchConfig.js";
import { lampsOf, postsAlong, segmentsOf, streetOf } from "./schoolStreetPlan.js";
import { paintMesh } from "./schoolPaint.js";
import { coastPropWords } from "./coastParkProps.js";
import { coastKitGroups, coastLampPieces } from "./schoolCoastKit.js";
import { COAST_KIT, COAST_KIT_COLORS } from "./schoolCoastKitConfig.js";
import { hiddenBeyond } from "./schoolFine.js";
import { stonePatchMeshes } from "./schoolStreetStones.js";
import { QUALITY } from "../quality.js";
import { wornSheet } from "./hlhsTouch.js";
import { P60_PATCHES } from "./hlhsTouchConfig.js";


function conePieces([x, z]) {
  const { foot, height, base, top, band, bandGrow, sides } = CONE;
  const radiusAt = (y) => base + (top - base) * (y / height);
  const bandPiece = post("coneBand", radiusAt(band[0]) + bandGrow, band[1] - band[0], [x, foot[1] + band[0], z], sides, radiusAt(band[1]) + bandGrow);
  return [box("coneFoot", [foot[0], foot[1], foot[0]], [x, 0, z]), post("cone", base, height, [x, foot[1], z], sides, top), bandPiece];
}

function stripeShape(ring, depth) {
  const shape = new THREE.Shape(ring.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ShapeGeometry(shape).translate(0, 0, depth);
}

function chevronStripes(panel = CHEVRON.panel) {
  const [width, height] = panel;
  const { stripe, slope, proud } = CHEVRON;
  const frame = [[-width / 2, 0], [width / 2, 0], [width / 2, height], [-width / 2, height]];
  const count = Math.ceil((height + width * slope) / (stripe * 2)) + 1;
  return Array.from({ length: count }, (_, index) => {
    const low = -width * slope + index * stripe * 2;
    const band = [[-width / 2, low], [width / 2, low + width * slope], [width / 2, low + width * slope + stripe], [-width / 2, low + stripe]];
    return clipRing(band, frame);
  })
    .filter((ring) => ring.length >= 3)
    .map((ring) => piece("chevronBlack", stripeShape(ring, panel[2] / 2 + proud)));
}

function arrowShape() {
  const { length, shaft, head, headLength, turn } = KEEP_RIGHT.arrow;
  const [tail, neck, tip] = [-length / 2, length / 2 - headLength, length / 2];
  const outline = [[tail, -shaft / 2], [neck, -shaft / 2], [neck, -head / 2], [tip, 0], [neck, head / 2], [neck, shaft / 2], [tail, shaft / 2]];
  return new THREE.ShapeGeometry(new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)))).rotateZ(turn);
}

function keepRightPieces({ at, yaw }) {
  const { pole, sign, arrow, back, board } = KEEP_RIGHT;
  const front = sign.out + sign.thick / 2;
  const face = [
    disc("signBlue", sign.radius, sign.thick, [0, sign.lift, sign.out], sign.sides),
    disc("signBack", sign.radius, back.thick, [0, sign.lift, sign.out - back.gap], sign.sides),
    piece("signWhite", arrowShape().translate(0, sign.lift, front + arrow.proud)),
  ];
  const plate = [box("chevronYellow", board.size, [0, 0, 0]), ...chevronStripes(board.size)].map((item) => posed(item, { at: [0, board.lift, sign.out] }));
  const local = [post("poleGrey", pole.radius, pole.height, [0, 0, 0], pole.sides), ...face, ...plate];
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

function poleBoardPieces({ at, yaw }) {
  const { size, lift, out } = POLE_BOARD;
  const local = [box("chevronYellow", size, [0, 0, 0]), ...chevronStripes(size)].map((item) => posed(item, { at: [0, lift, out] }));
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

function chevronPieces({ at, yaw }) {
  const { cabinet, cabinetShift, panel, lift, leg } = CHEVRON;
  const legs = [-1, 1].map((side) => box("chevronBlack", [leg, lift, leg], [side * (panel[0] / 2 - leg), 0, 0]));
  const face = [box("chevronYellow", panel, [0, 0, 0]), ...chevronStripes()].map((item) => posed(item, { at: [0, lift, 0] }));
  return [box("cabinet", cabinet, [cabinetShift, 0, 0]), ...legs, ...face].map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

function armPieces(armColor, height) {
  const { arm, head, headTilt } = LAMP_POST;
  const segments = QUALITY.id === "low" ? arm.lowSegments : arm.segments;
  const point = (share) => [arm.reach * share, height + arm.rise * Math.sin((share * Math.PI) / 2)];
  const joints = Array.from({ length: segments + 1 }, (_, index) => point(index / segments));
  const bends = joints.slice(1).map(([x, y], index) => beam(armColor, [joints[index][0], joints[index][1], 0], [x, y, 0], [arm.thick, arm.thick]));
  const [tipX, tipY] = joints[segments];
  return [...bends, posed(box("lampHead", head, [head[0] * LAMP_POST.headShift, -head[1], 0]), { tilt: headTilt, at: [tipX, tipY, 0] })];
}

function lampPieces({ at, yaw, plain = false, median = false, coast = false, band = false }) {
  if (coast) return coastLampPieces({ at, yaw, band });
  const { yellow, radius, sides } = LAMP_POST;
  const height = median ? MEDIAN_LAMP.height : LAMP_POST.height;
  const share = yellow / height;
  const waist = radius[0] + (radius[1] - radius[0]) * share;
  const armColor = plain ? "poleGrey" : "lampArm";
  const arms = median ? [0, Math.PI].flatMap((turn) => armPieces(armColor, height).map((item) => posed(item, { yaw: turn }))) : armPieces(armColor, height);
  const local = [post(plain ? "poleGrey" : "poleYellow", radius[0], yellow, [0, 0, 0], sides, waist), post("poleGrey", waist, height - yellow, [0, yellow, 0], sides, radius[1]), ...arms];
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

const boxPiece = ({ at, yaw }) => posed(box("utilityBox", UTILITY_BOX.size, [0, 0, 0]), { yaw, at: [at[0], 0, at[1]] });

function smoothed(item, share) {
  const geometry = item.geometry.clone();
  const uv = geometry.getAttribute("uv");
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(Array.from(uv.array, (value) => value * share), 2));
  return piece(item.material, geometry);
}

function ribbedSegment([a, b]) {
  const { sheet, height, pitch, profile, rows, dent, lift, stones, smooth } = RIB_FENCE;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const out = [-along[1], along[0]];
  const p = (s, y, t) => [a[0] + along[0] * s + out[0] * t, y, a[1] + along[1] * s + out[1] * t];
  const ribs = Array.from({ length: Math.floor(length / pitch) }, (_, index) => profile.map(([s, t]) => [index * pitch + s, t])).flat();
  const bulge = (s, share) => dent.out * Math.sin(s * dent.long + Math.sin(share * dent.tall * 2)) * Math.sin(share * Math.PI);
  const levels = QUALITY.id === "low" ? [rows[0], rows.at(-1)] : rows;
  const skin = metricGrid(sheet, levels.map((share) => [...ribs, [length, 0]].map(([s, t]) => p(s, lift + share * height, t + bulge(s, share)))), [out[0], 0, out[1]]);
  const back = metricGrid(sheet, [lift, lift + height].map((y) => [p(0, y, -0.05), p(length, y, -0.05)]), [-out[0], 0, -out[1]]);
  const yaw = Math.atan2(-along[1], along[0]);
  const kerb = Array.from({ length: Math.floor(length / stones.every) }, (_, index) => {
    const lean = (salt) => hash(index, salt) - 0.5;
    const [x, , z] = p((index + 0.5) * stones.every, 0, stones.out);
    return posed(box("pitCurb", stones.size, [0, 0, 0]), { tilt: lean(3) * stones.tilt * 2, yaw: yaw + lean(5) * stones.turn * 2, at: [x, 0, z] });
  });
  return { sheet: [], frame: [smoothed(skin, smooth), back, ...kerb] };
}

function tinSheet([a, b], sheetKey, height) {
  const { thick, curb, worn } = TIN_FENCE;
  const sheetOf = (from, to, key, tall) => beam(key, [from[0], curb[1] + tall / 2, from[1]], [to[0], curb[1] + tall / 2, to[1]], [thick, tall]);
  if (worn.key !== sheetKey) return [sheetOf(a, b, sheetKey, height)];
  const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / worn.every));
  const at = (index) => [0, 1].map((axis) => a[axis] + ((b[axis] - a[axis]) * index) / count);
  const every = Math.hypot(b[0] - a[0], b[1] - a[1]) / count;
  return Array.from({ length: count }, (_, index) => {
    const tall = height + (hash(index, worn.salt + 1) - 0.5) * worn.step;
    const key = worn.tones[Math.floor(hash(index, worn.salt) * worn.tones.length)];
    const sheet = sheetOf(at(index), at(index + 1), key, tall);
    return QUALITY.id === "low" ? [sheet] : [sheet, wornSheet([at(index), at(index + 1)], key, { base: curb[1], high: tall, start: index * every, half: thick / 2 })];
  }).flat();
}

function tinSegment([a, b], sheetKey = "tin", tall = null) {
  if (sheetKey === RIB_FENCE.sheet) return ribbedSegment([a, b]);
  const { thick, curb, post: size } = TIN_FENCE;
  const height = tall ?? TIN_FENCE.height;
  const bare = TIN_FENCE.worn.key === sheetKey;
  const posts = bare ? [] : postsAlong([a, b], TIN_FENCE.postEvery).map(([x, z]) => box("tinPost", [size, height + curb[1], size], [x, 0, z]));
  return { sheet: tinSheet([a, b], sheetKey, height), frame: [beam("pitCurb", [a[0], curb[1] / 2, a[1]], [b[0], curb[1] / 2, b[1]], curb), ...posts] };
}

const pitSpots = (venueId, street) => street.palmPits.rows.flatMap((index) => palmRowOf(venueId, "fan", index)).map(([x, z]) => ({ x, z, yaw: street.palmPits.yaw }));

function streetParts(venueId, street) {
  const tins = street.tins.flatMap((fence, index) => segmentsOf(fence).map((segment) => tinSegment(segment, street.tinSheets?.[index], street.tinHeights?.[index])));
  const pits = pitSpots(venueId, street);
  const props = [...street.cones.flatMap(conePieces), ...street.chevrons.flatMap(chevronPieces), ...(street.keepRight ?? []).flatMap(keepRightPieces), ...(street.poleBoards ?? []).flatMap(poleBoardPieces), ...streetExtras(street),...lampsOf(street).flatMap(lampPieces), ...(street.boxes ?? []).map(boxPiece), ...tins.flatMap(({ frame }) => frame)];
  return { tins, pits, props };
}

export function schoolStreetProps(venueId) {
  const street = streetOf(venueId);
  return street ? streetParts(venueId, street).props : [];
}

export function buildSchoolStreet(venueId, textures, { propsMerged = false } = {}) {
  const street = streetOf(venueId);
  if (!street) return [];
  const { tins, pits, props } = streetParts(venueId, street);
  const kit = street.coastLamps ? coastKitGroups().map((items) => hiddenBeyond(paintMesh(items, textures, { palette: COAST_KIT_COLORS, ...STREET_SKINS.props }), COAST_KIT.view)) : [];
  const meshes = propsMerged ? [] : [paintMesh(props, textures, { palette: STREET_COLORS, ...STREET_SKINS.props })];
  if (tins.length > 0) meshes.push(paintMesh(tins.flatMap(({ sheet }) => sheet), textures, { palette: STREET_COLORS, ...STREET_SKINS.tin, meters: TIN_FENCE.meters, gain: TIN_FENCE.gain }));
  const stones = street.coastLamps ? [...stonePatchMeshes(textures), ...coastPropWords().map((words) => hiddenBeyond(words, COAST_KIT.view))] : [];
  return [...meshes, ...kit, ...stones, ...buildGrassPatches(street.coastLamps ? [...pits, ...P60_PATCHES] : pits, GRASS_PATCH.plaza, textures), ...(street.minwu ? [minwuBankMesh(textures), ...(QUALITY.id === "low" ? [] : [bambooMesh(textures)])] : [])];
}
