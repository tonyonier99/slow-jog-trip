import { beam, box, posed, post } from "../city/landmarkParts.js";
import { PARK_BOARD as BOARD } from "./parkLawnConfig.js";

function cellPieces(front) {
  const { cols, rows, size: [w, h], gap, low, material } = BOARD.cells;
  return Array.from({ length: cols * rows }, (_, index) => {
    const [col, row] = [index % cols, Math.floor(index / cols)];
    return box(material, [w, h, BOARD.proud], [(col - (cols - 1) / 2) * (w + gap), BOARD.face.foot + low + row * (h + gap), front]);
  });
}

function markPieces(front) {
  const { half, high, low, bar, material } = BOARD.mark;
  const foot = BOARD.face.foot + low;
  const corners = [[-half, foot], [half, foot], [0, foot + high]];
  return corners.map(([x, y], index) => {
    const [nextX, nextY] = corners[(index + 1) % corners.length];
    return beam(material, [x, y, front], [nextX, nextY, front], [bar, bar]);
  });
}

export function parkBoardPieces() {
  const { at, yaw, post: pole, face } = BOARD;
  const [w, h, d] = face.size;
  const front = d / 2 + BOARD.proud / 2;
  const local = [
    post(pole.material, pole.radius, pole.high, [0, 0, 0], pole.sides),
    box(face.material, [w, h - face.cap.high, d], [0, face.foot, 0]),
    box(face.cap.material, [w, face.cap.high, d], [0, face.foot + h - face.cap.high, 0]),
    ...cellPieces(front), ...markPieces(front),
  ];
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

export const parkBoardStop = () => ({ x: BOARD.at[0], z: BOARD.at[1], radius: BOARD.stop });
