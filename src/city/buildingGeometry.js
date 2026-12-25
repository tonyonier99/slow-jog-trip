import * as THREE from "three";
import { isGlassAt } from "./glassTones.js";
import { BUILDING_LEVELS, CITY, FACADE } from "./cityConfig.js";
import { arcadeBack, hasArcade, pushArcade } from "./arcade.js";
import { createDetailBuffers, tiledInto, tiledMeshes } from "./detailBuffers.js";
import { districtFinder, roofOf } from "./districts/index.js";
import { windowOf } from "./facadeLayout.js";
import { cleanRing, hash, ringArea, ringCenter } from "./planMath.js";
import { roofTilesOf } from "./roofTiles.js";
import { dressOf } from "./buildingDress.js";
import { DRESS } from "./dressConfig.js";
import { asDrawn, namedLookOf } from "./buildingLooks.js";
import { cladCodeOf, cladOf, cladToneOf } from "./houseClad.js";
import { ROW, roofKindOf, rowVariant, rowWindowCode, withRowUnits } from "./rowLayout.js";
import { rampEaves, rampHeight, rampOf, rampRoofTriangles } from "./rampRoof.js";
import { groundOpenings } from "./groundLayout.js";
import { withShadowProxy } from "./shadowProxy.js";
import { splitIntoTiles } from "./tileSplit.js";
import { QUALITY } from "../quality.js";
import { pushGroundStrip } from "./groundWalls.js";
import { groundKnots, liftFrom, storeyLift } from "./storeyLift.js";
import { brightBuffers, brightSeed, brightSizes, liftOf } from "./facadeBright.js";
import { edgeWindowSeed, isBlankEdge, wallEdgeOf } from "./edgeWindows.js";

const MIN_RING_POINTS = 3;
const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);
const NOT_FACADE = Object.freeze([0, 0, 0]);
const GLASS_PART = Object.freeze([-1, 0, 0]);
const NO_WINDOW = Object.freeze([0, 0, 0]);
const UP = Object.freeze([0, 1, 0]);
const NO_GRILLE = 2;
const NO_GROUND = Object.freeze([-1, 0, 0, 0]);

function levelsFor(building, index, area) {
  if (building.levels) return building.levels;
  const [low, high] = (CITY.levelBands ?? BUILDING_LEVELS).find((band) => area <= band.maxArea).levels;
  return low + Math.floor(hash(index, 1) * (high - low + 1));
}

function districtLevels(district, building, index, area) {
  if (!district.levels) return levelsFor(building, index, area);
  if (building.levels && building.levels <= (district.keepLevelsUpTo ?? 0)) return building.levels;
  return district.levels[0] + Math.floor(hash(index, 1) * (district.levels[1] - district.levels[0] + 1));
}

function signedArea(ring) {
  return ring.reduce((sum, [x, z], index) => {
    const [nextX, nextZ] = ring[(index + 1) % ring.length];
    return sum + x * nextZ - nextX * z;
  }, 0);
}

function walledIn(probe, mid, normal) {
  const reached = FACADE.sightSteps
    .map((share) => [mid[0] + normal[0] * FACADE.streetProbe * share, mid[1] + normal[1] * FACADE.streetProbe * share])
    .find(([x, z]) => probe.inBuilding(x, z) || probe.roadKindAt(x, z) !== null);
  return Boolean(reached) && probe.inBuilding(...reached);
}

const arcadeAllowed = (named, use) => !CITY.arcade?.uses || (CITY.arcade.uses.includes(use) && !named?.name && !named?.names && named?.shop !== false);

const pickOf = (list, index, salt) => (list?.length ? list[Math.floor(hash(index, salt) * list.length)] : null);

