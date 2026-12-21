import { beam, box, plate, posed } from "../city/landmarkParts.js";
import { segmentsOf } from "../city/planMath.js";
import { PALISADE, RAILING, STAND_BACK, STONE_WALL, WALK } from "./edgeConfig.js";
import { standBackPieces } from "./standBackCounty.js";
import { letteringKey } from "./venueMaterials.js";
import { ROAD_TEXT, ROAD_TEXT_LOOK } from "./streetPaintConfig.js";
import { QUALITY } from "../quality.js";

const GROUND_TILT = -Math.PI / 2;

function roadTextPieces(venueId) {
  if (QUALITY.id === "low") return [];
  const { size, aspect, ink, lift } = ROAD_TEXT_LOOK;
  return (ROAD_TEXT[venueId] ?? []).map(({ text, at: [x, z], yaw }) => plate(letteringKey({ text, ground: null, ink, aspect, upright: true, matte: true }), size, [x, lift, z], yaw, GROUND_TILT));
}

const yawOf = ([ax, az], [bx, bz]) => Math.atan2(-(bz - az), bx - ax);

function headingAt(points, index) {
  const [a, b] = index === 0 ? [points[0], points[1]] : [points[index - 1], points[index]];
  return yawOf(a, b);
}

function railRun({ points, lift, wall }) {
  const { post, rails, pipe } = RAILING;
  const base = wall ? segmentsOf(points).map(([a, b]) => beam("concrete", [a[0], wall[1] / 2, a[1]], [b[0], wall[1] / 2, b[1]], wall)) : [];
  const posts = points.map(([x, z], index) => posed(box("white", post, [0, 0, 0]), { yaw: headingAt(points, index), at: [x, lift, z] }));
  const pipes = segmentsOf(points).flatMap(([a, b]) => rails.map((height) => beam("steel", [a[0], lift + height, a[1]], [b[0], lift + height, b[1]], [pipe, pipe])));
  return [...base, ...posts, ...pipes];
}

function stoneWallPieces({ line, size }) {
  const { material, cap } = STONE_WALL;
  const walls = segmentsOf(line).flatMap(([a, b]) => [beam(material, [a[0], size[1] / 2, a[1]], [b[0], size[1] / 2, b[1]], size), beam("concrete", [a[0], size[1] + cap[1] / 2, a[1]], [b[0], size[1] + cap[1] / 2, b[1]], cap)]);
  return [...walls, ...wallPiers(line)];
}

function wallPiers(line) {
  const { material, pier } = STONE_WALL;
  if (!pier) return [];
  const [a, b] = [line[0], line[line.length - 1]];
  const yaw = yawOf(a, b);
  const [width, height] = pier.size;
  const [capWidth, capHeight] = pier.cap;
  return [a, b].flatMap(([x, z]) => [
    posed(box(material, [width, height, width], [0, 0, 0]), { yaw, at: [x, 0, z] }),
    posed(box("concrete", [capWidth, capHeight, capWidth], [0, 0, 0]), { yaw, at: [x, height, z] }),
  ]);
}

// 規則見 docs/技術規範.md 第 9 節第 108 條：palisade 設了 base 就先砌白色腰帶＋亂石牆＋壓頂，欄杆放在牆頂；沒設照舊。
export const palisadeFoot = (palisade) => (palisade.base ? palisade.base.band + palisade.base.stone + palisade.base.cap[1] : PALISADE.curb[1]);

// base.plainTo：見 docs/技術規範.md 第 9 節第 138 條。
function palisadeBase({ from, to }, { band, stone, depth, cap, plainTo = 0 }) {
  const run = (material, low, high, width, a = from, b = to) => beam(material, [a[0], (low + high) / 2, a[1]], [b[0], (low + high) / 2, b[1]], [width, high - low]);
  const split = [from[0] + (to[0] - from[0]) * plainTo, from[1] + (to[1] - from[1]) * plainTo];
  const stones = plainTo > 0 ? [run("concrete", band, band + stone, depth, from, split), run("rock", band, band + stone, depth, split, to)] : [run("rock", band, band + stone, depth)];
  return [run("whitewash", 0, band, depth), ...stones, run("concrete", band + stone, band + stone + cap[1], cap[0])];
}

function palisadeFrame(palisade) {
  const { from, to, posts, height } = palisade;
  const { curb, post, rail, railLifts, frame } = PALISADE;
  const yaw = yawOf(from, to);
  const foot = palisadeFoot(palisade);
  const lifts = railLifts.map((lift) => (lift / PALISADE.height) * height);
  return [
    ...(palisade.base ? palisadeBase(palisade, palisade.base) : [beam("concrete", [from[0], curb[1] / 2, from[1]], [to[0], curb[1] / 2, to[1]], [curb[0], curb[1]])]),
    ...posts.map(([x, z]) => posed(box(frame, [post, height, post], [0, 0, 0]), { yaw, at: [x, foot, z] })),
    ...lifts.map((lift) => beam(frame, [from[0], foot + lift, from[1]], [to[0], foot + lift, to[1]], [rail, rail])),
  ];
}

function kerbPieces(line) {
  const { width, height } = WALK.kerb;
  return segmentsOf(line).map(([a, b]) => beam("concrete", [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [width, height]));
}

function gratePieces(grates) {
  const { size, thick, lift } = WALK.grate;
  return grates.map(({ x, z, yaw }) => posed(box("archDark", [size[0], thick, size[1]], [0, lift, 0]), { yaw, at: [x, 0, z] }));
}

function vergePieces({ line: [a, b] }) {
  const { depth } = WALK.verge;
  const { height, rim } = STAND_BACK.planter;
  return [
    beam("concrete", [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [depth, height]),
    beam("archDark", [a[0], height, a[1]], [b[0], height, b[1]], [depth - rim * 2, rim / 4]),
  ];
}

export function edgePieces(edge, venueId) {
  if (!edge) return [];
  return [
    ...roadTextPieces(venueId),
    ...edge.rails.flatMap(railRun),
    ...(edge.palisade ? palisadeFrame(edge.palisade) : []),
    ...edge.stoneWalls.flatMap(stoneWallPieces),
    ...(edge.walk ? [...kerbPieces(edge.walk.kerb), ...edge.walk.medianKerbs.flatMap(kerbPieces), ...edge.walk.verges.flatMap(vergePieces)] : []),
    ...edge.sideWalks.flatMap((side) => [...kerbPieces(side.kerb), ...gratePieces(side.grates)]),
    ...(edge.stand ? standBackPieces(edge.stand).map((item) => posed(item, { yaw: edge.stand.yaw, at: [edge.stand.x, 0, edge.stand.z] })) : []),
  ];
}
