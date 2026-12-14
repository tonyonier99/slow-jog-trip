import { GOTHIC_SHAPES } from "./landmarkGothicConfig.js";
import { arcade, lancet, portal, rose } from "./landmarkGothicOpenings.js";
import { gableRoof, parapet, pinnacle, placed, strings } from "./landmarkGothicKit.js";
import { box } from "./landmarkParts.js";

const F = GOTHIC_SHAPES.front;
const QUARTER_TURN = Math.PI / 2;

function buttress(x) {
  const steps = F.buttress.steps;
  return steps.flatMap((step, index) => {
    const floor = index === 0 ? 0 : steps[index - 1].top;
    const next = steps[index + 1];
    const ledge = next ? F.face + next.proj + (step.proj - next.proj) / 2 : F.face + step.proj / 2;
    return [
      box("sandstone", [step.width, step.top - floor, F.face + step.proj - F.wall], [x, floor, (F.wall + F.face + step.proj) / 2]),
      ...pinnacle("carve", [x, step.top, ledge], F.buttress.pinnacle),
    ];
  });
}

function bands() {
  const width = F.right - F.left;
  const middle = (F.left + F.right) / 2;
  return F.galleries.map(({ y, height, proj }) => box("carve", [width, height, proj], [middle, y, F.wall + proj / 2]));
}

function apostles() {
  const { y, height, spans, count } = F.apostles;
  return spans.flatMap(([from, to], index) => placed(arcade({ from, to, height, count: count[index] }), 0, [0, y, F.wall]));
}

function platform() {
  const width = F.right - F.left;
  const depth = F.wall - F.back;
  const middle = (F.left + F.right) / 2;
  const centre = (F.wall + F.back) / 2;
  return [
    ...placed(parapet("carve", width), 0, [middle, F.height, F.wall]),
    ...placed(parapet("carve", width), 0, [middle, F.height, F.back]),
    ...placed(parapet("carve", depth), QUARTER_TURN, [F.left, F.height, centre]),
    ...placed(parapet("carve", depth), QUARTER_TURN, [F.right, F.height, centre]),
  ];
}

function watchHouse() {
  const { x, z, size, rise } = F.house;
  return [box("sandstone", size, [x, F.height, z]), gableRoof("slate", [size[0], size[2]], rise, [x, F.height + size[1], z])];
}

function sideDetail(side) {
  const x = side < 0 ? F.left : F.right;
  const along = side < 0 ? [F.back, F.wall] : [-F.wall, -F.back];
  const length = F.wall - F.back;
  const middle = (along[0] + along[1]) / 2;
  const items = [
    ...F.galleries.map(({ y, height, proj }) => box("carve", [length, height, proj], [middle, y, proj / 2])),
    ...F.sideHarp.flatMap(([bottom, top]) => strings("carve", along, [bottom, top], F.harp.spacing, F.harp.proud)),
  ];
  return placed(items, side * QUARTER_TURN, [x, 0, 0]);
}

function sideWindows() {
  return F.sideWindows.flatMap(({ z, y, ...window }) => [
    ...placed(lancet(window), -QUARTER_TURN, [F.left, y, z]),
    ...placed(lancet(window), QUARTER_TURN, [F.right, y, z]),
  ]);
}

function block([x0, x1], [z0, z1], [y0, y1]) {
  return box("sandstone", [x1 - x0, y1 - y0, z1 - z0], [(x0 + x1) / 2, y0, (z0 + z1) / 2]);
}

function mass() {
  const { x: [x0, x1], z: [z0, z1], top } = F.porch;
  return [
    block([x1, F.right], [F.back, F.wall], [0, F.height]),
    block([x0, x1], [F.back, z0], [0, F.height]),
    block([x0, x1], [z1, F.wall], [0, F.height]),
    block([x0, x1], [z0, z1], [top, F.height]),
  ];
}

export function westFront() {
  return [
    ...mass(),
    ...F.buttress.at.flatMap(buttress),
    ...bands(),
    ...apostles(),
    ...F.portals.flatMap(({ x, ...shape }) => placed(portal(shape), 0, [x, 0, F.wall])),
    ...placed(rose(F.rose), 0, [F.rose.x, F.rose.y, F.wall]),
    ...F.windows.flatMap(({ x, y, ...window }) => placed(lancet(window), 0, [x, y, F.wall])),
    ...sideWindows(),
    ...sideDetail(-1),
    ...sideDetail(1),
    ...F.harp.spans.flatMap(({ from, to, bottom, top }) => strings("carve", [from, to], [bottom, top], F.harp.spacing, F.wall + F.harp.proud)),
    ...platform(),
    ...watchHouse(),
  ];
}
