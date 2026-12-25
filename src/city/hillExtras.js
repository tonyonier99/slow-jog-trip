import * as THREE from "three";
import { groundAt } from "./groundHeight.js";
import { withUpright } from "./hillWeather.js";
import { hash } from "./planMath.js";

const FULL_TURN = Math.PI * 2;

function toned(geometry, toneOf) {
  const plain = geometry.index ? geometry.toNonIndexed() : geometry;
  const count = plain.getAttribute("position").count;
  const colors = Array.from({ length: count }, (_, k) => toneOf(k).toArray()).flat();
  plain.setAttribute("color", new THREE.BufferAttribute(new Float32Array(colors), 3));
  plain.deleteAttribute("uv");
  return plain;
}

const piece = (skin, geometry) => ({ skin, geometry: skin === "wood" ? withUpright(geometry, true) : geometry });

function boxPiece({ at, facing, size, lift = 0, color, skin, tilt = 0, lean = 0, foot = at }) {
  const tone = new THREE.Color(color);
  const box = new THREE.BoxGeometry(...size).translate(0, size[1] / 2, 0).rotateZ(tilt).rotateX(lean).rotateY(Math.atan2(facing[0], facing[1]));
  return piece(skin, toned(box.translate(at[0], groundAt(...foot) + lift, at[1]), () => tone));
}

function wallPieces({ line, height, thick, piece: step, sink, color, skin }) {
  return line.slice(1).flatMap((to, index) => {
    const from = line[index];
    const span = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const along = [(to[0] - from[0]) / span, (to[1] - from[1]) / span];
    const count = Math.max(1, Math.round(span / step));
    return Array.from({ length: count }, (_, k) => {
      const reach = (span * (k + 0.5)) / count;
      const at = [from[0] + along[0] * reach, from[1] + along[1] * reach];
      return boxPiece({ at, facing: [-along[1], along[0]], size: [span / count + 0.01, height + sink, thick], lift: -sink, color, skin });
    });
  });
}

function stripGeometry(stations) {
  const point = ({ centre, side, section }, k) => [centre[0] + side[0] * section[k][0], centre[1] + section[k][1], centre[2] + side[1] * section[k][0]];
  const quads = stations.slice(1).flatMap((next, i) => next.section.slice(1).flatMap((_, k) => {
    const [a, b, c, d] = [point(stations[i], k), point(stations[i], k + 1), point(next, k + 1), point(next, k)];
    return [a, b, c, a, c, d];
  }));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(quads.flat()), 3));
  geometry.computeVertexNormals();
  return geometry;
}

function stationsOf(curve, count, sectionAt) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    const [spot, way] = [curve.getPoint(t), curve.getTangent(t)];
    const flat = Math.hypot(way.x, way.z) || 1;
    return { centre: [spot.x, groundAt(spot.x, spot.z), spot.z], side: [-way.z / flat, way.x / flat], section: sectionAt(t, spot.y, i) };
  });
}

function armPiece(arm, salt) {
  const curve = new THREE.CatmullRomCurve3(arm.line.map(([x, z, height]) => new THREE.Vector3(x, height, z)));
  const section = (t, height, i) => {
    const wobble = 1 + (hash(i, salt) - 0.5) * arm.rough;
    const top = Math.max(height * wobble, 0.05);
    const waist = Math.max(top - arm.band, 0);
    const spread = arm.foot * Math.min(1, 0.35 + height / 2);
    return [[-spread, -arm.sink], [-arm.top * 1.25, waist], [-arm.top, top], [arm.top, top], [arm.top * 1.25, waist], [spread, -arm.sink]];
  };
  const tones = arm.colors.map((color) => new THREE.Color(color));
  const FACES = 5;
  const toneOf = (vertex) => {
    const quad = Math.floor(vertex / 6);
    const face = quad % FACES;
    const shade = 1 + (hash(quad, salt + 3) - 0.5) * arm.mottle;
    return tones[face === 0 || face === FACES - 1 ? 1 : 0].clone().multiplyScalar(shade);
  };
  return piece(arm.skin, toned(stripGeometry(stationsOf(curve, arm.steps, section)), toneOf));
}

function rootPiece(roots, index) {
  const roll = (salt) => hash(index, roots.salt + salt);
  const heading = ((index + roll(1) * 0.7) / roots.count) * FULL_TURN;
  const reach = roots.reach * (0.6 + roll(2) * 0.6);
  const bend = (roll(3) - 0.5) * roots.bend;
  const radius = roots.radius * (0.55 + roll(4) * 0.8);
  const spots = roots.path.map(([share, rise], k) => {
    const angle = heading + bend * share + (roll(10 + k) - 0.5) * roots.wander;
    return new THREE.Vector3(roots.at[0] + Math.cos(angle) * reach * share, roots.climb * rise, roots.at[1] + Math.sin(angle) * reach * share);
  });
  const section = (t, height) => {
    const r = radius * (1 - t * 0.75);
    return [[-r, height - roots.sink], [-r * 0.7, height + r * 0.8], [r * 0.7, height + r * 0.8], [r, height - roots.sink]];
  };
  const tone = new THREE.Color(roots.color).multiplyScalar(0.8 + roll(9) * 0.4);
  return piece(roots.skin, toned(stripGeometry(stationsOf(new THREE.CatmullRomCurve3(spots), roots.steps, section)), () => tone));
}

export function extraPieces(extras) {
  if (!extras) return [];
  return [
    ...extras.boxes.map(boxPiece),
    ...extras.walls.flatMap(wallPieces),
    ...extras.arms.map((arm, index) => armPiece(arm, index * 17 + 5)),
    ...extras.roots.flatMap((roots) => Array.from({ length: roots.count }, (_, index) => rootPiece(roots, index))),
  ];
}
