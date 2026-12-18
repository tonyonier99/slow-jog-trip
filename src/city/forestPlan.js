// 規則見 docs/技術規範.md 第 9 節第 73、81、92 條：沿路兩側排山林（路邊立體樹、後排樹牆、林下灌木與葉片卡、路面上方樹冠）。不引入 three。
import { ROADS } from "./cityConfig.js";
import { hash, insideRing, openRing } from "./planMath.js";
import { ringTester } from "./ringIndex.js";

const ROUND = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const between = ([low, high], t) => low + (high - low) * t;

function boxOf(ring) {
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  return { ring, inside: ringTester(ring), x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
}

function spread(cells, cols, rows, span, step) {
  return cells.map((_, index) => {
    const [col, row] = [index % cols, Math.floor(index / cols)];
    for (let i = -span; i <= span; i += 1) {
      const [c, r] = step === 1 ? [col + i, row] : [col, row + i];
      if (c >= 0 && r >= 0 && c < cols && r < rows && cells[r * cols + c]) return true;
    }
    return false;
  });
}

function woodsMask(woods, reach, cell) {
  const boxes = woods.map(boxOf);
  const [x0, z0] = [Math.min(...boxes.map((box) => box.x0)) - reach, Math.min(...boxes.map((box) => box.z0)) - reach];
  const cols = Math.ceil((Math.max(...boxes.map((box) => box.x1)) + reach - x0) / cell) + 1;
  const rows = Math.ceil((Math.max(...boxes.map((box) => box.z1)) + reach - z0) / cell) + 1;
  const hit = (x, z) => boxes.some((box) => x >= box.x0 && x <= box.x1 && z >= box.z0 && z <= box.z1 && box.inside(x, z));
  const inside = Array.from({ length: cols * rows }, (_, index) => hit(x0 + (index % cols) * cell, z0 + Math.floor(index / cols) * cell));
  const span = Math.round(reach / cell);
  const grown = spread(spread(inside, cols, rows, span, 1), cols, rows, span, cols);
  return (x, z) => {
    const [col, row] = [Math.round((x - x0) / cell), Math.round((z - z0) / cell)];
    return col >= 0 && row >= 0 && col < cols && row < rows && grown[row * cols + col];
  };
}

function areaTest(plan, forest) {
  const rings = (kinds) => plan.areas.filter((area) => kinds.includes(area.kind)).map((area) => openRing(area.ring));
  const [woods, skip] = [rings(forest.woods), rings(forest.skipAreas)];
  const fringe = woodsMask(woods, forest.woodsReach, forest.maskCell);
  const [inWoods, inSkip] = [woods.map((ring) => ringTester(ring)), skip.map((ring) => ringTester(ring))];
  return (x, z) => (inWoods.some((inside) => inside(x, z)) || fringe(x, z)) && !inSkip.some((inside) => inside(x, z));
}

function groundTest(plan, probe, forest) {
  const inWoods = areaTest(plan, forest);
  const near = (x, z, radius, test) => test(x, z) || ROUND.some(([dx, dz]) => test(x + dx * radius, z + dz * radius));
  const grove = (x, z) => (forest.groves ?? []).some((ring) => insideRing(x, z, ring));
  const cleared = (x, z) => forest.clearings.some(({ at, radius }) => Math.hypot(x - at[0], z - at[1]) < radius) || (!grove(x, z) && (forest.bare ?? []).some((ring) => insideRing(x, z, ring)));
  return (x, z) =>
    (inWoods(x, z) || grove(x, z)) &&
    !cleared(x, z) &&
    !probe.inWater(x, z) &&
    !near(x, z, forest.roadClear, probe.onRoadSurface) &&
    !near(x, z, forest.buildingClear, probe.inBuilding);
}

const halfOf = (road, forest) => (road.width ?? ROADS[road.class].width) / 2 + (road.class === "street" ? forest.streetExtra : 0);

function walk(line, spacing, jitter, seed, visit) {
  let start = 0;
  line.slice(1).forEach((to, index) => {
    const from = line[index];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (length === 0) return;
    const [dx, dz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
    const first = Math.ceil(start / spacing) * spacing - start;
    for (let s = first; s < length; s += spacing) {
      const key = seed + Math.round((start + s) * 10);
      const along = Math.max(0, Math.min(length, s + (hash(key, 1) - 0.5) * spacing * jitter));
      visit({ x: from[0] + dx * along, z: from[1] + dz * along, dx, dz, key });
    }
    start += length;
  });
}

function sideRow(roads, forest, row, gap, salt) {
  const out = [];
  roads.forEach((road, roadIndex) => {
    const half = halfOf(road, forest);
    [-1, 1].forEach((side) => {
      walk(road.line, row.spacing, row.jitter, roadIndex * 7919 + (side + 1) * 104729 + salt, ({ x, z, dx, dz, key }) => {
        const offset = half + between(gap, hash(key, salt));
        const [nx, nz] = [-dz * side, dx * side];
        out.push({ x: x + nx * offset, z: z + nz * offset, toward: [-nx, -nz], key });
      });
    });
  });
  return out;
}

function thinned(points, minGap) {
  const cells = new Map();
  const cellOf = (v) => Math.floor(v / minGap);
  return points.filter(({ x, z }) => {
    const [cx, cz] = [cellOf(x), cellOf(z)];
    for (let i = -1; i <= 1; i += 1) for (let k = -1; k <= 1; k += 1) if ((cells.get(`${cx + i},${cz + k}`) ?? []).some(([px, pz]) => Math.hypot(px - x, pz - z) < minGap)) return false;
    cells.set(`${cx},${cz}`, [...(cells.get(`${cx},${cz}`) ?? []), [x, z]]);
    return true;
  });
}

function weightedPick(weights, t) {
  const entries = Object.entries(weights);
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let left = t * total;
  return (entries.find(([, weight]) => (left -= weight) < 0) ?? entries.at(-1))[0];
}

function zoneOf(forest, x, z) {
  return (forest.zones ?? []).find((zone) => insideRing(x, z, zone.ring)) ?? null;
}

function trees(points, row, salt, facing, kitsAt) {
  return points.map(({ x, z, toward, key }) => ({
    x,
    z,
    scale: between(row.scale, hash(key, salt + 2)),
    yaw: facing ? Math.atan2(toward[0], toward[1]) + (hash(key, salt + 3) - 0.5) * 0.6 : hash(key, salt + 3) * Math.PI * 2,
    look: { kit: weightedPick(kitsAt(x, z), hash(key, salt + 4)) },
  }));
}

function shrubs(points, row, salt) {
  return points.map(({ x, z, key }) => ({ x, z, scale: between(row.scale, hash(key, salt + 2)), yaw: hash(key, salt + 3) * Math.PI * 2 }));
}

function herbs(points, forest, salt) {
  const { herb, understory } = forest;
  return points.map(({ x, z, key }) => {
    const broad = hash(key, salt + 5) < herb.broadShare;
    const cells = broad ? understory.broads : understory.ferns;
    return { x, z, scale: between(broad ? herb.broad : herb.fern, hash(key, salt + 2)), yaw: hash(key, salt + 3) * Math.PI, layer: cells[Math.floor(hash(key, salt + 6) * cells.length)], tint: understory.tints[Math.floor(hash(key, salt + 7) * understory.tints.length)] };
  });
}

function crowns(roads, forest, ok) {
  const { crown, salt } = forest;
  const out = [];
  roads.filter((road) => crown.classes.includes(road.class)).forEach((road, roadIndex) => {
    const reach = halfOf(road, forest) + forest.edge.gap[1];
    walk(road.line, crown.spacing, crown.jitter, roadIndex * 6151 + salt.crown, ({ x, z, dx, dz, key }) => {
      if (!ok(x - dz * reach, z + dx * reach) && !ok(x + dz * reach, z - dx * reach)) return;
      const zone = zoneOf(forest, x, z);
      if (hash(key, salt.crown + 5) < (zone?.open ?? crown.open)) return;
      const kits = zone?.crownKits ?? crown.kits;
      out.push({ x, z, y: crown.lift, scale: between(crown.scale, hash(key, salt.crown + 2)), yaw: hash(key, salt.crown + 3) * Math.PI * 2, look: { kit: kits[Math.floor(hash(key, salt.crown + 4) * kits.length)] } });
    });
  });
  return thinned(out, crown.spacing * 0.6);
}

function groveFill(forest, spacing, salt) {
  const out = [];
  (spacing ? forest.groves ?? [] : []).forEach((ring, ringIndex) => {
    const [xs, zs] = [ring.map(([x]) => x), ring.map(([, z]) => z)];
    for (let x = Math.min(...xs); x <= Math.max(...xs); x += spacing) {
      for (let z = Math.min(...zs); z <= Math.max(...zs); z += spacing) {
        const key = salt + ringIndex * 7919 + Math.round(x * 31) * 131 + Math.round(z * 17);
        const spot = { x: x + (hash(key, 1) - 0.5) * spacing, z: z + (hash(key, 2) - 0.5) * spacing, key };
        if (insideRing(spot.x, spot.z, ring)) out.push(spot);
      }
    }
  });
  return out;
}

export function planForest(plan, probe, forest) {
  if (!forest) return null;
  const ok = groundTest(plan, probe, forest);
  const roads = plan.roads.filter((road) => forest.roads.includes(road.class) && !road.deck);
  const keep = (points, gap) => thinned(points.filter(({ x, z }) => ok(x, z)), gap);
  const { edge, deep, shrub, herb, salt } = forest;
  const edgeSpots = keep(sideRow(roads, forest, edge, edge.gap, salt.edge), edge.spacing * 0.55);
  const deepSpots = keep(deep.bands.flatMap((band, index) => sideRow(roads, forest, deep, band, salt.deep + index)), deep.spacing * 0.6);
  const kitsOf = (row, part) => (x, z) => zoneOf(forest, x, z)?.[part] ?? row.kits;
  const edgeTrees = trees(edgeSpots, edge, salt.edge, true, kitsOf(edge, "edge"));
  const hedge = forest.hedge ? keep(sideRow(roads, forest, forest.hedge, forest.hedge.gap, salt.hedge), forest.hedge.spacing * 0.5).filter(({ x, z }) => zoneOf(forest, x, z)?.hedge) : [];
  return Object.freeze({
    edge: edgeTrees,
    deep: trees(deepSpots, deep, salt.deep, false, kitsOf(deep, "deep")),
    shrubs: [...shrubs(keep([...sideRow(roads, forest, shrub, shrub.gap, salt.shrub), ...groveFill(forest, forest.groveFill?.shrub, salt.shrub)], shrub.spacing * 0.5), shrub, salt.shrub), ...shrubs(hedge, forest.hedge ?? shrub, salt.hedge)],
    herbs: herbs(keep([...sideRow(roads, forest, herb, herb.gap, salt.herb), ...groveFill(forest, forest.groveFill?.herb, salt.herb)], herb.spacing * 0.45), forest, salt.herb),
    crowns: crowns(roads, forest, ok),
    obstacles: edgeTrees.map(({ x, z, scale }) => ({ x, z, radius: edge.obstacle * scale })),
  });
}
