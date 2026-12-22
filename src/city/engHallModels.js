// 規則見 docs/技術規範.md 第 9 節第 190 條：工學館全部零件、分塊外框（數字在 engHallConfig.js）。
import { ENG, ENG_COLORS } from "./engHallConfig.js";
import { block, faceOf, inside, quads, rangeOf, struts, tank, worldRing } from "./engHallParts.js";
import { hallWalls } from "./engHallWalls.js";
import { yardModels } from "./engHallYard.js";

const C = ENG_COLORS;
const { y: Y, out: OUT } = ENG;
const inset = ([a, b], by) => [a + by, b - by];

function cores() {
  return ENG.cores.flatMap(({ x, z, base, top }) => {
    const roof = base + (top ? Y.top : Y.band[1]);
    return [
      block(inset(x, -OUT.core), [base + Y.canopy[0] + 0.02, roof], inset(z, -OUT.core), C.core),
      block(inset(x, -0.1), [roof, roof + ENG.roofLift], inset(z, -0.1), C.roof),
    ];
  });
}

function blankWing() {
  const { x, z, y, groundX, pier, door, chimney } = ENG.blank;
  const face = faceOf("north", { x: 0, z: z[0] });
  const { frame } = door;
  const [d0, d1] = door.x;
  return [
    block(x, y, z, C.blank),
    block([x[0] - 0.1, x[1]], [y[1], y[1] + ENG.roofLift], [z[0] - 0.1, z[1]], C.pier),
    block([groundX, x[1]], [0, y[0]], [z[0] + 0.25, z[1]], C.blankBase),
    block(pier.x, [0, y[1]], pier.z, C.pier),
    quads([
      face.pane([d0, d1], door.y, -0.2, C.door),
      ...face.fin([d0 - frame, d0], [0, door.y[1] + frame], [-0.25, -0.08], C.planterTop),
      ...face.fin([d1, d1 + frame], [0, door.y[1] + frame], [-0.25, -0.08], C.planterTop),
      ...face.ledge([d0 - frame, d1 + frame], [door.y[1], door.y[1] + frame], [-0.25, -0.08], C.planterTop),
    ]),
    block(chimney.x, [y[1], chimney.top], chimney.z, C.blankBase, { fullOnly: true }),
  ];
}

// 地勢高的那幾翼（北翼東段、東翼）一樓地板高 1.35 公尺：樓前是一道矮台基。
function plinths() {
  const { out, thick } = ENG.plinth;
  return ENG.walls.filter(({ base }) => base).flatMap((wall) => {
    const face = faceOf(wall.side, wall);
    const { gaps = [], bays, bay, base, grow } = wall;
    const full = [grow[0] ? -out : 0, bays * bay + (grow[1] ? out : 0)];
    const runs = gaps.length ? [[full[0], gaps[0] * bay], [(gaps[0] + 1) * bay, full[1]]] : [full];
    return [quads([
      ...runs.map((run) => face.pane(run, [0, base - thick], 0, C.base)),
      ...runs.flatMap((run) => face.ledge(run, [base - thick, base], [OUT.ground, out], C.planterTop)),
      face.cheek(full[0], [0, base], [OUT.ground, 0], C.base, -1),
      face.cheek(full[1], [0, base], [OUT.ground, 0], C.base, 1),
    ])];
  });
}

function eastEntry() {
  const { z: [z0, z1], floor, landing, stairs: { count, run }, head } = ENG.eastEntry;
  const face = faceOf("east", { x: ENG.walls[4].x, z: 0 });
  const rise = floor / count;
  const middle = (z0 + z1) / 2;
  const doors = [[z0 + 0.5, middle - 0.05], [middle + 0.05, z1 - 0.5]];
  const wallX = ENG.walls[4].x;
  const [near, far] = [wallX + landing, wallX + landing + run * count];
  const treads = rangeOf(count).map((index) => block([near + run * index, near + run * (index + 1)], [0, floor - rise * (index + 1) + 0.001], [z0, z1], C.planterTop));
  const beam = (z, from, to) => ({ from: inside(from[0], from[1], z), to: inside(to[0], to[1], z) });
  const rails = [z0 + 0.12, z1 - 0.12].flatMap((z) => [
    ...ENG.eastEntry.rails.map((high) => beam(z, [near, floor + high], [far, high])),
    beam(z, [near, floor], [near, floor + ENG.eastEntry.rails[1]]),
    beam(z, [far, 0], [far, ENG.eastEntry.rails[1]]),
  ]);
  return [
    block([wallX + OUT.ground, near], [0, floor], [z0, z1], C.planterTop),
    ...treads,
    quads([face.pane([z0, z1], [floor, floor + Y.canopy[0]], OUT.ground, C.dado), ...doors.map((span) => face.pane(span, [floor + 0.05, floor + 2.5], OUT.ground + 0.04, C.doorway)), ...doors.map(([a, b]) => face.pane([a + 0.12, b - 0.12], [floor + 0.35, head], OUT.ground + 0.06, C.doorLight))]),
    struts(rails, ENG.bar, C.steel),
  ];
}

function southEntry() {
  const { x, out, fascia, head, post } = ENG.southEntry;
  const wall = ENG.walls[6];
  const face = faceOf("south", { x: 0, z: wall.z });
  const count = 6;
  const step = (x[1] - x[0]) / count;
  return [
    block(x, fascia, [wall.z + 0.3, wall.z + out], C.canopyDark),
    ...x.map((at, index) => block([at + (index ? -post : 0), at + (index ? 0 : post)], [0, fascia[0]], [wall.z + out - post - 0.1, wall.z + out - 0.1], C.post)),
    quads([
      face.pane(x, [0, Y.canopy[0]], OUT.ground, C.doorway),
      ...rangeOf(count).map((index) => face.pane([x[0] + step * index + 0.08, x[0] + step * (index + 1) - 0.08], [0.1, head], OUT.ground + 0.04, index % 2 ? C.doorLight : C.shop[1])),
      face.pane(x, [head, head + 0.1], OUT.ground + 0.06, C.frame),
    ]),
  ];
}

const roofBits = () => ENG.tanks.map(({ at, y }) => tank(at, y, Object.freeze([2.2, 1.5, 2.2]), C.metal, C.tankLeg));

export const ENG_MODELS = Object.freeze([
  ...cores(),
  block(ENG.stair.x, [3.1, ENG.stair.top], ENG.stair.z, C.core),
  ...hallWalls(),
  block(ENG.returnWall.x, [0, Y.canopy[0]], ENG.returnWall.z, C.dado),
  ...blankWing(),
  ...plinths(),
  ...eastEntry(),
  ...southEntry(),
  ...roofBits(),
  ...yardModels(),
]);

export const ENG_RINGS = Object.freeze(Object.fromEntries(Object.entries(ENG.rings).map(([key, points]) => [key, worldRing(points)])));
