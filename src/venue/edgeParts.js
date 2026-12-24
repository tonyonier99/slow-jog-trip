import { beam, box, plate, posed } from "../city/landmarkParts.js";
import { segmentsOf } from "../city/planMath.js";
import { PALISADE, RAILING, STAND_BACK, STONE_WALL, WALK } from "./edgeConfig.js";
import { standBackPieces } from "./standBackCounty.js";
import { roofUnder } from "./standRoofCounty.js";
import { fencePanels, roadWallPieces } from "./roadWall.js";
import { ROAD_WALL } from "./roadWallConfig.js";
import { letteringKey } from "./venueMaterials.js";
import { ROAD_TEXT, ROAD_TEXT_LOOK } from "./streetPaintConfig.js";
import { islandKerbPieces, lampFootPieces } from "./minquanMedian.js";
import { dormShedPieces, yardStepPieces } from "./minquanFar.js";
import { standEndPieces } from "./standEnd.js";
import { QUALITY } from "../quality.js";
import { yardWallPieces } from "./yardWalls.js";
import { insideRing, pointsAlong } from "../city/planMath.js";

const GROUND_TILT = -Math.PI / 2;

function roadTextPieces(venueId) {
  if (QUALITY.id === "low") return [];
  const { size, aspect, ink, lift } = ROAD_TEXT_LOOK;
  return (ROAD_TEXT[venueId] ?? []).map(({ text, at: [x, z], yaw, size: own, pen }) => plate(letteringKey({ text, ground: null, ink, aspect, upright: true, matte: true, ...pen }), own ?? size, [x, lift, z], yaw, GROUND_TILT));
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

export const palisadeFoot = (palisade) => (palisade.roadWall ? ROAD_WALL.height : PALISADE.curb[1]);

function plainPalisade(palisade) {
  const { from, to, posts, height } = palisade;
  const { curb, post, rail, railLifts, frame } = PALISADE;
  const yaw = yawOf(from, to);
  const foot = palisadeFoot(palisade);
  const lifts = railLifts.map((lift) => (lift / PALISADE.height) * height);
  return [
    beam("concrete", [from[0], curb[1] / 2, from[1]], [to[0], curb[1] / 2, to[1]], [curb[0], curb[1]]),
    ...posts.map(([x, z]) => posed(box(frame, [post, height, post], [0, 0, 0]), { yaw, at: [x, foot, z] })),
    ...lifts.map((lift) => beam(frame, [from[0], foot + lift, from[1]], [to[0], foot + lift, to[1]], [rail, rail])),
  ];
}

const palisadeFrame = (palisade) => (palisade.roadWall ? [...roadWallPieces(palisade), ...fencePanels(palisade)] : plainPalisade(palisade));

function kerbPieces(line, { width, height } = WALK.kerb) {
  return segmentsOf(line).map(([a, b]) => beam("concrete", [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [width, height]));
}

const KERB_STEP = 0.5;
function gappedKerb(line, gaps, size = WALK.kerb) {
  if (gaps.length === 0) return kerbPieces(line, size);
  const open = ([x, z]) => gaps.some(({ ring }) => insideRing(x, z, ring));
  const crosses = (from, to) => pointsAlong([from, to], KERB_STEP).some(open);
  return segmentsOf(line).flatMap(([from, to]) => (crosses(from, to) ? segmentsOf([...pointsAlong([from, to], KERB_STEP), to]).filter(([a, b]) => !open(a) && !open(b)).flatMap((pair) => kerbPieces(pair, size)) : kerbPieces([from, to], size)));
}

const FLAT = -Math.PI / 2;

function grateBars({ size, thick, lift, bars }) {
  if (!bars) return [];
  const top = lift + thick + bars.rise;
  const inner = size[0] - bars.rim * 2;
  const step = inner / bars.count;
  const slats = Array.from({ length: bars.count }, (_, index) => plate(bars.metal, [bars.width, size[1] - bars.rim * 2], [-inner / 2 + step * (index + 0.5), top, 0], 0, FLAT));
  const rims = [1, -1].map((side) => plate(bars.metal, [size[0], bars.rim], [0, top, side * (size[1] - bars.rim) / 2], 0, FLAT));
  return [...slats, ...rims];
}

function gratePieces(grates) {
  const { size, thick, lift, bars } = WALK.grate;
  const partsOf = (wide) => {
    const spec = wide ? { ...WALK.grate, size: [wide, size[1]], bars: bars ? { ...bars, metal: bars.wideMetal, count: Math.round((bars.count * wide) / size[0]) } : bars } : WALK.grate;
    return [box("archDark", [spec.size[0], thick, size[1]], [0, lift, 0]), ...grateBars(spec)];
  };
  const kinds = new Map([...new Set(grates.map(({ wide }) => wide ?? null))].map((wide) => [wide, partsOf(wide)]));
  return grates.flatMap(({ x, z, yaw, wide = null }) => kinds.get(wide).map((part) => posed(part, { yaw, at: [x, 0, z] })));
}

function vergePieces({ line: [a, b], depth }) {
  const { height, rim } = STAND_BACK.planter;
  return [
    beam("concrete", [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [depth, height]),
    beam("archDark", [a[0], height, a[1]], [b[0], height, b[1]], [depth - rim * 2, rim / 4]),
  ];
}

export function edgePieces(edge, venueId) {
  if (!edge) return roadTextPieces(venueId);
  return [
    ...roadTextPieces(venueId),
    ...edge.rails.flatMap(railRun),
    ...(edge.palisade ? palisadeFrame(edge.palisade) : []),
    ...edge.stoneWalls.flatMap(stoneWallPieces),
    ...edge.yardWalls.flatMap(yardWallPieces),
    ...(edge.walk ? [...gappedKerb(edge.walk.kerb, edge.kerbGaps), ...islandKerbPieces(edge.walk.medianKerbs, edge.walk.medianStone), ...lampFootPieces(edge.walk.lampFoot), ...standEndPieces(), ...yardStepPieces(), ...dormShedPieces(), ...edge.walk.verges.flatMap(vergePieces)] : []),
    ...edge.sideWalks.flatMap((side) => [...kerbPieces(side.kerb), ...gratePieces(side.grates)]),
    ...(edge.stand ? standBackPieces(edge.stand, roofUnder).map((item) => posed(item, { yaw: edge.stand.yaw, at: [edge.stand.x, 0, edge.stand.z] })) : []),
  ];
}
