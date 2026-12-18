// 規則見 docs/技術規範.md 第 9 節第 72、81 條「沿道路順坡」：路中心線的縱坡做平滑並限制最大縱坡、路面橫向水平、兩側用邊坡接回原地形。不引入 three。
import { gridHeight } from "./groundField.js";
import { createBoxIndex } from "./spatialIndex.js";

function sampled(line, step) {
  return line.slice(1).flatMap((to, index) => {
    const from = line[index];
    const count = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / step));
    return Array.from({ length: count + (index === line.length - 2 ? 1 : 0) }, (_, k) => [from[0] + ((to[0] - from[0]) * k) / count, from[1] + ((to[1] - from[1]) * k) / count]);
  });
}

function pointIndex(points, cell) {
  const index = createBoxIndex(cell);
  points.forEach((point, at) => index.add(point.x, point.z, point.x, point.z, at));
  return index;
}

function linksOf(points, join, accepts) {
  const index = pointIndex(points, join);
  return points.map((point, at) => {
    const along = [at - 1, at + 1].filter((other) => points[other]?.road === point.road);
    const joined = index.at(point.x, point.z).filter((other) => points[other].road !== point.road && accepts(point, points[other]) && Math.hypot(points[other].x - point.x, points[other].z - point.z) <= join);
    return [...along, ...joined];
  });
}

// 沿路網擴散平滑（車道只跟車道相通；步道會跟著車道，車道不被步道拉動），不跨過沒有相連的鄰近道路。
function diffusedHeights(points, ground, links, passes) {
  let heights = Float64Array.from(points, ({ x, z }) => gridHeight(ground, x, z));
  for (let pass = 0; pass < passes; pass += 1) {
    const last = heights;
    heights = Float64Array.from(last, (own, at) => links[at].reduce((sum, other) => sum + last[other], own) / (links[at].length + 1));
  }
  return heights;
}

function popLowest(heap) {
  const top = heap[0];
  const last = heap.pop();
  if (heap.length === 0) return top;
  heap[0] = last;
  for (let at = 0; ; ) {
    const [left, right] = [at * 2 + 1, at * 2 + 2];
    const low = [left, right].filter((child) => child < heap.length).reduce((best, child) => (heap[child][0] < heap[best][0] ? child : best), at);
    if (low === at) return top;
    [heap[at], heap[low]] = [heap[low], heap[at]];
    at = low;
  }
}

function pushEntry(heap, entry) {
  heap.push(entry);
  for (let at = heap.length - 1; at > 0; ) {
    const parent = (at - 1) >> 1;
    if (heap[parent][0] <= heap[at][0]) return;
    [heap[at], heap[parent]] = [heap[parent], heap[at]];
    at = parent;
  }
}

// 「往下削」：每一點的高度不超過任何路網上相連的點加上「最大縱坡×沿路距離」。
function cutHeights(points, levels, links, maxGrade) {
  const keys = Float64Array.from(levels);
  const done = new Uint8Array(points.length);
  const heap = [];
  points.forEach((_, at) => pushEntry(heap, [keys[at], at]));
  while (heap.length > 0) {
    const [key, node] = popLowest(heap);
    if (done[node] || key > keys[node]) continue;
    done[node] = 1;
    links[node].forEach((other) => {
      const reach = keys[node] + maxGrade * Math.hypot(points[other].x - points[node].x, points[other].z - points[node].z);
      if (!done[other] && reach < keys[other]) {
        keys[other] = reach;
        pushEntry(heap, [reach, other]);
      }
    });
  }
  return keys;
}

// 沿車道路網（spec.limit 的道路種類；步道不限、也不牽動車道）限制縱坡：削坡頂與墊谷底各算一次再取平均，兩邊各讓一半。
function limitedHeights(points, levels, links, maxGrade) {
  const cut = cutHeights(points, levels, links, maxGrade);
  const fill = cutHeights(points, levels.map((level) => -level), links, maxGrade);
  return cut.map((level, at) => (level - fill[at]) / 2);
}

// 見第 81 條：spec.dips 是幾段「沿路壓低」的折線，每個頂點帶要壓低幾公尺，中間線性內插；只動離折線 dips.reach 公尺內的路面取樣點。沒設定時原樣。
function dipAt(x, z, dip) {
  let best = { distance: Infinity, lower: 0 };
  dip.line.slice(1).forEach((b, at) => {
    const a = dip.line[at];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
    const distance = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
    if (distance < best.distance) best = { distance, lower: a[2] + (b[2] - a[2]) * t };
  });
  return best.distance <= dip.reach ? best.lower : 0;
}

