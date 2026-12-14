import * as THREE from "three";
import { beam, box, disc, metricGrid, piece, plate, post } from "../city/landmarkParts.js";
import { PROPS } from "./detailConfig.js";
import { cageOutline } from "./fieldPropsPlace.js";
import { meshKey, paintKey, TITLE } from "./venueMaterials.js";
import { kitPieces } from "./venueKit.js";

const SIDES = Object.freeze([-1, 1]);
const flatDisc = (material, radius, thick, level) => piece(material, new THREE.CylinderGeometry(radius, radius, thick, 32).translate(0, level, 0));
const spread = (count, length) => Array.from({ length: count }, (_, index) => (count === 1 ? 0 : -length / 2 + (length * index) / (count - 1)));

function cage() {
  const { height, post: thick, circle, rim, lift } = PROPS.cage;
  const outline = cageOutline();
  const net = "cageNet";
  return [
    flatDisc("white", circle + rim, lift, lift / 2),
    flatDisc("concrete", circle, lift, lift / 2 + 0.004),
    ...outline.map(([x, z]) => post("steel", thick, height, [x, 0, z], 8)),
    ...outline.slice(1).map(([x, z], index) => {
      const [px, pz] = outline[index];
      return metricGrid(net, [[[px, 0, pz], [x, 0, z]], [[px, height, pz], [x, height, z]]], [-(x + px), 0, -(z + pz)]);
    }),
    ...outline.slice(1).map(([x, z], index) => beam("steel", [outline[index][0], height, outline[index][1]], [x, height, z], [thick, thick])),
  ];
}

function cornerFlag() {
  const { height, pole, flag, color } = PROPS.cornerFlag;
  return [post("white", pole, height, [0, 0, 0], 8), box(paintKey(color), flag, [flag[0] / 2, height - flag[1], 0])];
}

function dugoutShell({ length, depth, back, front, post: thick, roof, color }) {
  const shell = paintKey(color);
  const side = meshKey(color);
  return [
    box(shell, [length, back, thick], [0, 0, -depth]),
    beam(shell, [0, back, -depth - thick], [0, front, thick * 2], [length + thick * 2, roof]),
    ...SIDES.map((end) => metricGrid(side, [[[end * (length / 2), 0, -depth], [end * (length / 2), 0, 0]], [[end * (length / 2), back, -depth], [end * (length / 2), front, 0]]], [end, 0, 0])),
    ...SIDES.map((end) => box("steel", [thick, front, thick], [end * (length / 2), 0, 0])),
  ];
}

function dugout() {
  const spec = PROPS.dugout;
  const [width, level, deep] = spec.seat;
  const seats = spread(Math.floor((spec.length - spec.seatGap) / spec.seatGap), spec.length - spec.seatGap * 1.5);
  const seat = paintKey(spec.seatColor);
  return [
    ...dugoutShell(spec),
    box("steel", [spec.length - spec.frameInset, level - spec.seatPan, deep * spec.frameShare], [0, 0, -spec.depth / 2]),
    ...seats.map((x) => box(seat, [width, spec.seatPan, deep], [x, level - spec.seatPan, -spec.depth / 2])),
    ...seats.map((x) => box(seat, [width, spec.seatBack[0], spec.seatBack[1]], [x, level, -spec.depth / 2 - deep / 2])),
  ];
}

function judges() {
  const { length, tiers, tread, riser, rail, bar, color } = PROPS.judges;
  const depth = tiers * tread;
  const top = tiers * riser;
  const rails = (y0, y1, z0, z1, x) => [box("white", [bar, rail, bar], [x, y0, z0]), beam("white", [x, y0 + rail, z0], [x, y1 + rail, z1], [bar, bar])];
  return [
    ...Array.from({ length: tiers }, (_, index) => box(paintKey(color), [length, riser * (index + 1), tread], [0, 0, -tread * (index + 0.5)])),
    box("white", [length, bar, bar], [0, top + rail, -depth + bar]),
    ...SIDES.map((end) => box("white", [bar, rail, bar], [end * (length / 2 - bar), top, -depth + bar])),
    ...SIDES.flatMap((end) => rails(riser, top, -tread / 2, -depth + bar, end * (length / 2 - bar))),
  ];
}

