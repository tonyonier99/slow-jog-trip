// 規則見 docs/技術規範.md 第 9 節第 77 條（被整棟擋住就不畫）；第 128 條：場地設定 screenHalls 列的校舍也算擋住，沒設照舊。
const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);

function crossingAt(a, b, c, d) {
  const d1 = side(c, d, a);
  const d2 = side(c, d, b);
  if (d1 * d2 >= 0 || side(a, b, c) * side(a, b, d) >= 0) return null;
  return d1 / (d1 - d2);
}

function entryOf(from, to, ring) {
  const hits = ring.map((point, index) => crossingAt(from, to, point, ring[(index + 1) % ring.length])).filter((at) => at !== null);
  return hits.length > 0 && hits.length % 2 === 0 ? Math.min(...hits) : null;
}

const boundsOf = (ring) => {
  const [xs, zs] = [ring.map(([x]) => x), ring.map(([, z]) => z)];
  return Object.freeze({ minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) });
};

// 視線的包圍框碰不到樓的包圍框，就不可能穿過這棟樓，不必逐邊算（第 195 條）。
const apart = ([ax, az], [bx, bz], { minX, maxX, minZ, maxZ }) =>
  Math.max(ax, bx) < minX || Math.min(ax, bx) > maxX || Math.max(az, bz) < minZ || Math.min(az, bz) > maxZ;

export function sightScreens(plan, kinds = [], halls = []) {
  const rings = [
    ...plan.landmarks.filter((landmark) => kinds.includes(landmark.kind)).map((landmark) => landmark.ring),
    ...plan.buildings.filter((building) => halls.includes(building.name)).map((building) => building.ring),
  ];
  const screens = rings.map((ring) => Object.freeze({ ring, bounds: boundsOf(ring) }));
  const entry = (eye, target) => {
    const from = [eye.x, eye.z];
    const to = [target.x, target.z];
    return screens.reduce((first, { ring, bounds }) => {
      if (apart(from, to, bounds)) return first;
      const at = entryOf(from, to, ring);
      return at === null || (first !== null && first <= at) ? first : at;
    }, null);
  };
  return Object.freeze({ any: rings.length > 0, entry, screened: (eye, target) => rings.length > 0 && entry(eye, target) !== null });
}
