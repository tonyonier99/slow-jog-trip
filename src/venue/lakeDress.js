import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { box, piece } from "../city/landmarkParts.js";
import { hash, insideRing } from "../city/planMath.js";
import { CITY } from "../city/cityConfig.js";
import { pondRingsOf } from "../city/pondConfig.js";
import { WATERSIDE } from "../city/watersideConfig.js";
import { LAKE_DRESS } from "./campusGroundsConfig.js";

const WATER_Y = -WATERSIDE.pondDrop;
const between = ([low, high], share) => low + (high - low) * share;

function corridorPieces({ from, to, width }) {
  const { post, height, every, roof, beam } = LAKE_DRESS.corridor;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [dx, dz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const [sx, sz] = [-dz * (width / 2), dx * (width / 2)];
  const count = Math.max(1, Math.round(length / every));
  const along = (share) => [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
  const posts = Array.from({ length: count + 1 }, (_, index) => along(index / count)).flatMap(([x, z]) => [-1, 1].map((side) => box("timber", [post, height, post], [x + sx * side, 0, z + sz * side])));
  const yaw = Math.atan2(dx, dz);
  const mid = along(0.5);
  const slab = (material, [w, h, d], y) => piece(material, box(material, [w, h, d], [0, y, 0]).geometry.clone().rotateY(yaw).translate(mid[0], 0, mid[1]));
  return [...posts, slab("timber", [width + beam, beam, length + beam], height - beam), slab("roofTile", [width + roof.out * 2, roof.thick, length + roof.out * 2], height)];
}

function pergolaPieces({ from, to, width }) {
  const { post, height, every, beam, slat, slatEvery, deck, look, deckLook } = LAKE_DRESS.pergola;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [dx, dz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const yaw = Math.atan2(dx, dz);
  const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const placed = (material, size, [s, y, t]) => piece(material, box(material, size, [t, y, s]).geometry.clone().rotateY(yaw).translate(mid[0], 0, mid[1]));
  const count = Math.max(1, Math.round(length / every));
  const stations = Array.from({ length: count + 1 }, (_, index) => -length / 2 + (length * index) / count);
  const posts = stations.flatMap((s) => [-1, 1].map((side) => placed(look, [post, height, post], [s, deck.height, (side * width) / 2])));
  const beams = [-1, 1].map((side) => placed(look, [beam, beam * 1.6, length + beam * 4], [0, deck.height + height - beam * 1.6, (side * width) / 2]));
  const slats = Array.from({ length: Math.floor(length / slatEvery) + 1 }, (_, index) => placed(look, [width + beam * 4, slat[1], slat[0]], [-length / 2 + index * slatEvery, deck.height + height, 0]));
  const floor = placed(deckLook, [width + deck.out * 2, deck.height, length + deck.out * 2], [0, 0, 0]);
  return [...posts, ...beams, ...slats, floor];
}

function deckPieces({ ring }) {
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  const [w, d] = [Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)];
  return [box(LAKE_DRESS.deck.material, [w, LAKE_DRESS.deck.height, d], [(Math.max(...xs) + Math.min(...xs)) / 2, 0, (Math.max(...zs) + Math.min(...zs)) / 2])];
}

function roundStone(size, seed, { squash, rough, segments }) {
  const geometry = new THREE.SphereGeometry(1, segments[0], segments[1]);
  const position = geometry.getAttribute("position");
  for (let index = 0; index < position.count; index += 1) {
    const bump = 1 + (hash(seed * 31 + Math.round((position.getX(index) + 2) * 7) * 13 + Math.round((position.getZ(index) + 2) * 7), 5) - 0.5) * rough;
    position.setXYZ(index, position.getX(index) * size * bump, position.getY(index) * size * squash * bump, position.getZ(index) * size * bump * between([0.7, 1.1], hash(seed, 6)));
  }
  geometry.computeVertexNormals();
  return geometry;
}

function angularStone(size, seed, { squash, rough, detail, stretch }) {
  const raw = new THREE.IcosahedronGeometry(1, detail);
  raw.deleteAttribute("normal");
  raw.deleteAttribute("uv");
  const rock = mergeVertices(raw);
  const position = rock.getAttribute("position");
  const [sx, sz] = [between(stretch, hash(seed, 12)), between(stretch, hash(seed, 13))];
  for (let index = 0; index < position.count; index += 1) {
    const bump = 1 + (hash(seed * 131 + index, 14) - 0.5) * 2 * rough;
    position.setXYZ(index, position.getX(index) * size * sx * bump, position.getY(index) * size * squash * bump, position.getZ(index) * size * sz * bump);
  }
  const faceted = rock.toNonIndexed();
  faceted.computeVertexNormals();
  const placed = faceted.getAttribute("position");
  const uv = Float32Array.from({ length: placed.count * 2 }, (_, at) => (at % 2 === 0 ? placed.getX(at >> 1) + placed.getY(at >> 1) : placed.getZ(at >> 1) + placed.getY(at >> 1)));
  faceted.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return faceted;
}

function smoothStone(size, seed, { squash, rough, detail, stretch }) {
  const raw = new THREE.IcosahedronGeometry(1, detail);
  const rock = mergeVertices(raw.deleteAttribute("normal").deleteAttribute("uv"));
  const position = rock.getAttribute("position");
  const [sx, sz] = [between(stretch, hash(seed, 12)), between(stretch, hash(seed, 13))];
  const phases = [17, 18, 19].map((salt) => hash(seed, salt) * Math.PI * 2);
  for (let index = 0; index < position.count; index += 1) {
    const [x, y, z] = [position.getX(index), position.getY(index), position.getZ(index)];
    const bump = 1 + rough * (Math.sin(x * 2.6 + phases[0]) + Math.sin(z * 3.1 + phases[1]) + Math.sin((x + y - z) * 2.2 + phases[2])) / 3;
    position.setXYZ(index, x * size * sx * bump, y * size * squash * bump, z * size * sz * bump);
  }
  rock.computeVertexNormals();
  const uv = Float32Array.from({ length: position.count * 2 }, (_, at) => (at % 2 === 0 ? position.getX(at >> 1) + position.getY(at >> 1) : position.getZ(at >> 1) + position.getY(at >> 1)));
  rock.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return rock.toNonIndexed();
}

const stoneShape = (size, seed, spec) => (spec.smooth ? smoothStone : spec.detail === undefined ? roundStone : angularStone)(size, seed, spec);

function boulder([x, z], size, seed, spec = LAKE_DRESS.stones) {
  const geometry = stoneShape(size, seed, spec);
  const material = spec.materials[Math.floor(hash(seed, 15) * spec.materials.length)];
  const tilt = (hash(seed, 16) - 0.5) * spec.tilt;
  return piece(material, geometry.rotateZ(tilt).rotateY(hash(seed, 7) * Math.PI * 2).translate(x, WATER_Y + size * spec.squash * spec.above, z));
}

function inwardOf(ring, a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const normal = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return insideRing(mid[0] + normal[0] * 0.5, mid[1] + normal[1] * 0.5, ring) ? normal : [-normal[0], -normal[1]];
}

const stonesAlong = (spec, salt) => (ring, ringIndex) => {
  const { every, keep, inset, size } = spec;
  return ring.flatMap((a, index) => {
    const b = ring[(index + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const normal = inwardOf(ring, a, b);
    const slots = Math.floor(length / every);
    return Array.from({ length: slots }, (_, slot) => ({ seed: salt + ringIndex * 1000 + index * 40 + slot, slot }))
      .filter(({ seed, slot }) => hash(seed, 1) < keep && hash(salt + ringIndex * 1000 + index * 40 + Math.floor(slot / spec.run), 9) >= spec.gaps)
      .map(({ seed, slot }) => {
        const share = (slot + hash(seed, 2)) / Math.max(1, slots);
        const reach = between(inset, hash(seed, 3));
        const at = [a[0] + (b[0] - a[0]) * share + normal[0] * reach, a[1] + (b[1] - a[1]) * share + normal[1] * reach];
        return insideRing(at[0], at[1], ring) ? boulder(at, between(size, hash(seed, 4)), seed, spec) : null;
      })
      .filter(Boolean);
  });
};

function lotusPieces(rings) {
  const { clusters, count, radius, spread } = LAKE_DRESS.lotus;
  const mine = clusters.filter(([cx, cz]) => rings.some(({ ring }) => insideRing(cx, cz, ring)));
  return mine.flatMap(([cx, cz], cluster) => Array.from({ length: count }, (_, index) => clusters.indexOf(mine[cluster]) * 100 + index).map((seed) => {
    const angle = hash(seed, 8) * Math.PI * 2;
    const reach = Math.sqrt(hash(seed, 9)) * spread;
    const size = between(radius, hash(seed, 10));
    const leaf = new THREE.CircleGeometry(size, 12, hash(seed, 11) * Math.PI * 2, Math.PI * 1.86).rotateX(-Math.PI / 2);
    return piece("lotus", leaf.translate(cx + Math.cos(angle) * reach, WATER_Y + LAKE_DRESS.lotus.lift, cz + Math.sin(angle) * reach));
  }));
}

function tuftPieces(at, seed, spec) {
  const height = between(spec.height, hash(seed, 21));
  return Array.from({ length: spec.blades }, (_, blade) => {
    const angle = hash(seed + blade, 22) * Math.PI * 2;
    const reach = hash(seed + blade, 23) * spec.spread;
    const tall = height * between([0.7, 1], hash(seed + blade, 24));
    const cone = new THREE.ConeGeometry(between(spec.radius, hash(seed + blade, 25)), tall, spec.sides).translate(0, tall / 2, 0);
    const bent = cone.rotateZ(spec.lean * (hash(seed + blade, 26) - 0.5) * 2).rotateY(angle);
    return piece(spec.material, bent.translate(at[0] + Math.cos(angle) * reach, WATER_Y, at[1] + Math.sin(angle) * reach));
  });
}

const skipped = (skips, [x, z]) => skips.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);

const tuftsAlong = (spec, skips = []) => (ring, ringIndex) => ring.flatMap((a, index) => {
  const b = ring[(index + 1) % ring.length];
  const normal = inwardOf(ring, a, b);
  const slots = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / spec.every);
  const base = spec.salt + ringIndex * 1000 + index * 40;
  return Array.from({ length: slots }, (_, slot) => slot)
    .filter((slot) => hash(base + slot, 1) < spec.keep && hash(base + Math.floor(slot / spec.run), 9) >= spec.gaps)
    .flatMap((slot) => {
      const share = (slot + hash(base + slot, 2)) / Math.max(1, slots);
      const reach = between(spec.out, hash(base + slot, 3));
      const at = [a[0] + (b[0] - a[0]) * share + normal[0] * reach, a[1] + (b[1] - a[1]) * share + normal[1] * reach];
      return insideRing(at[0], at[1], ring) && !skipped(skips, at) ? tuftPieces(at, base + slot, spec) : [];
    });
});

export function lawnRockPieces(rocks) {
  const spec = LAKE_DRESS.lawnRocks;
  return rocks.map(({ at: [x, z], size }, index) => {
    const seed = spec.salt + index;
    const geometry = roundStone(size, seed, spec).rotateY(hash(seed, 7) * Math.PI * 2);
    return piece(spec.material, geometry.translate(x, size * spec.squash * spec.above, z));
  });
}

export function lakeDressPieces(spec) {
  const all = pondRingsOf(spec.venue).map((ring, index) => ({ ring, index }));
  const rings = spec.rings ? all.filter(({ index }) => spec.rings.includes(index)) : all;
  const soft = CITY.pondWater?.soft ?? [];
  const along = (list, stones) => list.flatMap(({ ring, index }) => stonesAlong(stones, stones.salt ?? 0)(ring, index));
  const scattered = along(rings, LAKE_DRESS[spec.scatter ?? "stones"]);
  const edge = along(rings.filter(({ index }) => !soft.includes(index)), LAKE_DRESS.edgeStones);
  const softEdge = along(rings.filter(({ index }) => soft.includes(index)), LAKE_DRESS.softStones);
  const tufts = rings.flatMap(({ ring, index }) => tuftsAlong(LAKE_DRESS.shoreTufts, spec.tuftSkips ?? [])(ring, index));
  const built = [...(spec.corridor ? [...corridorPieces(spec.corridor), ...deckPieces(spec.deck)] : []), ...(spec.pergola ? pergolaPieces(spec.pergola) : [])];
  return [...built, ...scattered, ...edge, ...softEdge, ...tufts, ...lotusPieces(rings)];
}