export function describeBuildings(plan, probe) {
  const districtAt = districtFinder(plan);
  return plan.buildings
    .map((building, position) => {
      const index = building.order ?? position;
      const raw = cleanRing(building.ring);
      if (raw.length < MIN_RING_POINTS) return null;
      const ring = signedArea(raw) > 0 ? [...raw].reverse() : raw;
      const center = ringCenter(ring);
      const district = districtAt(center, building);
      const named = namedLookOf(building, center);
      const levels = named?.levels ?? (district ? districtLevels(district, building, index, ringArea(ring)) : levelsFor(building, index, ringArea(ring)));
      const look = { ...CITY, ...(district ?? {}) };
      const edges = ring.map((a, edge) => {
        const b = ring[(edge + 1) % ring.length];
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const normal = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const walled = walledIn(probe, mid, normal);
        const kind = walled ? null : probe.roadKindAt(mid[0] + normal[0] * FACADE.streetProbe, mid[1] + normal[1] * FACADE.streetProbe);
        const street = (CITY.arcade?.streets || CITY.houseKit) && kind !== null ? probe.streetNameAt(mid[0] + normal[0] * FACADE.streetProbe, mid[1] + normal[1] * FACADE.streetProbe) : null;
        const shop = district?.shopFront === false || named?.shop === false ? false : (Boolean(district?.shopFront) && kind !== null) || FACADE.shopKinds.includes(kind) || (Boolean(CITY.arcade?.streets?.includes(street)) && arcadeAllowed(named, building.use)) || (kind === "lane" && hash(index, 11) < FACADE.laneShopShare);
        return { a, b, length, normal, mid, shop, kind, street, arcadeOk: arcadeAllowed(named, building.use), faces: kind !== null, open: !walled && !probe.inBuilding(mid[0] + normal[0] * FACADE.streetProbe, mid[1] + normal[1] * FACADE.streetProbe) };
      });
      const opening = named?.window ? { ...windowOf(index, look), ...named.window } : windowOf(index, look);
      const clad = cladOf(named, index);
      const wall = clad?.wall ?? named?.wall ?? pickOf(named?.walls, index, 4) ?? district?.wallFor?.(building, index) ?? pickOf(look.wallTextures, index, 4);
      const rowEdges = withRowUnits({ use: building.use, levels, units: building.units, name: building.name, area: ringArea(ring) }, edges);
      const roof = roofKindOf(ring, edges, named, index);
      return { index, ring, levels, storeys: named?.ramp ? null : building.storeys ?? null, edges: rowEdges, district, named, roof, variant: rowVariant(index), use: building.use, name: building.name, opening, wall, clad, center, tone: clad?.tone ?? named?.tone ?? pickOf(named?.tones, index, 2) ?? pickOf(look.tones, index, 2) };
    })
    .filter(Boolean);
}

function createBuffers() {
  return { position: [], normal: [], uv: [], color: [], aFacade: [], aSeed: [], aWindow: [], ...(CITY.houseKit ? { aGround: [] } : {}), ...brightBuffers() };
}

function pushVertex(buffers, [x, y, z], [nx, ny, nz], [u, v], color, facade, seed) {
  buffers.position.push(x, y, z);
  buffers.normal.push(nx, ny, nz);
  buffers.uv.push(u, v);
  buffers.color.push(color.r, color.g, color.b);
  buffers.aFacade.push(...facade);
  buffers.aSeed.push(seed.value ?? seed);
  buffers.aWindow.push(...(seed.window ?? NO_WINDOW));
  buffers.aGround?.push(...(seed.ground ?? NO_GROUND));
  buffers.aBright?.push(seed.bright ?? 0);
}

const EDGE_OUT = 0.02;

function ridgeAxis(building) {
  const facing = building.edges.filter((edge) => edge.faces);
  const longest = (facing.length > 0 ? facing : building.edges).reduce((best, edge) => (edge.length > best.length ? edge : best));
  return [(longest.b[0] - longest.a[0]) / longest.length, (longest.b[1] - longest.a[1]) / longest.length];
}

function gableRidge(building) {
  const axis = ridgeAxis(building);
  const [cx, cz] = building.center;
  return building.ring.map(([x, z]) => {
    const along = (x - cx) * axis[0] + (z - cz) * axis[1];
    return [cx + axis[0] * along, cz + axis[1] * along];
  });
}

function hipRidge(building) {
  const axis = ridgeAxis(building);
  const [cx, cz] = building.center;
  const along = building.ring.map(([x, z]) => (x - cx) * axis[0] + (z - cz) * axis[1]);
  const across = building.ring.map(([x, z]) => Math.abs((x - cx) * -axis[1] + (z - cz) * axis[0]));
  const reach = Math.max(0, Math.max(...along.map(Math.abs)) - Math.max(...across));
  return along.map((value) => {
    const kept = Math.min(reach, Math.max(-reach, value));
    return [cx + axis[0] * kept, cz + axis[1] * kept];
  });
}

const isPitched = (building) => roofOf(building) !== null;
const ROOF_CODE_SLOT = 1;

function wallTop(building) {
  const rim = isPitched(building) ? 0 : building.levels >= FACADE.parapetFromLevels ? FACADE.parapet : FACADE.eave;
  return building.levels * CITY.levelHeight + rim;
}

