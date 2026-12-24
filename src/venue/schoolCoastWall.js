import { beam, box, grid, metricGrid, piece, posed } from "../city/landmarkParts.js";
import { metricPlane } from "./chainLink.js";
import { SEAT_MOSAIC_ROWS } from "./seatMosaic.js";
import { ROAD_WALL } from "./roadWallConfig.js";
import { SCHOOL_FENCE } from "./schoolFrontConfig.js";
import { QUALITY } from "../quality.js";
import { COAST_PANEL, COAST_WAVE } from "./schoolCoastWallConfig.js";
import { shadedBy, weatherAt } from "./coastWeather.js";

const TURN = Math.PI * 2;
const LOW = QUALITY.id === "low";

function segmentFrame([a, b]) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dir = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const inside = [-dir[1], dir[0]];
  const at = (along, offset, y) => [a[0] + dir[0] * along + inside[0] * offset, y, a[1] + dir[1] * along + inside[1] * offset];
  return { length, dir, inside, at, yaw: Math.atan2(-dir[1], dir[0]) };
}

function steps(length, step) {
  const count = Math.max(1, Math.round(length / step));
  return Array.from({ length: count + 1 }, (_, index) => (length * index) / count);
}

function wavePieces(frame, look) {
  const { thick, mid, swing, period, color, dirt } = look;
  const { rows, step } = COAST_WAVE;
  const top = (along) => mid + swing * Math.sin((TURN * along) / period);
  const marks = steps(frame.length, step);
  const row = (offset, high) => marks.map((along) => frame.at(along, offset, high ? top(along) : 0));
  const [road, yard] = [-thick / 2, thick / 2];
  const roadSide = [-frame.inside[0], 0, -frame.inside[1]];
  const end = (along, sign) => metricGrid(color, [[frame.at(along, road, 0), frame.at(along, yard, 0)], [frame.at(along, road, top(along)), frame.at(along, yard, top(along))]], [frame.dir[0] * sign, 0, frame.dir[1] * sign]);
  const face = metricGrid(color, (LOW ? [0, 1] : rows).map((share) => marks.map((along) => frame.at(along, road, top(along) * share))), roadSide);
  const alongOf = (x, z) => (x - frame.at(0, 0, 0)[0]) * frame.dir[0] + (z - frame.at(0, 0, 0)[2]) * frame.dir[1];
  const worn = shadedBy(face, (x, y, z) => {
    const along = alongOf(x, z);
    return 1 - (1 - weatherAt(along, y, { top: top(along) })) * dirt;
  });
  return [
    LOW ? face : worn,
    metricGrid(color, [row(yard, false), row(yard, true)], [frame.inside[0], 0, frame.inside[1]]),
    metricGrid(color, [row(road, true), row(yard, true)], [0, 1, 0]),
    end(0, -1),
    end(frame.length, 1),
  ];
}

function mosaicPieces(frame, salt, { thick, mosaic }) {
  const { every, span, height, lift, proud, start = (every + span) / 2 } = mosaic;
  const count = Math.floor((frame.length - span) / every);
  const offset = -thick / 2 - proud;
  const [low, high] = [lift - height / 2, lift + height / 2];
  return Array.from({ length: Math.max(0, count) }, (_, index) => {
    const middle = every * index + start;
    const rowIndex = (salt + index) % SEAT_MOSAIC_ROWS;
    const [v0, v1] = [1 - (rowIndex + 1) / SEAT_MOSAIC_ROWS, 1 - rowIndex / SEAT_MOSAIC_ROWS];
    const points = [[frame.at(middle - span / 2, offset, low), frame.at(middle + span / 2, offset, low)], [frame.at(middle - span / 2, offset, high), frame.at(middle + span / 2, offset, high)]];
    return grid(ROAD_WALL.mosaic.material, points, [[[0, v0], [1, v0]], [[0, v1], [1, v1]]], [-frame.inside[0], 0, -frame.inside[1]]);
  });
}

const WAVE_LOOK = Object.freeze({ ...SCHOOL_FENCE.wave, color: COAST_WAVE.color, dirt: COAST_WAVE.dirt });
export const waveSegment = (segment, index, { wave = WAVE_LOOK } = {}) => {
  const frame = segmentFrame(segment);
  return [...wavePieces(frame, wave), ...mosaicPieces(frame, index * 3, wave)];
};

