import { closestOnSegment } from "../city/planMath.js";
import { NET } from "./trafficConfig.js";
import { directions, lengthOf, resampled, sliced } from "./routeMath.js";

const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const openTo = (rules) => (road, profile) => Boolean(profile?.drivable) && !road.ghost && !rules.closed.includes(road.name) && (road.class !== "lane" ? rules.extra.includes(road.class) || Boolean(road.name) : Boolean(road.name));

function withTouches(road, ends) {
  const line = road.line.slice(1).flatMap((point, index) => {
    const from = road.line[index];
    const hits = ends.filter((end) => gap(end, from) > NET.join && gap(end, point) > NET.join && gap(closestOnSegment(end[0], end[1], from, point), end) <= NET.touch);
    return [...hits.sort((a, b) => gap(a, from) - gap(b, from)), point];
  });
  return { ...road, line: [road.line[0], ...line] };
}

function nodeBook() {
  const spots = [];
  return {
    spots,
    of(point) {
      const known = spots.findIndex((spot) => gap(spot, point) <= NET.join);
      if (known >= 0) return known;
      spots.push(point);
      return spots.length - 1;
    },
  };
}

function piecesOf(roads, book) {
  const lines = roads.map((road) => ({ road, nodes: road.line.map(book.of).filter((node, index, all) => index === 0 || node !== all[index - 1]) })).filter(({ nodes }) => nodes.length > 1);
  const uses = new Map();
  lines.forEach(({ nodes }) => nodes.forEach((node, index) => uses.set(node, (uses.get(node) ?? 0) + (index === 0 || index === nodes.length - 1 ? 1 : 2))));
  const ends = new Set(lines.flatMap(({ nodes }) => [nodes[0], nodes.at(-1)]));
  const stops = (node) => ends.has(node) || uses.get(node) > 2;
  return lines.flatMap(({ road, nodes }) => {
    const cuts = nodes.flatMap((node, index) => (index === 0 || index === nodes.length - 1 || stops(node) ? [index] : []));
    return cuts.slice(1).map((to, index) => ({ road, nodes: nodes.slice(cuts[index], to + 1) }));
  });
}

function clusters(pieces, count, spots) {
  const root = Array.from({ length: count }, (_, index) => index);
  const find = (node) => (root[node] === node ? node : find(root[node]));
  const lineOf = ({ nodes }) => nodes.map((node) => spots[node]);
  pieces.filter((piece) => lengthOf(lineOf(piece)) < NET.cluster).forEach(({ nodes }) => { root[find(nodes[0])] = find(nodes.at(-1)); });
  return find;
}

const pointOn = (line, metres) => {
  let left = metres;
  for (let index = 1; index < line.length; index += 1) {
    const span = gap(line[index - 1], line[index]);
    if (left <= span) return line[index - 1].map((value, axis) => value + ((line[index][axis] - value) * left) / span);
    left -= span;
  }
  return line.at(-1);
};

const away = (point, line) => line.slice(1).reduce((least, to, index) => Math.min(least, gap(closestOnSegment(...point, line[index], to), point)), Infinity);

function trimOf(end, line, piece, meeting) {
  const others = meeting(end).filter((other) => other.piece !== piece);
  if (others.length === 0) return 1;
  const own = piece.road.profile.carriage / 2;
  const straight = others.length === 1;
  const clear = (metres) => others.every(({ line: other, piece: { road } }) => away(pointOn(line, metres), other) >= own + road.profile.carriage / 2 + NET.trim - 3);
  const most = Math.min(straight ? NET.cluster / 3 : NET.trimMost, lengthOf(line) * 0.6);
  let metres = straight ? 1 : own + NET.trim - 3;
  while (metres < most && !clear(metres)) metres += 1;
  return metres;
}

function lanesOf(link) {
  const along = { link: link.id, road: link.road, from: link.from, to: link.to, points: link.points, dirs: directions(link.points), length: link.length };
  const back = [...link.points].reverse();
  const against = { ...along, from: link.to, to: link.from, points: back, dirs: directions(back) };
  return link.road.oneway ? [along] : [along, against];
}

function linksOf(pieces, spots, find) {
  const lined = pieces.map((piece) => ({ piece, line: piece.nodes.map((node) => spots[node]) }));
  const meeting = (end) => lined.filter(({ piece }) => [piece.nodes[0], piece.nodes.at(-1)].some((node) => find(node) === find(end)));
  return pieces.flatMap((piece) => {
    const [first, last] = [piece.nodes[0], piece.nodes.at(-1)];
    const line = piece.nodes.map((node) => spots[node]);
    const total = lengthOf(line);
    if (find(first) === find(last) && total < NET.cluster * 2) return [];
    const [head, tail] = [trimOf(first, line, piece, meeting), trimOf(last, [...line].reverse(), piece, meeting)];
    if (total - head - tail < NET.shortest) return [];
    const points = resampled(sliced(line, head, total - tail), NET.step);
    return [{ road: piece.road, from: find(first), to: find(last), points, length: lengthOf(points) }];
  }).map((link, id) => ({ ...link, id }));
}

export function roadNet(roads, profileOf, rules) {
  const passes = openTo(rules);
  const open = roads.map((road) => ({ ...road, profile: profileOf(road) })).filter((road) => passes(road, road.profile));
  const ends = open.flatMap(({ line }) => [line[0], line.at(-1)]);
  const book = nodeBook();
  const pieces = piecesOf(open.map((road) => withTouches(road, ends)), book);
  const find = clusters(pieces, book.spots.length, book.spots);
  const lanes = linksOf(pieces, book.spots, find).flatMap(lanesOf).map((lane, id) => ({ ...lane, id }));
  const twins = lanes.map((lane) => lanes.find((other) => other.link === lane.link && other.id !== lane.id)?.id ?? null);
  const outs = lanes.map((lane) => lanes.filter((other) => other.from === lane.to && other.id !== twins[lane.id]).map(({ id }) => id));
  const full = lanes.map((lane) => ({ ...lane, twin: twins[lane.id], outs: outs[lane.id] }));
  return Object.freeze({ lanes: full.map((lane) => Object.freeze({ ...lane, useful: lane.outs.length > 0 })) });
}

export function laneFinder(lanes, { along, ends }) {
  const reach = Math.max(along, ends);
  const cellOf = (value) => Math.round(value / reach);
  const cells = new Set(lanes.flatMap(({ points }) => points.flatMap(([x, z]) => [-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dz) => `${cellOf(x) + dx},${cellOf(z) + dz}`)))));
  const spots = lanes.flatMap(({ points }) => points.map(([x, z], index) => [x, z, index === 0 || index === points.length - 1 ? ends : along]));
  return (x, z) => cells.has(`${cellOf(x)},${cellOf(z)}`) && spots.some(([px, pz, near]) => Math.hypot(px - x, pz - z) < near);
}
