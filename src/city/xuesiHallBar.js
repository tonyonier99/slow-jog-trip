// 規則見 docs/技術規範.md 第 9 節第 185 條：學思樓主樓（南面帶窗、東端樓梯塔、北面陽台、西北梯塔）；數字在 xuesiHallConfig.js。
import { XUESI_COLORS, XUESI_HALL } from "./xuesiHallConfig.js";
import { box, colsFor, faceOf, floorAt, glazing, merge, onFace, pair, pane, railing, ribbon } from "./xuesiHallParts.js";

const H = XUESI_HALL;
const C = XUESI_COLORS;
const R = H.ribbon;
const lifted = (floor, [low, high]) => pair(floor + low, floor + high);
const curtain = (salt, tones = C.glass) => ({ pitch: R.pitch, bar: R.bar, transom: R.transom, tones, frame: C.frame, salt });

function body() {
  const { west, east, foot, roof, screen } = H.bar;
  return {
    boxes: [
      box(west.x, pair(foot, roof), west.z, C.wall),
      box(east.x, pair(foot, roof), east.z, C.wall),
      box(screen.x, screen.y, screen.z, C.parapet),
      ...H.roofBits.map(({ x, y, z }) => box(x, y, z, C.wallShade)),
    ],
    quads: [west, east].map(({ x, z }) => ({ points: [[x[0], roof + 0.03, z[0]], [x[1], roof + 0.03, z[0]], [x[1], roof + 0.03, z[1]], [x[0], roof + 0.03, z[1]]], normal: [0, 1, 0], color: C.roof })),
  };
}

function southStorey(level) {
  const { span, front, glass, corner, back } = H.bar.south;
  const floor = floorAt(level);
  const band = pair(floor, floor + R.high);
  const south = faceOf("z", glass, 1);
  const east = faceOf("x", H.bar.east.x[1], 1);
  const open = pair(floor + R.high, floor + H.floor.storey);
  const strip = lifted(floor + R.high, [0, R.planter[1]]);
  const blade = lifted(floor + R.blade.up, [0, R.blade.thick]);
  return {
    boxes: [
      box(pair(span[0], corner), band, pair(H.bar.west.z[1], front), C.band),
      box(pair(span[1], corner), band, pair(back, H.bar.west.z[1]), C.band),
      box(pair(span[0], corner - R.planter[0]), strip, pair(front - R.planter[0] - 0.06, front - R.planter[0]), C.planter),
      box(pair(span[0], corner + R.blade.reach), blade, pair(glass, front + R.blade.reach), C.blade),
    ],
    quads: [...glazing(south, span, open, curtain(level)), ...glazing(east, pair(back, H.bar.west.z[1]), open, curtain(level + 40))],
  };
}

const roofBand = () => {
  const { span, front, corner, back } = H.bar.south;
  const y = pair(floorAt(H.bar.levels.length), H.bar.roof);
  return { boxes: [box(pair(span[0], corner), y, pair(H.bar.west.z[1], front), C.band), box(pair(span[1], corner), y, pair(back, H.bar.west.z[1]), C.band)] };
};

function underBar() {
  const { line, piers, lintel, pier, shutters, stripe, proud } = H.under;
  const top = floorAt(0);
  const back = line.map(([x]) => pair(x, H.bar.west.z[1] - 1));
  const front = line.map(([x, z]) => pair(x, z + proud));
  return {
    boxes: piers.map(([x, z]) => box(pair(x - pier / 2, x + pier / 2), pair(0, top), pair(H.bar.west.z[1], z), C.pier)),
    quads: [
      ...ribbon(line, back, pair(0, top - lintel), C.podium),
      ...ribbon(line, back, pair(top - lintel, top), C.wallShade),
      ...shutters.flatMap((y) => ribbon(front, line, pair(y, y + stripe), C.shutter)),
    ],
  };
}

