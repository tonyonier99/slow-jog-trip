import { beam } from "../city/landmarkParts.js";
import { PANES, TOWER } from "./xinyiBackConfig.js";
import { LOW, block, faceOn, reveal, shadedFlat, striped, stripedAround, sunkWindow } from "./xinyiBackKit.js";

// 規則見 docs/技術規範.md 第 9 節第 226 條「樓梯塔」。
const [X0, X1] = TOWER.x;
const [Z0, Z1] = TOWER.z;
const WHOLE = [0, X1 - X0];
const local = ([a, b]) => [a - X0, b - X0];

function boardWindow(face, [a, b], y, t) {
  const { share, out } = TOWER.board;
  const edge = a + (b - a) * share;
  return [
    face.pane("xyVoid", [edge, b], y, t - TOWER.reveal * 2),
    face.pane("xyBoard", [a, edge], y, t - TOWER.reveal + out),
    ...reveal(face, "xyStone", [a, b], y, [t - TOWER.reveal * 2, t]),
    face.pane("xySash", [edge - PANES.bar / 2, edge + PANES.bar / 2], y, t - TOWER.reveal + out * 1.5),
  ];
}

function barWindow(face, [a, b], y, t) {
  const { every, width, rails } = TOWER.bars;
  const count = Math.round((b - a) / every);
  const posts = Array.from({ length: count + 1 }, (_, index) => a + ((b - a) * index) / count);
  const levels = [y[0], (y[0] + y[1]) / 2, y[1]];
  return [
    face.pane("xyVoid", [a, b], y, t - TOWER.reveal * 2),
    ...reveal(face, "xyStone", [a, b], y, [t - TOWER.reveal * 2, t]),
    ...posts.map((s) => face.pane("xyBar", [s - width / 2, s + width / 2], y, t - 0.02)),
    ...levels.map((level) => face.pane("xyBar", [a - rails, b + rails], [level - rails / 2, level + rails / 2], t - 0.01)),
  ];
}

const KINDS = Object.freeze({
  glass: (face, hole, y, t) => sunkWindow(face, hole, y, { t, deep: TOWER.reveal, material: "xyStone" }),
  board: boardWindow,
  bars: barWindow,
});

function lowFloor(face, floor) {
  return [face.pane("xyStone", WHOLE, floor.y), ...TOWER.holes.map(local).map((hole) => face.pane("glassHotelDark", hole, floor.window, PANES.proud))];
}

// 一層：左右留牆墩，中間整條往內退，窗在退進去的那面牆上；上緣陰影就是照片裡窗上那道深色。
function floorPieces(face, floor) {
  if (LOW) return lowFloor(face, floor);
  const inner = [floor.pier, WHOLE[1] - floor.pier];
  const holes = TOWER.holes.map(local);
  const back = -TOWER.recess;
  return [
    ...striped(face, [0, floor.pier], floor.y),
    ...striped(face, [inner[1], WHOLE[1]], floor.y),
    ...stripedAround(face, inner, floor.y, holes, floor.window, { t: back, dirty: false }),
    ...reveal(face, "xyStoneShade", inner, floor.y, [back, 0]),
    ...holes.flatMap((hole) => KINDS[floor.kind](face, hole, floor.window, back)),
  ];
}

function sidePieces() {
  const { from, windows, width } = TOWER.sidePanes;
  const corners = [[X1, Z0], [X1, Z1], [X0, Z1], [X0, Z0]];
  return corners.slice(1).flatMap((to, index) => {
    const face = faceOn(corners[index], to);
    const hole = [(face.length - width) / 2, (face.length + width) / 2];
    const whole = [0, face.length];
    if (index !== from) return striped(face, whole, [0, TOWER.top]);
    return windows.flatMap((y) => [...stripedAround(face, whole, [TOWER.sidePanes.wallFrom, TOWER.top], [hole], y, {}), ...sunkWindow(face, hole, y, { deep: TOWER.reveal, material: "xyStone" })]);
  });
}

// 校內那面被信義樓擋住，只做屋頂以上。

function roofPieces() {
  const { size, material } = TOWER.cope;
  const corners = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
  const rims = corners.map((a, index) => [a, corners[(index + 1) % corners.length]]).map(([a, b]) => beam(material, [a[0], TOWER.top, a[1]], [b[0], TOWER.top, b[1]], size));
  return [faceOn([X0, Z0], [X1, Z0]).lid("xyGrey", WHOLE, TOWER.roof, [Z0 - Z1, 0], 1), ...(LOW ? [] : rims)];
}

export function towerPieces() {
  const face = faceOn([X0, Z0], [X1, Z0]);
  const { ledge, bands, floors, pipes, wires } = TOWER;
  const lip = block("xySlab", TOWER.x, ledge.y, [Z0 - ledge.out, Z0]);
  const solid = [...bands.flatMap((y) => striped(face, WHOLE, y)), ...floors.flatMap((floor) => floorPieces(face, floor)), ...sidePieces(), ...roofPieces(), lip];
  if (LOW) return solid;
  const lines = pipes.map(({ from, to, size }) => shadedFlat(beam("xyPipe", from, to, [size, size]), 1));
  return [...solid, ...lines, ...wires.map(({ from, to }) => beam("xyWire", from, to, [0.018, 0.018]))];
}