function wallQuad(buffers, { a, b, length, normal, from = 0 }, [low, high, highB = high], paint) {
  const corners = [[a[0], low, a[1], from, low], [b[0], low, b[1], from + length, low], [b[0], highB, b[1], from + length, highB], [a[0], high, a[1], from, high]];
  QUAD.forEach((corner) => {
    const [x, y, z, u, v] = corners[corner];
    pushVertex(buffers, [x, y, z], [normal[0], 0, normal[1]], [u, v], paint.color, paint.facade, paint.seed);
  });
}


function wallBands(building, from, top) {
  const cuts = building.storeys ? groundKnots(building.storeys).map(([at]) => at).filter((at) => at > from && at < top) : [];
  const marks = [from, ...cuts, top];
  return marks.slice(1).map((high, index) => [marks[index], high]);
}

function edgeSeed(seed, edge, building) {
  if (!edge.rowUnits && !building.clad) return seed;
  const [wide, tall, flags] = seed.window;
  return { ...seed, window: [wide, tall, rowWindowCode(flags, building.variant, edge.rowUnits ?? 0) + cladCodeOf(building.clad, edge)] };
}

const frontOf = (edge) => (edge.shop ? 1 : edge.rowUnits && edge.faces ? ROW.frontFlag : 0);

const wallColor = (building, edge) => new THREE.Color(cladToneOf(building, edge)).multiplyScalar(liftOf(building));

function pushWalls(buffers, building, seed) {
  const top = wallTop(building);
  building.edges.forEach((edge) => {
    const windowless = building.district?.windows === false || building.named?.windows === false || isBlankEdge(building, edge);
    const paint = { color: wallColor(building, edge), seed: brightSeed(edgeSeed(edgeWindowSeed(seed, edge, building), edge, building), building), facade: [edge.length, frontOf(edge), windowless ? 0 : building.levels] };
    const ramp = rampOf(building);
    if (ramp) {
      wallQuad(buffers, edge, [0, rampHeight(ramp, edge.a), rampHeight(ramp, edge.b)], paint);
      return;
    }
    const openings = groundOpenings(building, edge);
    if (!hasArcade(edge)) {
      if (openings) pushGroundStrip(buffers, edge, [0, CITY.levelHeight], openings, paint, wallQuad);
      const face = wallEdgeOf(building, edge);
      wallBands(building, openings ? CITY.levelHeight : 0, top).forEach((band) => wallQuad(buffers, face, band, paint));
      return;
    }
    wallQuad(buffers, edge, [CITY.arcade.clear, top], paint);
    if (openings) pushGroundStrip(buffers, arcadeBack(edge), [0, CITY.arcade.clear], openings, paint, wallQuad);
    else wallQuad(buffers, arcadeBack(edge), [0, CITY.arcade.clear], paint);
    pushArcade(buffers, edge, { color: paint.color.clone().multiplyScalar(CITY.arcade.shade), seed: paint.seed, facade: NOT_FACADE });
  });
}


function pushCap(put, ring, height) {
  const contour = ring.map(([x, z]) => new THREE.Vector2(x, z));
  THREE.ShapeUtils.triangulateShape(contour, []).forEach((triangle) => {
    const [p, q, r] = triangle.map((corner) => ring[corner]);
    const facesUp = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0;
    (facesUp ? triangle : [...triangle].reverse()).forEach((corner) => {
      const [x, z] = ring[corner];
      put([x, height, z], UP);
    });
  });
}

function faceNormal([a, b, , d], outward) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
  const cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const length = Math.hypot(...cross);
  if (length === 0) return [outward[0], 0, outward[1]];
  const sign = cross[1] < 0 || (cross[1] === 0 && cross[0] * outward[0] + cross[2] * outward[1] < 0) ? -1 : 1;
  return cross.map((value) => (value * sign) / length);
}

function pushEaveEdge(puts, [outA, outB, innerB, innerA], normal) {
  const low = (point) => [point[0], point[1] - puts.edgeTall, point[2]];
  const flat = [normal[0], 0, normal[1]];
  [[low(outA), low(outB), outB, outA]].forEach((quad) => QUAD.forEach((corner) => puts.edge(quad[corner], flat)));
  const span = Math.hypot(outB[0] - outA[0], outB[2] - outA[2]);
  const side = [(outB[0] - outA[0]) / span, 0, (outB[2] - outA[2]) / span];
  [[outB, innerB, 1], [innerA, outA, -1]].forEach(([from, to, sign]) => {
    const push = (point) => [point[0] + side[0] * sign * EDGE_OUT, point[1], point[2] + side[2] * sign * EDGE_OUT];
    const quad = [low(push(from)), low(push(to)), push(to), push(from)];
    QUAD.forEach((corner) => puts.edge(quad[corner], side.map((value) => value * sign)));
  });
}