function cartFrame({ length, width, deck, wheel, handle, inset, tube, plate: thick, tyre }) {
  const [x0, z0] = [length / 2 - inset, width / 2 - inset];
  const bar = (from, to) => beam("steel", from, to, [tube, tube]);
  return [
    box("steel", [length, thick, width - inset], [0, deck - thick, 0]),
    ...SIDES.flatMap((sx) => SIDES.map((sz) => disc("rubber", wheel, tyre, [sx * x0, wheel, sz * z0], 12))),
    ...SIDES.map((sz) => bar([-length / 2, deck, sz * z0], [-length / 2 - inset, handle, sz * z0])),
    bar([-length / 2 - inset, handle, -z0], [-length / 2 - inset, handle, z0]),
  ];
}

function hurdleCart() {
  const spec = PROPS.hurdleCart;
  const { length, width, deck, hurdles, hurdleHeight, board, inset, tube } = spec;
  return [
    ...cartFrame(spec),
    ...spread(hurdles, length - inset * 2).flatMap((x) => [
      ...SIDES.map((sz) => box("steel", [tube, hurdleHeight, tube], [x, deck, sz * (width / 2 - inset / 2)])),
      box("white", [board[0], board[1], width - inset], [x, deck + hurdleHeight - board[1], 0]),
    ]),
  ];
}

function blockRack() {
  const { length, depth, height, shelves, perShelf, tube, shelf, margin, rail, pedal } = PROPS.blockRack;
  const blocks = (level) => spread(perShelf, length - margin * 2).flatMap((x) => [box("steel", [rail[0], rail[1], depth - rail[0]], [x, level + shelf, 0]), box("frameRed", pedal, [x, level + shelf + rail[1], pedal[2] / 2])]);
  return [
    ...SIDES.flatMap((sx) => SIDES.map((sz) => box("steel", [tube, height, tube], [sx * (length / 2), 0, sz * (depth / 2)]))),
    ...shelves.map((level) => box("steel", [length, shelf, depth], [0, level, 0])),
    ...shelves.flatMap(blocks),
  ];
}

function bin() {
  const { radius, height, lid, color, lidColor, taper } = PROPS.bin;
  return [post(paintKey(color), radius * taper[0], height - lid, [0, 0, 0], 16, radius), post(paintKey(lidColor), radius * taper[1], lid, [0, height - lid, 0], 16, radius * taper[2])];
}

function fountain() {
  const { body, basin, spout } = PROPS.fountain;
  return [box("concrete", body, [0, 0, 0]), box("steel", basin, [0, body[1], 0]), post("steel", spout[0], spout[1], [0, body[1] + basin[1], -basin[2] / 4], 8)];
}

function sign(item) {
  const { width, height, panel, bottom, post: thick, depth, panelColor } = PROPS.sign;
  const top = bottom + panel + height;
  return [
    ...SIDES.map((end) => post("steel", thick, top, [end * (width / 2 - thick), 0, -depth], 8)),
    box(paintKey(panelColor), [width, panel + height, depth], [0, bottom, 0]),
    plate(`${TITLE}${item.text}`, [width, height], [0, bottom + panel + height / 2, depth / 2 + 0.005]),
  ];
}

const pitchGoal = () => kitPieces({ kind: "goal" });

function finishPost() {
  const { radius, height, bands, band, bandGrow } = PROPS.finishPost;
  return [post("white", radius, height, [0, 0, 0], 12), ...bands.map((y) => post("hurdleBlack", radius * bandGrow, band, [0, y - band / 2, 0], 12))];
}

const MAKERS = Object.freeze({ pitchGoal, finishPost, cage, cornerFlag, dugout, judges, hurdleCart, blockRack, bin, fountain, sign });

export function propPieces(item) {
  if (!Object.hasOwn(MAKERS, item.kind)) throw new Error(`場地小物裡沒有「${item.kind}」這一種`);
  return MAKERS[item.kind](item);
}
