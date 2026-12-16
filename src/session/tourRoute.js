// 規則見 docs/技術規範.md 第 9 節第 62 條。
const wrapAngle = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const yawToward = (from, to) => Math.atan2(-(to[0] - from.x), -(to[1] - from.z));

function isPoint(point) {
  return Array.isArray(point) && point.length === 2 && point.every(Number.isFinite);
}

export function routeFrom(data) {
  const points = data?.points;
  if (!Array.isArray(points) || points.length < 3 || !points.every(isPoint)) throw new Error("演示路線缺少座標清單");
  const marks = points.reduce((list, point, index) => [...list, index === 0 ? 0 : list[index - 1] + Math.hypot(point[0] - points[index - 1][0], point[1] - points[index - 1][1])], []);
  const length = marks[marks.length - 1] + Math.hypot(points[0][0] - points[points.length - 1][0], points[0][1] - points[points.length - 1][1]);
  return Object.freeze({ points: Object.freeze(points.map((point) => Object.freeze([...point]))), marks: Object.freeze(marks), length });
}

const wrapAlong = (route, s) => ((s % route.length) + route.length) % route.length;

const spanOf = (route, index) => (index + 1 < route.marks.length ? route.marks[index + 1] : route.length) - route.marks[index];

function segmentAt(route, s) {
  const at = wrapAlong(route, s);
  let low = 0;
  let high = route.marks.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (route.marks[middle] <= at) low = middle;
    else high = middle - 1;
  }
  return low;
}

export function pointAlong(route, s) {
  const index = segmentAt(route, s);
  const [a, b] = [route.points[index], route.points[(index + 1) % route.points.length]];
  const span = spanOf(route, index);
  const t = span > 0 ? (wrapAlong(route, s) - route.marks[index]) / span : 0;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function projectOn(route, index, point) {
  const [a, b] = [route.points[index], route.points[(index + 1) % route.points.length]];
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const square = dx * dx + dz * dz;
  const t = square > 0 ? Math.max(0, Math.min(1, ((point.x - a[0]) * dx + (point.z - a[1]) * dz) / square)) : 0;
  return { gap: Math.hypot(point.x - (a[0] + dx * t), point.z - (a[1] + dz * t)), s: route.marks[index] + Math.sqrt(square) * t };
}

function nearestIn(route, point, indices) {
  return indices.reduce((best, index) => {
    const found = projectOn(route, index, point);
    return found.gap < best.gap ? found : best;
  }, { gap: Infinity, s: 0 });
}

export function placeOn(route, start, joinWithin) {
  const { s: along, gap } = nearestIn(route, start, route.points.map((_, index) => index));
  if (gap > joinWithin) return null;
  const [a, b] = [pointAlong(route, along), pointAlong(route, along + 1)];
  const facing = [-Math.sin(start.yaw), -Math.cos(start.yaw)];
  return { along, direction: (b[0] - a[0]) * facing[0] + (b[1] - a[1]) * facing[1] >= 0 ? 1 : -1 };
}

function windowOf(route, first, direction, reach) {
  const count = route.points.length;
  const indices = [];
  for (let k = 0, covered = -spanOf(route, first); k < count && covered <= reach; k += 1) {
    const index = (((first + direction * k) % count) + count) % count;
    indices.push(index);
    covered += spanOf(route, index);
  }
  return indices;
}

export function progressed(route, { along, direction }, player, window) {
  const first = segmentAt(route, along - direction * window.back);
  const { s } = nearestIn(route, player, windowOf(route, first, direction, window.back + window.ahead));
  const moved = wrapAngle(((s - along) / route.length) * 2 * Math.PI) * (route.length / (2 * Math.PI));
  return wrapAlong(route, along + moved);
}

export function followerOf(route, { along, direction }, follow) {
  const target = pointAlong(route, along + direction * follow.lookAhead);
  return (player, place, steered) => {
    const limit = Math.hypot(place.x - player.x, place.z - player.z) * follow.turnDegPerMeter * (Math.PI / 180);
    return Math.max(-limit, Math.min(limit, wrapAngle(yawToward(place, target) - steered)));
  };
}