function pushEave(puts, [a, b, innerB, innerA], normal, facing, overhang) {
  const run = Math.abs((innerA[0] - a[0]) * normal[0] + (innerA[2] - a[2]) * normal[1]);
  if (run === 0) return;
  const drop = (overhang * (innerA[1] - a[1])) / run;
  const out = (point) => [point[0] + normal[0] * overhang, point[1] - drop, point[2] + normal[1] * overhang];
  const top = [out(a), out(b), b, a];
  const under = [a, b, out(b), out(a)];
  QUAD.forEach((corner) => puts.roof(top[corner], facing));
  if (puts.edge) pushEaveEdge(puts, [out(a), out(b), innerB, innerA], normal);
  QUAD.forEach((corner) => puts.wall(under[corner], facing.map((value) => -value)));
}

function pushSlopes(puts, building, ridge, base, rise, overhang = 0) {
  building.edges.forEach(({ a, b, normal }, edge) => {
    const innerA = ridge[edge];
    const innerB = ridge[(edge + 1) % ridge.length];
    const corners = [[a[0], base, a[1]], [b[0], base, b[1]], [innerB[0], base + rise, innerB[1]], [innerA[0], base + rise, innerA[1]]];
    const facing = faceNormal(corners, normal);
    const put = facing[1] < FACADE.gableEndBelow ? puts.wall : puts.roof;
    QUAD.forEach((corner) => put(corners[corner], facing));
    if (overhang > 0 && facing[1] >= FACADE.gableEndBelow) pushEave(puts, corners, normal, facing, overhang);
  });
}

const wallPut = (buffers, color, seed) => (position, normal) => pushVertex(buffers, position, normal, [position[0], position[2]], color, NOT_FACADE, seed);

const tilePut = (tiles, color) => (position, normal) => {
  tiles.position.push(...position);
  tiles.normal.push(...normal);
  tiles.color.push(color.r, color.g, color.b);
};

function banded(building) {
  const spec = CITY.roofBands;
  if (!spec) return false;
  if (spec.uses.includes(building.use) || spec.names.some((part) => building.name?.includes(part))) return true;
  return building.levels >= spec.minLevels && hash(building.index, spec.salt) < spec.share;
}

const nudged = (edge, by) => ({ ...edge, a: [edge.a[0] + edge.normal[0] * by, edge.a[1] + edge.normal[1] * by], b: [edge.b[0] + edge.normal[0] * by, edge.b[1] + edge.normal[1] * by] });

function roofBandsOf(building) {
  if (building.named?.roofBands) return building.named.roofBands;
  return banded(building) ? CITY.roofBands.bands : null;
}

function pushRoofBands(buffers, building, seed) {
  const bands = roofBandsOf(building);
  if (!bands || rampOf(building)) return;
  const { nudge } = CITY.roofBands;
  bands.reduce((upper, { color, height }) => {
    const paint = { color: new THREE.Color(color), seed, facade: NOT_FACADE };
    building.edges.forEach((edge) => wallQuad(buffers, nudged(edge, nudge), [upper - height, upper], paint));
    return upper - height;
  }, wallTop(building));
}

function patternPut(buffers, color, seed, building) {
  const axis = ridgeAxis(building);
  const facade = [0, -building.roof.pattern, 0];
  return (position, normal) => pushVertex(buffers, position, normal, [position[0] * axis[0] + position[2] * axis[1], position[2] * axis[0] - position[0] * axis[1]], color, facade, seed);
}

function roofPuts(buffers, tiled, building, seed, plain) {
  const tiles = roofTilesOf(building);
  if (tiles) return { roof: tilePut(tiledInto(tiled, tiles.texture), tiles.tint), wall: wallPut(buffers, new THREE.Color(building.tone), seed) };
  const kind = building.roof;
  if (!kind) return { roof: plain, wall: plain };
  const roof = kind.pattern >= ROOF_CODE_SLOT ? patternPut(buffers, new THREE.Color(kind.color), seed, building) : plain;
  return { roof, wall: kind.gableTone ? wallPut(buffers, new THREE.Color(building.tone), seed) : plain };
}

function pushUpTriangle(buffers, { points, normal, color }, seed) {
  const [p, q, r] = points;
  const up = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]);
  (up > 0 ? [0, 1, 2] : [0, 2, 1]).forEach((corner) => pushVertex(buffers, points[corner], normal, [points[corner][0], points[corner][2]], color, NOT_FACADE, seed));
}

