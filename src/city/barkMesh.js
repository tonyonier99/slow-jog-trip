import * as THREE from "three";

// 規則見 docs/技術規範.md 第 9 節第 103 條：植物套件的樹幹是一片片扁平的減面碎片，這裡把每一大塊換成沿主軸走的圓管，碎枝片丟掉。
function rootOf(parent, start) {
  let node = start;
  while (parent[node] !== node) node = parent[node];
  return node;
}

function piecesOf(index, count, minPiece) {
  const parent = Int32Array.from({ length: count }, (_, i) => i);
  for (let t = 0; t < index.length; t += 3) {
    const a = rootOf(parent, index[t]);
    [index[t + 1], index[t + 2]].forEach((v) => { parent[rootOf(parent, v)] = a; });
  }
  const groups = new Map();
  for (let t = 0; t < index.length; t += 3) {
    const root = rootOf(parent, index[t]);
    const entry = groups.get(root) ?? { tris: 0, verts: new Set() };
    [index[t], index[t + 1], index[t + 2]].forEach((v) => entry.verts.add(v));
    groups.set(root, { ...entry, tris: entry.tris + 1 });
  }
  return [...groups.values()].filter(({ tris }) => tris >= minPiece).map(({ verts }) => [...verts]);
}

function mainAxis(points) {
  const centre = points.reduce((sum, p) => sum.add(p), new THREE.Vector3()).multiplyScalar(1 / points.length);
  const spread = (dir) => points.reduce((sum, p) => { const d = p.clone().sub(centre); return sum.add(d.multiplyScalar(d.dot(dir))); }, new THREE.Vector3());
  const axis = Array.from({ length: 8 }).reduce((dir) => spread(dir).normalize(), new THREE.Vector3(0.1, 1, 0.1).normalize());
  return { centre, axis: axis.y < 0 ? axis.negate() : axis };
}

function binsOf(points, bins) {
  const { centre, axis } = mainAxis(points);
  const along = points.map((p) => ({ p, s: p.clone().sub(centre).dot(axis) })).sort((a, b) => a.s - b.s);
  const size = Math.max(1, Math.ceil(along.length / bins));
  return Array.from({ length: Math.ceil(along.length / size) }, (_, k) => along.slice(k * size, (k + 1) * size).map(({ p }) => p));
}

function binRadius(bin, axis) {
  const mid = bin.reduce((sum, p) => sum.add(p), new THREE.Vector3()).multiplyScalar(1 / bin.length);
  const spread = bin.reduce((sum, p) => { const d = p.clone().sub(mid); return sum + d.sub(axis.clone().multiplyScalar(d.dot(axis))).length(); }, 0) / bin.length;
  return { mid, spread };
}

function skeletonOf(points, look) {
  const { axis } = mainAxis(points);
  const raw = binsOf(points, look.bins).map((bin) => binRadius(bin, axis));
  const mids = raw.map(({ mid }, k) => (k === 0 || k === raw.length - 1 ? mid : raw[k - 1].mid.clone().add(raw[k + 1].mid).add(mid.clone().multiplyScalar(2)).multiplyScalar(0.25)));
  const base = Math.max(look.minRadius, Math.max(...raw.slice(0, 2).map(({ spread }) => spread)) * look.radiusShare);
  return { mids, base, low: Math.min(...points.map((p) => p.y)), grounded: Math.min(...points.map((p) => p.y)) < look.groundTo };
}

function nearestOn(paths, point) {
  return paths.flat().reduce((best, sample) => {
    const distance = sample.at.distanceTo(point);
    return distance < best.distance ? { ...sample, distance } : best;
  }, { distance: Infinity });
}

// 見 docs/技術規範.md 第 9 節第 103 條「樹腳落地」：主幹起點壓到這塊碎片最低的頂點，不停在第一段的平均高度。
function footed({ mids, low }) {
  const [foot, ...rest] = mids;
  return [new THREE.Vector3(foot.x, Math.min(foot.y, low), foot.z), ...rest];
}

