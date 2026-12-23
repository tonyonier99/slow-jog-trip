// 規則見 docs/技術規範.md 第 9 節第 73、81、92 條：沿路兩側排山林（路邊立體樹、後排樹牆、林下灌木與葉片卡、路面上方樹冠）。不引入 three。
import { ROADS } from "./cityConfig.js";
import { hash, insideRing, openRing } from "./planMath.js";
import { ringTester } from "./ringIndex.js";
import { clearOfFixtures, litterClear, litterSpots, rowsAsThicket, thicketSpots, wildShrubs } from "./hillThicketPlan.js";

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

function trees(points, row, salt, facing, kitsAt, scaleAt = () => row.scale) {
  return points.map(({ x, z, toward, key, solid }) => ({
    x,
    z,
    ...(solid ? { solid } : {}),
    scale: between(scaleAt(x, z), hash(key, salt + 2)),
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

// forest.rows：沿一條線（離線 offset 公尺）種一排灌木，例如花台裡的灌木；segment 是花台的有／無格（見 docs/技術規範.md 第 9 節第 96 條）。
const inSegment = (segment, along) => !segment || Math.floor(along / segment.step) % (segment.on + segment.off) < segment.on;

function rowSpots(row, rowIndex) {
  const out = [];
  let along = 0;
  row.line.slice(1).forEach((to, index) => {
    const from = row.line[index];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [dx, dz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
    for (let s = row.spacing / 2; s < length; s += row.spacing) {
      const key = rowIndex * 7907 + Math.round((along + s) * 10);
      if (inSegment(row.segment, along + s)) out.push({ x: from[0] + dx * s + dz * row.side * row.offset, z: from[1] + dz * s - dx * row.side * row.offset, key });
    }
    along += length;
  });
  return out;
}

// row.mix：同一排混種灌木（shrub）、蕨類（fern）、大葉（broad），沒設定全是灌木；row.tints 讓灌木深淺不一（見 docs/技術規範.md 第 9 節第 98 條）。
const rowSpotsAll = (rows, salt) => (rows ?? []).flatMap((row, index) => rowSpots(row, index).map((spot) => ({ ...spot, row, kind: weightedPick(row.mix ?? { shrub: 1 }, hash(spot.key, salt + 9)) })));

function rowShrubs(rows, salt) {
  return rowSpotsAll(rows, salt)
    .filter(({ kind }) => kind === "shrub")
    .map(({ x, z, key, row }) => ({ ...shrubs([{ x, z, key }], row, salt)[0], y: row.lift, ...(row.tints ? { tint: row.tints[Math.floor(hash(key, salt + 7) * row.tints.length)] } : {}) }));
}

function rowHerbs(rows, forest, salt) {
  const { understory } = forest;
  return rowSpotsAll(rows, salt)
    .filter(({ kind }) => kind !== "shrub")
    .map(({ x, z, key, row, kind }) => {
      const cells = kind === "broad" ? understory.broads : understory.ferns;
      return { x, z, y: row.lift, scale: between(row.herbScale, hash(key, salt + 2)), yaw: hash(key, salt + 3) * Math.PI, layer: cells[Math.floor(hash(key, salt + 6) * cells.length)], tint: understory.tints[Math.floor(hash(key, salt + 7) * understory.tints.length)] };
    });
}

// forest.deepShrub：林子深處（離路 bands 公尺）也種灌木，遠看不會只剩一片落葉地；只種在 zones 列的林區（擋土牆上方的貼片會穿出牆面）。見 docs/技術規範.md 第 9 節第 98 條；沒設定照舊。
function deepShrubs(roads, forest, keep) {
  const row = forest.deepShrub;
  if (!row) return [];
  const salt = forest.salt.shrub + 11;
  const inZone = ({ x, z }) => row.zones.includes(zoneOf(forest, x, z)?.name);
  return shrubs(keep(row.bands.flatMap((band, index) => sideRow(roads, forest, row, band, salt + index)), row.spacing * 0.5).filter(inZone), row, salt);
}

// forest.sightlines：視線兩側 trees 公尺內不種樹、shrubs 公尺內的灌木壓到 shrubScale 以下（雕塑視線；見 docs/技術規範.md 第 9 節第 135 條）；沒設定照舊。
function sightOf(line, x, z) {
  const [dx, dz] = [line.to[0] - line.from[0], line.to[1] - line.from[1]];
  const span = dx * dx + dz * dz;
  const along = ((x - line.from[0]) * dx + (z - line.from[1]) * dz) / span;
  const side = Math.abs((x - line.from[0]) * dz - (z - line.from[1]) * dx) / Math.sqrt(span);
  return along > line.along[0] && along < line.along[1] ? side : Infinity;
}

const sightHit = (forest, x, z, reach) => (forest.sightlines ?? []).find((line) => sightOf(line, x, z) < line[reach]) ?? null;
const clearSight = (forest, list) => list.filter(({ x, z }) => !sightHit(forest, x, z, "trees"));
// 見 docs/技術規範.md 第 9 節第 174 條。
const lowSight = (forest, list) =>
  list.map((item) => {
    const line = sightHit(forest, item.x, item.z, "shrubs");
    return line ? { ...item, scale: Math.min(item.scale, line.shrubScale) } : item;
  });

// forest.specimens：指定位置、種類、大小的單棵樹（路口高島的大榕樹；見 docs/技術規範.md 第 9 節第 140 條），不受林區、空地與視線規則影響；沒設定照舊。
const specimens = (forest) => (forest.specimens ?? []).map(({ at, kit, scale, yaw, dim, squash }) => ({ x: at[0], z: at[1], scale, yaw, look: { kit }, ...(squash ? { squash } : {}), ...(dim ? { tint: 0xffffff, dim } : {}) }));

// forest.shade：見 docs/技術規範.md 第 9 節第 174 條「第四輪」；圈內的樹、灌木、草葉色乘 dim，沒設照舊。
const WHITE = 0xffffff;
const channels = (hex) => [16, 8, 0].map((shift) => (hex >> shift) & 255);
const dimmed = (hex, dim) => channels(hex).reduce((sum, value) => sum * 256 + Math.round(value * dim), 0);

// zone.dims：某區某種樹的葉色壓暗（見 docs/技術規範.md 第 9 節第 217 條）；沒設照舊。
function toned(forest, list) {
  return list.map((item) => {
    const dim = zoneOf(forest, item.x, item.z)?.dims?.[item.look.kit];
    return dim ? { ...item, tint: item.tint ?? WHITE, dim } : item;
  });
}

function shaded(forest, list, tree = false) {
  if (!forest.shade) return list;
  return list.map((item) => {
    const hit = forest.shade.find(({ ring }) => insideRing(item.x, item.z, ring));
    if (!hit) return item;
    return tree ? { ...item, tint: item.tint ?? WHITE, dim: item.dim ?? hit.dim } : { ...item, tint: dimmed(item.tint ?? WHITE, hit.dim) };
  });
}

// 路邊一排加林子深處幾排（wild.deep）；深處只種在 zones 列的林區，同第 98 條。
function wildPoints(roads, forest, keep) {
  const { wild } = forest;
  const { deep } = wild;
  const inner = deep.bands.flatMap((band, index) => sideRow(roads, forest, deep, band, wild.salt + 5 + index)).filter(({ x, z }) => deep.zones.includes(zoneOf(forest, x, z)?.name));
  return [...keep(sideRow(roads, forest, wild, wild.gap, wild.salt), wild.spacing * 0.5), ...keep(inner, deep.spacing * 0.5)];
}

// forest.thicket、wild、litter：見 docs/技術規範.md 第 9 節第 217 條；沒設照舊。
function wildGrowth(roads, forest, { keep, near, spill, onRoad }) {
  const { thicket, wild, litter } = forest;
  if (!thicket) return { thicket: [], wild: [], litter: [] };
  const free = clearOfFixtures(forest.fixtures);
  const rowOf = (lines, ok, clear = free) => (row, salt) => thinned(sideRow(lines, forest, row, row.gap, salt).filter(({ x, z }) => ok(x, z) && clear(x, z)), row.spacing * 0.45);
  const groves = keep(groveFill(forest, forest.groveFill?.herb, thicket.salt), forest.herb.spacing * 0.45);
  const shrubSpots = wild ? wildPoints(roads, forest, keep) : [];
  return {
    thicket: shaded(forest, lowSight(forest, [...thicketSpots(thicket, rowOf(roads, near), groves), ...rowsAsThicket(thicket, rowHerbs(forest.rows, forest, forest.salt.shrub + 5), forest.understory.broads)])),
    wild: shaded(forest, lowSight(forest, wild ? wildShrubs(wild, thicket, shrubSpots, weightedPick) : []), true),
    litter: litter ? shaded(forest, litterSpots(litter, rowOf(roads.filter((road) => litter.classes.includes(road.class)), spill, litterClear(forest.fixtures)), onRoad)) : [],
  };
}

// 見 docs/技術規範.md 第 9 節第 217 條：草與落葉可以貼到路邊，落葉再往路面撒出去一點。
function edgeTests(plan, probe, forest) {
  const open = { ...forest, roadClear: 0, buildingClear: forest.thicket?.buildingClear ?? forest.buildingClear };
  return { near: groundTest(plan, probe, open), spill: groundTest(plan, { ...probe, onRoadSurface: () => false }, open), onRoad: probe.onRoadSurface };
}

export function planForest(plan, probe, forest) {
  if (!forest) return null;
  const ok = groundTest(plan, probe, forest);
  const roads = plan.roads.filter((road) => forest.roads.includes(road.class) && !road.deck);
  const keep = (points, gap) => thinned(points.filter(({ x, z }) => ok(x, z)), gap);
  const { edge, deep, shrub, herb, salt } = forest;
  const edgeSpots = keep(sideRow(roads, forest, edge, edge.gap, salt.edge), edge.spacing * 0.55);
  const deepSpots = keep(deep.bands.flatMap((band, index) => sideRow(roads, forest, deep, band, salt.deep + index).map((spot) => ({ ...spot, solid: index < (deep.solidBands ?? 0) }))), deep.spacing * 0.6);
  const kitsOf = (row, part) => (x, z) => zoneOf(forest, x, z)?.[part] ?? row.kits;
  const scaleOf = (row, part) => (x, z) => zoneOf(forest, x, z)?.scales?.[part] ?? row.scale;
  const groveRow = forest.groveTrees;
  const groveSpots = groveRow ? keep(groveFill(forest, groveRow.spacing, salt.edge + 3), groveRow.spacing * 0.6) : [];
  const edgeTrees = [...clearSight(forest, [...trees(edgeSpots, edge, salt.edge, true, kitsOf(edge, "edge"), scaleOf(edge, "edge")), ...(groveRow ? trees(groveSpots, groveRow, salt.edge + 3, false, () => groveRow.kits) : [])]), ...specimens(forest)];
  const hedge = forest.hedge ? keep(sideRow(roads, forest, forest.hedge, forest.hedge.gap, salt.hedge), forest.hedge.spacing * 0.5).filter(({ x, z }) => zoneOf(forest, x, z)?.hedge) : [];
  const roadShrubs = forest.thicket ? [] : [...sideRow(roads, forest, shrub, shrub.gap, salt.shrub), ...groveFill(forest, forest.groveFill?.shrub, salt.shrub)];
  const roadHerbs = forest.thicket ? [] : [...sideRow(roads, forest, herb, herb.gap, salt.herb), ...groveFill(forest, forest.groveFill?.herb, salt.herb)];
  // deepShrub.clear：離任何一條路都要這麼遠（彎道內側會離另一段很近）；見 docs/技術規範.md 第 9 節第 217 條，沒設照舊。
  const far = forest.deepShrub?.clear ? groundTest(plan, probe, { ...forest, roadClear: forest.deepShrub.clear }) : ok;
  const keepDeep = (points, gap) => thinned(points.filter(({ x, z }) => far(x, z)), gap);
  return Object.freeze({
    ...wildGrowth(roads, forest, { keep, ...edgeTests(plan, probe, forest) }),
    edge: shaded(forest, toned(forest, edgeTrees), true),
    deep: shaded(forest, toned(forest, clearSight(forest, trees(deepSpots, deep, salt.deep, false, kitsOf(deep, "deep"), scaleOf(deep, "deep")))), true),
    shrubs: shaded(forest, lowSight(forest, [...shrubs(keep(roadShrubs, shrub.spacing * 0.5), shrub, salt.shrub), ...deepShrubs(roads, forest, keepDeep), ...shrubs(hedge, forest.hedge ?? shrub, salt.hedge), ...rowShrubs(forest.rows, salt.shrub + 5)]), true),
    herbs: shaded(forest, [...herbs(keep(roadHerbs, herb.spacing * 0.45), forest, salt.herb), ...(forest.thicket ? [] : rowHerbs(forest.rows, forest, salt.shrub + 5))]),
    crowns: crowns(roads, forest, ok).filter(({ x, z }) => !sightHit(forest, x, z, "crowns")),
    obstacles: edgeTrees.map(({ x, z, scale }) => ({ x, z, radius: edge.obstacle * scale })),
  });
}