export function panelSegment([a, b]) {
  const { lift, height, thick, frame: rim } = SCHOOL_FENCE.panel;
  const { color, frameColor, rib } = COAST_PANEL;
  const { length, yaw } = segmentFrame([a, b]);
  const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const rail = (y) => beam(frameColor, [a[0], y, a[1]], [b[0], y, b[1]], [thick + rim / 2, rim]);
  const stile = (share) => posed(box(frameColor, [rim, height, thick + rim / 2], [0, 0, 0]), { yaw, at: [a[0] + (b[0] - a[0]) * share, lift, a[1] + (b[1] - a[1]) * share] });
  const count = LOW ? 0 : Math.floor(length / rib.every);
  const seams = Array.from({ length: count }, (_, index) => posed(box("pipeGrey", [rib.width, height, thick + 0.012], [-length / 2 + (index + 0.5) * rib.every, 0, 0]), { yaw, at: [middle[0], lift, middle[1]] }));
  return [...seams, posed(box(color, [length, height, thick], [0, 0, 0]), { yaw, at: [middle[0], lift, middle[1]] }), ...[rim / 2, height * 0.42, height - rim / 2].map((y) => rail(lift + y)), ...[0.01, 0.5, 0.99].map(stile)];
}

function barPiers(frame) {
  const { every, size, foot, cap, material } = SCHOOL_FENCE.lowBars.pier;
  return steps(frame.length, every).map((along) => frame.at(along, 0, 0)).flatMap((at) => [
    box(material, size, [0, 0, 0]),
    box(material, foot, [0, 0, 0]),
    box(material, [size[0] + cap[0] * 2, cap[1], size[2] + cap[0] * 2], [0, size[1], 0]),
  ].map((item) => posed(item, { yaw: frame.yaw, at })));
}

export function lowBarsSegment([a, b], _index, { piers = false, low = SCHOOL_FENCE.lowBars } = {}) {
  const { curb, height, post, rail, postEvery, frame: paint = "white", bars = "bars" } = low;
  const frame = segmentFrame([a, b]);
  const top = curb[1] + height;
  const panel = metricPlane(frame.length, height - rail).rotateY(frame.yaw).translate((a[0] + b[0]) / 2, curb[1] + (height - rail) / 2, (a[1] + b[1]) / 2);
  const posts = steps(frame.length, postEvery).map((along) => frame.at(along, 0, curb[1]));
  return [
    beam("concrete", [a[0], curb[1] / 2, a[1]], [b[0], curb[1] / 2, b[1]], curb),
    piece(bars, panel),
    beam(paint, [a[0], top - rail / 2, a[1]], [b[0], top - rail / 2, b[1]], [rail, rail]),
    ...posts.map((at) => posed(box(paint, [post, height, post], [0, 0, 0]), { yaw: frame.yaw, at })),
    ...(piers ? barPiers(frame) : []),
  ];
}

export function bermPieces({ from, to, offset: [near, far], rise: [low, high], color }) {
  const frame = segmentFrame([from, to]);
  const out = [-frame.inside[0], 0, -frame.inside[1]];
  const end = (along, sign) => metricGrid(color, [[frame.at(along, near, 0), frame.at(along, far, 0)], [frame.at(along, near, low), frame.at(along, far, high)]], [frame.dir[0] * sign, 0, frame.dir[1] * sign]);
  return [
    metricGrid(color, [[frame.at(0, near, low), frame.at(frame.length, near, low)], [frame.at(0, far, high), frame.at(frame.length, far, high)]], [out[0], 1, out[2]]),
    metricGrid(color, [[frame.at(0, near, 0), frame.at(frame.length, near, 0)], [frame.at(0, near, low), frame.at(frame.length, near, low)]], out),
    end(0, -1),
    end(frame.length, 1),
  ];
}

export function pipeRailSegment([a, b]) {
  const { height, post: size, postEvery, shares, pipe, color } = SCHOOL_FENCE.pipeRail;
  const frame = segmentFrame([a, b]);
  const posts = steps(frame.length, postEvery).map((along) => posed(box(color, [size, height, size], [0, 0, 0]), { yaw: frame.yaw, at: frame.at(along, 0, 0) }));
  return [...posts, ...shares.map((share) => beam(color, frame.at(0, 0, height * share), frame.at(frame.length, 0, height * share), [pipe, pipe]))];
}

export function gatePierPieces({ at, yaw, size = SCHOOL_FENCE.gatePier.size }) {
  const { material, cap } = SCHOOL_FENCE.gatePier;
  const local = [box(material, size, [0, 0, 0]), box("concrete", [size[0] + cap[0], cap[1], size[2] + cap[0]], [0, size[1], 0])];
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}
