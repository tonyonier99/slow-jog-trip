import { beam, box, plate, post, piece, posed } from "../city/landmarkParts.js";
import { metricPlane } from "./chainLink.js";
import { metricShape } from "./courtSurface.js";
import { SIGN_LETTERS } from "./campusGroundsConfig.js";
import { WEST_BOOTH, WEST_FENCE, WEST_PYLON } from "./westStoneConfig.js";
import { loft, spanOf } from "./westParts.js";

// 見 docs/技術規範.md 第 9 節第 205 條「方尖碑」「警衛亭」。
const FACING_WEST = -Math.PI / 2;
const mid = ([low, high]) => (low + high) / 2;
const wide = ([low, high]) => high - low;

function pylonFace(spec, side) {
  return ([z, y]) => [spanOf(spec[side], y / spec.high), y, z];
}

function edgeAt(outline, y, pick) {
  const crossings = outline.flatMap((from, index) => {
    const to = outline[(index + 1) % outline.length];
    const [low, high] = [Math.min(from[1], to[1]), Math.max(from[1], to[1])];
    return y >= low && y < high ? [from[0] + ((to[0] - from[0]) * (y - from[1])) / (to[1] - from[1])] : [];
  });
  return pick(...crossings);
}

function coursePieces({ outline, high, west, courses }) {
  const { look, every, from, tall, proud } = courses;
  const count = Math.floor((high - from) / every);
  return Array.from({ length: count }, (_, index) => from + index * every).map((y) => {
    const span = [edgeAt(outline, y, Math.min), edgeAt(outline, y, Math.max)];
    return box(look, [proud * 2, tall, wide(span)], [spanOf(west, y / high), y, mid(span)]);
  });
}

function pylonName({ west, high, name }) {
  const [z, y] = name.at;
  const tilt = Math.atan2(wide(west), high);
  const face = plate(name.key, SIGN_LETTERS[name.key].size, [0, 0, 0], 0, -tilt);
  return posed(face, { yaw: FACING_WEST, at: [spanOf(west, y / high) - name.gap, y, z] });
}

export function curbPieces({ ring, high, wall, look, soil, fill }) {
  const edges = ring.map((point, index) => [point, ring[(index + 1) % ring.length]]);
  return [
    ...edges.map(([a, b]) => beam(look, [a[0], high / 2, a[1]], [b[0], high / 2, b[1]], [wall, high])),
    piece(soil, metricShape(ring, fill, 1)),
  ];
}

export function westPylonPieces() {
  return [
    loft(WEST_PYLON.look, WEST_PYLON.outline, pylonFace(WEST_PYLON, "west"), pylonFace(WEST_PYLON, "east")),
    ...coursePieces(WEST_PYLON),
    pylonName(WEST_PYLON),
    ...curbPieces(WEST_PYLON.planter),
  ];
}

const FACES = Object.freeze({
  west: ({ x }) => ({ axis: "z", at: x[0], out: -1 }),
  north: ({ z }) => ({ axis: "x", at: z[0], out: -1 }),
  south: ({ z }) => ({ axis: "x", at: z[1], out: 1 }),
});

function faceBox(look, face, span, y, [inner, outer]) {
  const depth = outer - inner;
  const place = face.at + (face.out * (inner + outer)) / 2;
  return face.axis === "z" ? box(look, [depth, wide(y), wide(span)], [place, y[0], mid(span)]) : box(look, [wide(span), wide(y), depth], [mid(span), y[0], place]);
}

function windowPieces(window) {
  const { bar, recess, dark, frame } = WEST_BOOTH;
  const face = FACES[window.side](WEST_BOOTH);
  const { span, y, panes } = window;
  const step = (wide(span) - bar) / panes;
  const uprights = Array.from({ length: panes + 1 }, (_, index) => span[0] + step * index);
  const rails = [y[0], y[1] - bar];
  return [
    faceBox(dark, face, span, y, [-0.1, 0.012]),
    ...uprights.map((from) => faceBox(frame, face, [from, from + bar], y, [0, recess])),
    ...rails.map((from) => faceBox(frame, face, span, [from, from + bar], [0, recess])),
  ];
}

function jointPieces() {
  const { x, z, joints, joint } = WEST_BOOTH;
  return joints.flatMap((y) => [
    box(joint.look, [wide(x) + joint.proud * 2, joint.tall, wide(z) + joint.proud * 2], [mid(x), y, mid(z)]),
  ]);
}

export function westBoothPieces() {
  const { look, x, z, high, cap, slabs, posts, post: stand } = WEST_BOOTH;
  return [
    box(look, [wide(x), high, wide(z)], [mid(x), 0, mid(z)]),
    box(look, [wide(x) + cap.over * 2, cap.tall, wide(z) + cap.over * 2], [mid(x), high, mid(z)]),
    ...jointPieces(),
    ...WEST_BOOTH.windows.flatMap(windowPieces),
    ...slabs.map((slab) => box(look, [wide(slab.x), wide(slab.y), wide(slab.z)], [mid(slab.x), slab.y[0], mid(slab.z)])),
    ...posts.map(([px, pz]) => post(stand.look, stand.radius, slabs[0].y[0], [px, 0, pz], stand.sides)),
  ];
}

function fenceRun({ from, to, y }) {
  const { rail, look } = WEST_FENCE;
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const middle = [mid([from[0], to[0]]), mid(y), mid([from[1], to[1]])];
  const bars = piece("bars", metricPlane(Math.hypot(to[0] - from[0], to[1] - from[1]), wide(y)).rotateY(yaw).translate(...middle));
  return [bars, ...y.map((level) => beam(look, [from[0], level, from[1]], [to[0], level, to[1]], [rail, rail]))];
}

export function westFencePieces() {
  const { runs, pier } = WEST_FENCE;
  return [...runs.flatMap(fenceRun), box(pier.look, [wide(pier.x), pier.high, wide(pier.z)], [mid(pier.x), 0, mid(pier.z)])];
}