const dipped = (points, levels, dips = []) => levels.map((level, at) => dips.reduce((current, dip) => current - dipAt(points[at].x, points[at].z, dip), level));

function gradeSegments(grades, ground, spec) {
  const points = grades.flatMap(({ line, half, kind }, road) => sampled(line, spec.sample).map(([x, z], order) => ({ x, z, road, order, half, limited: spec.limit.includes(kind) })));
  const smoothLinks = linksOf(points, spec.join, (own, other) => !own.limited || other.limited);
  const limitLinks = linksOf(points, spec.join, (own, other) => own.limited && other.limited).map((list, at) => (points[at].limited ? list : []));
  const levels = dipped(points, limitedHeights(points, diffusedHeights(points, ground, smoothLinks, spec.passes), limitLinks, spec.maxGrade), spec.dips);
  const step = Math.max(1, Math.round(spec.segment / spec.sample));
  const kept = points.map((point, at) => ({ ...point, level: levels[at] })).filter((point, at) => point.order % step === 0 || points[at + 1]?.road !== point.road);
  return kept.slice(1).flatMap((b, at) => {
    const a = kept[at];
    return a.road === b.road ? [{ road: a.road, half: a.half, limited: a.limited, a: [a.x, a.z], b: [b.x, b.z], qa: a.level, qb: b.level }] : [];
  });
}

function closest(x, z, segment) {
  const [ax, az] = segment.a;
  const [dx, dz] = [segment.b[0] - ax, segment.b[1] - az];
  const length2 = dx * dx + dz * dz;
  const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / length2));
  return { distance: Math.hypot(x - (ax + dx * t), z - (az + dz * t)), level: segment.qa + (segment.qb - segment.qa) * t };
}

function nearestPerRoad(x, z, candidates) {
  const best = new Map();
  candidates.forEach((segment) => {
    const found = closest(x, z, segment);
    const known = best.get(segment.road);
    if (!known || found.distance < known.distance) best.set(segment.road, { ...found, half: segment.half, limited: segment.limited });
  });
  return [...best.values()];
}

function weightOf({ distance, half, level }, height, spec) {
  const inner = half + spec.apron;
  if (distance <= inner) return 1;
  const blend = Math.min(spec.reach, Math.max(spec.blend, Math.abs(level - height) / spec.maxSlope));
  const t = (distance - inner) / blend;
  return t >= 1 ? 0 : 1 - t * t * (3 - 2 * t);
}

// 一層一層蓋上去（步道先、車道後；同一種的近的後蓋），每層都是連續的漸變，交會處不會有台階。
function gradedHeight(height, found, spec, share) {
  const order = [...found].sort((a, b) => Number(a.limited) - Number(b.limited) || b.distance - a.distance);
  return order.reduce((current, entry) => current + (entry.level - current) * weightOf(entry, current, spec) * share, height);
}

// 只在跑步圈附近整坡（spec.area），框外 spec.areaFade 公尺內漸漸回到原地形。
function areaShare(x, z, { area, areaFade }) {
  const [x0, z0, x1, z1] = area;
  const outside = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
  const t = Math.min(1, outside / areaFade);
  return 1 - t * t * (3 - 2 * t);
}

export function withGrades(heights, frame, grades, spec) {
  if (!spec || grades.length === 0) return heights;
  const ground = { ...frame, heights };
  const segments = gradeSegments(grades, ground, spec);
  const index = createBoxIndex(spec.bucket);
  segments.forEach((segment) => {
    const pad = segment.half + spec.apron + spec.reach;
    index.add(Math.min(segment.a[0], segment.b[0]) - pad, Math.min(segment.a[1], segment.b[1]) - pad, Math.max(segment.a[0], segment.b[0]) + pad, Math.max(segment.a[1], segment.b[1]) + pad, segment);
  });
  const out = Float32Array.from(heights);
  for (let row = 0; row < frame.rows; row += 1) {
    for (let column = 0; column < frame.columns; column += 1) {
      const [x, z] = [frame.west + column * frame.cell, frame.north + row * frame.cell];
      const candidates = index.at(x, z);
      const share = candidates.length > 0 ? areaShare(x, z, spec) : 0;
      if (share > 0) out[row * frame.columns + column] = gradedHeight(heights[row * frame.columns + column], nearestPerRoad(x, z, candidates), spec, share);
    }
  }
  return out;
}
