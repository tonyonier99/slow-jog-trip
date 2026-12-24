import { beam, box, piece, posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { metricPlane } from "./chainLink.js";
import { PLAZA_LAMP, WALKWAY } from "./coastPergolaConfig.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;

function frameOf({ from, to }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const dir = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const inside = [-dir[1], dir[0]];
  return { length, inside, yaw: Math.atan2(-dir[1], dir[0]), at: (along, offset, y) => [from[0] + dir[0] * along + inside[0] * offset, y, from[1] + dir[1] * along + inside[1] * offset] };
}

function marks(length, step) {
  const count = Math.max(1, Math.round(length / step));
  return Array.from({ length: count + 1 }, (_, index) => (length * index) / count);
}

const run = (frame, material, offset, y, size) => beam(material, frame.at(0, offset, y), frame.at(frame.length, offset, y), size);
const upright = (frame, material, size, along, offset, y) => posed(box(material, size, [0, 0, 0]), { yaw: frame.yaw, at: frame.at(along, offset, y) });

export const walkwayPosts = (spec) => {
  const { every, inset } = WALKWAY.column;
  const frame = frameOf(spec);
  return marks(frame.length, every).flatMap((along) => [inset, WALKWAY.depth - inset].map((offset) => frame.at(along, offset, 0)));
};

function girders(frame) {
  const { depth, beam: girder, deck, cross } = WALKWAY;
  const [low, high] = girder.y;
  const edge = (offset) => [run(frame, girder.material, offset, mid(girder.y), [girder.web, high - low]), ...(LOW ? [] : [low, high].map((y) => run(frame, girder.material, offset, y, girder.flange)))];
  const ribs = marks(frame.length, LOW ? cross.every * 2 : cross.every);
  return [
    ...[0, depth].flatMap(edge),
    run(frame, deck.material, depth / 2, high - deck.thick / 2, [depth, deck.thick]),
    ...ribs.map((along) => beam(girder.material, frame.at(along, 0, high - deck.thick - cross.size[1] / 2), frame.at(along, depth, high - deck.thick - cross.size[1] / 2), cross.size)),
  ];
}

function handrails(frame) {
  const { depth, beam: girder, rail } = WALKWAY;
  const base = girder.y[1];
  const spots = marks(frame.length, LOW ? rail.every * 2 : rail.every);
  return [0, depth].flatMap((offset) => [
    ...spots.map((along) => upright(frame, rail.postMaterial, [rail.post, rail.top - base, rail.post], along, offset, base)),
    ...rail.bars.map((y) => run(frame, rail.material, offset, y, rail.size)),
  ]);
}

function screenPieces(frame) {
  const { out, y, post: size, every, material, bars } = WALKWAY.screen;
  const height = y[1] - y[0];
  const [x, , z] = frame.at(frame.length / 2, -out, 0);
  return [
    piece(bars, metricPlane(frame.length, height).rotateY(frame.yaw).translate(x, mid(y), z)),
    ...y.map((level) => run(frame, material, -out, level, [size, size])),
    ...marks(frame.length, LOW ? every * 2 : every).map((along) => upright(frame, material, [size, y[1], size], along, -out, 0)),
  ];
}

const vineEdges = ({ vines }) => [0, WALKWAY.depth].map((offset) => {
  const frame = frameOf(vines);
  return [frame.at(0, offset, 0), frame.at(frame.length, offset, 0)].map(([x, , z]) => [x, z]);
});

export const walkwayVineRuns = (spec) => vineEdges(spec).map((line) => ({ cards: WALKWAY.vines.style, line, box: WALKWAY.vines.box }));

const lowVines = (spec) => vineEdges(spec).map(([a, b]) => {
  const { material, size, y } = WALKWAY.vines.low;
  return beam(material, [a[0], y, a[1]], [b[0], y, b[1]], size);
});

export function walkwayPieces(spec) {
  const { size, height, material } = WALKWAY.column;
  const frame = frameOf(spec);
  return [
    ...walkwayPosts(spec).map((at) => posed(box(material, [size, height, size], [0, 0, 0]), { yaw: frame.yaw, at })),
    ...girders(frame),
    ...handrails(frame),
    ...screenPieces(frame),
    ...(LOW ? lowVines(spec) : []),
  ];
}

export function plazaLampPieces([x, z]) {
  const { height, radius, foot, head, material } = PLAZA_LAMP;
  return [
    post(material, foot[0], foot[1], [x, 0, z], LOW ? 5 : 8, radius * 1.4),
    post(material, radius, height, [x, 0, z], LOW ? 4 : 6, radius * 0.8),
    post("lampGlass", head[0] * 0.45, head[1], [x, height, z], LOW ? 4 : 6, head[0] * 0.62),
    post(material, head[0] * 0.75, 0.12, [x, height + head[1], z], LOW ? 4 : 6, 0.03),
  ];
}