function rooted(skeleton, paths, look) {
  if (skeleton.grounded) return { points: footed(skeleton), base: Math.max(skeleton.base, look.trunkMin), flare: true };
  if (paths.length === 0) return { points: skeleton.mids, base: skeleton.base, flare: false };
  const [head, tail] = [nearestOn(paths, skeleton.mids[0]), nearestOn(paths, skeleton.mids.at(-1))];
  const flipped = tail.distance < head.distance;
  const mids = flipped ? [...skeleton.mids].reverse() : skeleton.mids;
  const host = flipped ? tail : head;
  if (host.distance > look.reach) return { points: mids, base: skeleton.base, flare: false };
  const rest = mids[0].distanceTo(host.at) < look.minRadius * 2 ? mids.slice(1) : mids;
  return { points: [host.at, ...rest], base: Math.min(skeleton.base, host.radius * look.childShare), flare: false };
}

function sampledPath({ points, base, flare }, look) {
  if (points.length < 2) return [];
  const curve = new THREE.CatmullRomCurve3(points, false, "centripetal");
  const tip = Math.max(look.minRadius, base * look.tipShare);
  return Array.from({ length: look.rings }, (_, k) => {
    const t = k / (look.rings - 1);
    const swell = flare ? 1 + look.flare * Math.max(0, 1 - t * look.flareSpan) : 1;
    return { at: curve.getPoint(t), radius: (base + (tip - base) * t) * swell };
  });
}

function framesOf(path) {
  const curve = new THREE.CatmullRomCurve3(path.map(({ at }) => at), false, "centripetal");
  const { normals, binormals } = curve.computeFrenetFrames(path.length - 1, false);
  return path.map((_, k) => ({ u: normals[k], v: binormals[k] }));
}

function tubeInto(sink, path, sides) {
  const first = sink.position.length / 3;
  const frames = framesOf(path);
  path.forEach(({ at, radius }, k) => {
    const { u, v } = frames[k];
    for (let side = 0; side < sides; side += 1) {
      const angle = (side / sides) * Math.PI * 2;
      const normal = u.clone().multiplyScalar(Math.cos(angle)).add(v.clone().multiplyScalar(Math.sin(angle)));
      const point = at.clone().add(normal.clone().multiplyScalar(radius));
      sink.position.push(point.x, point.y, point.z);
      sink.normal.push(normal.x, normal.y, normal.z);
    }
  });
  for (let ring = 0; ring < path.length - 1; ring += 1) {
    for (let side = 0; side < sides; side += 1) {
      const [a, b] = [first + ring * sides + side, first + (ring + 1) * sides + side];
      const [a2, b2] = [first + ring * sides + ((side + 1) % sides), first + (ring + 1) * sides + ((side + 1) % sides)];
      sink.index.push(a, b, b2, a, b2, a2);
    }
  }
}

export function tubeBark(geometry, look) {
  const pos = geometry.attributes.position;
  const at = (i) => new THREE.Vector3().fromBufferAttribute(pos, i);
  const sink = { position: [], normal: [], index: [] };
  const skeletons = piecesOf(geometry.index.array, pos.count, look.minPiece).map((verts) => skeletonOf(verts.map(at), look)).filter(({ mids }) => mids.length > 1).sort((a, b) => a.low - b.low);
  const paths = skeletons.reduce((built, skeleton) => [...built, sampledPath(rooted(skeleton, built, look), look)], []);
  paths.filter((path) => path.length > 1).forEach((path) => tubeInto(sink, path, look.sides));
  const result = new THREE.BufferGeometry();
  result.setAttribute("position", new THREE.Float32BufferAttribute(sink.position, 3));
  result.setAttribute("normal", new THREE.Float32BufferAttribute(sink.normal, 3));
  result.setIndex(sink.index);
  return result;
}