function pushRampRoof(buffers, building, seed) {
  rampRoofTriangles(building).forEach((triangle) => pushUpTriangle(buffers, triangle, seed));
  rampEaves(building).forEach(({ quad, normal, color }) => QUAD.forEach((corner) => pushVertex(buffers, quad[corner], normal, [quad[corner][0], quad[corner][1]], color, NOT_FACADE, seed)));
}

function pushRoof(buffers, tiled, building, seed) {
  if (rampOf(building)) {
    pushRampRoof(buffers, building, seed);
    return;
  }
  const look = { ...CITY, ...(building.district ?? {}) };
  const plain = wallPut(buffers, new THREE.Color(building.roof?.color ?? look.roofColor), seed);
  if (!isPitched(building)) {
    pushCap(plain, building.ring, building.levels * CITY.levelHeight);
    return;
  }
  const { inset, rise, gable, overhang, hip, edge } = roofOf(building);
  const [cx, cz] = building.center;
  const ridge = gable ? gableRidge(building) : hip ? hipRidge(building) : building.ring.map(([x, z]) => [x + (cx - x) * inset, z + (cz - z) * inset]);
  const base = wallTop(building);
  const { roof, wall } = roofPuts(buffers, tiled, building, seed, plain);
  pushSlopes({ roof, wall, ...(edge ? { edge: wallPut(buffers, new THREE.Color(edge.color), seed), edgeTall: edge.tall } : {}) }, building, ridge, base, rise, overhang);
  pushCap(roof, ridge, base + rise);
}

const metricUvOf = ([x, y, z], [nx, ny, nz]) => (Math.abs(ny) >= 0.5 ? [x, z] : [x * -nz + z * nx, y]);

function pushDress(buffers, building, seed) {
  const dress = dressOf(building, building.tone, { top: wallTop(building), flat: !isPitched(building) && !rampOf(building) });
  const lit = brightSeed(seed, building);
  const lift = liftOf(building);
  for (let at = 0; at < dress.position.length; at += 3) {
    const position = dress.position.slice(at, at + 3);
    const normal = dress.normal.slice(at, at + 3);
    const [r, g, b] = dress.color.slice(at, at + 3).map((part) => part * lift);
    pushVertex(buffers, position, normal, metricUvOf(position, normal), { r, g, b }, isGlassAt(dress, at / 3) ? GLASS_PART : NOT_FACADE, lit);
  }
}

function toMesh(buffers, material) {
  const geometry = new THREE.BufferGeometry();
  const sizes = { position: 3, normal: 3, uv: 2, color: 3, aFacade: 3, aSeed: 1, aWindow: 3, ...(buffers.aGround ? { aGround: 4 } : {}), ...brightSizes(buffers) };
  Object.entries(sizes).forEach(([name, size]) => geometry.setAttribute(name, new THREE.Float32BufferAttribute(buffers[name], size)));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buffersFor(byWall, wall) {
  if (!byWall.has(wall)) byWall.set(wall, createBuffers());
  return byWall.get(wall);
}

export function buildBuildings(buildings, materials, roofs) {
  const byWall = new Map();
  const tiled = createDetailBuffers();
  buildings.map(asDrawn).forEach((building) => {
    const walls = buffersFor(byWall, building.wall);
    const opening = building.opening;
    const seed = { value: hash(building.index, 3) * 100, window: [opening.wide, opening.tall, (opening.lightFrame ? 1 : 0) + (building.named?.grille === false ? NO_GRILLE : 0)] };
    const from = walls.position.length;
    pushWalls(walls, building, seed);
    pushRoofBands(walls, building, seed);
    pushRoof(walls, tiled, building, seed);
    if (building.storeys) liftFrom(walls.position, from, storeyLift(building));
    if (CITY.dress) pushDress(buffersFor(byWall, DRESS.wall), building, seed);
  });
  const group = new THREE.Group();
  const wallTiles = CITY.wallTileTiers.includes(QUALITY.id);
  const wallTile = QUALITY.id === "low" ? CITY.lowWallTileSize : (CITY.wallTileSize ?? CITY.tileSize);
  byWall.forEach((buffers, wall) => group.add(wallTiles ? splitIntoTiles(toMesh(buffers, materials[wall]), wallTile) : toMesh(buffers, materials[wall])));
  tiledMeshes(tiled, roofs).forEach((mesh) => group.add(mesh));
  return withShadowProxy(group, { tiled: true });
}