function endTower() {
  const { x, z, top, south, hood, slab, post, fin, lines } = H.endTower;
  const wall = faceOf("x", x[1], 1);
  const floors = H.bar.levels.map(floorAt);
  const half = post.size / 2;
  return {
    boxes: [
      box(x, pair(0, top), z, C.wall),
      box(x, pair(hood, top), pair(z[1], south), C.wall),
      ...floors.map((floor) => box(x, lifted(floor, slab), pair(z[1], south), C.band)),
      box(pair(post.x - half, post.x + half), pair(0, hood), pair(post.z - half, post.z + half), C.pier),
      box(fin.x, pair(0, hood), fin.z, C.pier),
      box(pair(H.bar.west.x[1], x[1]), pair(H.bar.roof, top), pair(z[0], z[0] + 3.5), C.wall),
    ],
    quads: [...floors, floorAt(floors.length)].map((floor) => pane(wall, z, pair(floor - lines.thick, floor), lines.proud, C.wallShade)),
  };
}

function towerNorthWindows() {
  const { z, window } = H.endTower;
  const north = faceOf("z", z[0], -1);
  return { quads: H.bar.levels.flatMap((level) => glazing(north, window.span, lifted(floorAt(level), window.y), { ...curtain(level + 80, C.northGlass), pitch: 1.6, transom: 0 })) };
}

function northBays() {
  const { bay, first, outline } = H.north;
  const last = outline[outline.length - 1][0];
  return Array.from({ length: colsFor([last, first], bay) }, (_, index) => first - bay * index).filter((x) => x - H.north.window.width > last);
}

function northStorey(level) {
  const { outline, inner, slab, window, wall } = H.north;
  const floor = floorAt(level);
  const back = outline.map(([x]) => pair(x, inner));
  const north = faceOf("z", wall + 0.22, -1);
  return {
    quads: [
      ...ribbon(outline, back, pair(floor, floor + slab), C.northBand, C.soffit),
      ...northBays().flatMap((x) => glazing(north, pair(x - window.width, x), lifted(floor, window.y), { ...curtain(level + x, C.northGlass), pitch: window.pitch })),
    ],
  };
}

function northExtras(level) {
  const { outline, slab, cooler, wall } = H.north;
  const base = floorAt(level) + slab;
  const [wide, high, deep] = cooler.size;
  const units = northBays().map((x) => box(pair(x - cooler.shift - wide / 2, x - cooler.shift + wide / 2), pair(base, base + high), pair(wall - 0.3 - deep, wall - 0.3), C.cooler));
  return merge(railing(outline, base, C.rail), { boxes: units });
}

function stairTower() {
  const { x, z, top, windows, y, stair, line, ground } = H.stairTower;
  const north = faceOf("z", z[0], -1);
  const floors = H.bar.levels.map(floorAt);
  const spot = (span, rows, salt) => glazing(north, span, rows, { ...curtain(salt, C.skyGlass), pitch: 0.8, transom: 0.6 });
  return {
    boxes: [box(x, pair(0, top), z, C.wall), box(pair(x[0], x[0] + 0.4), pair(0, top), H.bar.west.z, C.wall)],
    quads: [
      ...floors.map((floor) => pane(north, x, pair(floor - line.thick, floor), line.proud - 0.01, C.northShade)),
      ...[ground - y[0], ...floors].flatMap((floor, row) => windows.flatMap((span) => spot(span, lifted(floor, y), row))),
      ...floors.flatMap((floor, row) => [...spot(stair.span, lifted(floor, stair.y), row + 20), pane(north, stair.span, lifted(floor, stair.slot), 0.04, C.recess)]),
    ],
  };
}

// 見 docs/技術規範.md 第 9 節第 185 條「北面」。
const northWalls = () => {
  const { x, z, top } = H.stairTower;
  const back = faceOf("z", H.north.wall + 0.22, -1);
  const roof = pair(floorAt(0), H.bar.roof);
  return { quads: [pane(back, pair(x[1], H.bar.west.x[1]), roof, 0, C.northWall), pane(faceOf("z", z[0], -1), x, pair(0, top), 0.01, C.northWall), pane(faceOf("z", H.endTower.z[0], -1), pair(H.bar.west.x[1], H.endTower.x[1]), roof, 0.01, C.northWall)] };
};

export const barMass = () => merge(body(), northWalls(), ...H.bar.levels.map(southStorey), roofBand(), underBar(), endTower(), towerNorthWindows(), ...H.north.levels.map(northStorey), stairTower());
export const barExtras = () => merge(...H.north.levels.map(northExtras), { boxes: [onFace(faceOf("x", H.endTower.x[1], 1), H.endTower.z, pair(H.endTower.top, H.endTower.top + 0.12), pair(-3.6, 0.06), C.coping)] });
