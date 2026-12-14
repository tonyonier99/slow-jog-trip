import { beam, box, plate } from "../city/landmarkParts.js";
import { GATE, RACK, SHED } from "./perimeterConfig.js";
import { STANDS } from "./venueKitConfig.js";
import { paintKey, TITLE } from "./venueMaterials.js";

const SIDES = Object.freeze([-1, 1]);
const HALF_TURN = Math.PI;
const FACE_GAP = 0.004;

function titleBoard(text, height, [x, y, z], board, width = height * STANDS.title.aspect) {
  return [
    box(paintKey(GATE.lintelColor), [width + board, height + board, board], [x, y - (height + board) / 2, z]),
    plate(`${TITLE}${text}`, [width, height], [x, y, z + board / 2 + FACE_GAP], 0),
    plate(`${TITLE}${text}`, [width, height], [x, y, z - board / 2 - FACE_GAP], HALF_TURN),
  ];
}

export function gatePieces(gate) {
  const { pillar, cap, lintel, sign } = GATE;
  const half = gate.width / 2 + pillar[0] / 2;
  return [
    ...SIDES.flatMap((side) => [box(paintKey(GATE.pillarColor), pillar, [side * half, 0, 0]), box(paintKey(GATE.capColor), cap, [side * half, pillar[1], 0])]),
    box(paintKey(GATE.lintelColor), [half * 2 + pillar[0], lintel.size[1], lintel.size[0]], [0, lintel.height - lintel.size[1] / 2, 0]),
    ...titleBoard(gate.title, sign.height, [0, sign.lift, 0], sign.board),
  ];
}

function shutterPieces(front) {
  const { at, width, height, ribEvery, rib, proud, box: housing, guide } = SHED.shutter;
  const ribs = Math.floor(height / ribEvery);
  return [
    box(paintKey(SHED.shutterColor), [width, height, proud], [at, 0, front - proud / 2]),
    ...Array.from({ length: ribs }, (_, index) => box(paintKey(SHED.ribColor), [width, rib, proud], [at, (index + 0.5) * ribEvery, front - proud * 1.5])),
    box(paintKey(SHED.boxColor), [width + guide * 2, housing[1], housing[0]], [at, height, front - housing[0] / 2]),
    ...SIDES.map((side) => box(paintKey(SHED.boxColor), [guide, height, guide], [at + side * (width / 2 + guide / 2), 0, front - guide / 2])),
  ];
}

export function shedPieces() {
  const [width, height, depth] = SHED.size;
  const { plinth, eave, door, sign } = SHED;
  const front = -depth / 2;
  const roof = [width + eave.side * 2, eave.thick, depth + eave.front + eave.back];
  const roofZ = (eave.back - eave.front) / 2;
  return [
    box(paintKey(SHED.plinthColor), [width + plinth.grow * 2, plinth.height, depth + plinth.grow * 2], [0, 0, 0]),
    box(paintKey(SHED.wallColor), [width, height, depth], [0, 0, 0]),
    box(paintKey(SHED.roofColor), roof, [0, height, roofZ]),
    box(paintKey(SHED.roofColor), [roof[0], eave.fascia, eave.thick], [0, height + eave.thick - eave.fascia, roofZ - roof[2] / 2 + eave.thick / 2]),
    ...shutterPieces(front),
    box(paintKey(SHED.doorColor), [door.width, door.height, door.thick], [door.at, 0, front - door.thick / 2]),
    plate(`${TITLE}${SHED.title}`, [sign.width, sign.height], [sign.at, sign.lift, front - FACE_GAP], HALF_TURN),
  ];
}

export function rackPieces(slots) {
  const { slot, hoop, rail } = RACK;
  const length = (slots - 1) * slot;
  const hoops = Array.from({ length: slots }, (_, index) => -length / 2 + index * slot);
  return [
    ...SIDES.map((side) => box("steel", [length + slot / 2, rail, rail], [0, 0, (side * hoop.depth) / 2])),
    ...hoops.flatMap((x) => [
      ...SIDES.map((side) => box("steel", [hoop.tube, hoop.height, hoop.tube], [x, 0, (side * hoop.depth) / 2])),
      box("steel", [hoop.tube, hoop.tube, hoop.depth + hoop.tube], [x, hoop.height - hoop.tube, 0]),
    ]),
  ];
}
