import * as THREE from "three";
import { box, piece } from "../city/landmarkParts.js";
import { hash } from "../city/planMath.js";
import { BANYAN } from "./southLaneTreesConfig.js";

const range = (count) => Array.from({ length: count }, (_, index) => index);
const pick = ([low, high], share) => low + (high - low) * share;

function tube(points, radiusAt, sides) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  const steps = Math.max(4, points.length * 2);
  const geometry = new THREE.TubeGeometry(curve, steps, 1, sides, false);
  const position = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  const length = curve.getLength();
  range(steps + 1).forEach((ring) => {
    const centre = curve.getPointAt(ring / steps);
    const radius = radiusAt(ring / steps);
    range(sides + 1).forEach((side) => {
      const index = ring * (sides + 1) + side;
      const spot = new THREE.Vector3().fromBufferAttribute(position, index).sub(centre).multiplyScalar(radius).add(centre);
      position.setXYZ(index, spot.x, spot.y, spot.z);
      uv.setXY(index, (side / sides) * Math.max(0.6, Math.PI * 2 * radius), (ring / steps) * length);
    });
  });
  geometry.computeVertexNormals();
  return piece("banyanBark", geometry);
}

function trunkAt({ at: [x, z], lean, high }, share) {
  return [x + lean[0] * share ** 1.4, high * share - 0.4, z + lean[1] * share ** 1.4];
}

function strandParts(tree) {
  const { strands, strand, turn, sides, steps, salt } = BANYAN;
  return range(strands).map((index) => {
    const seed = tree.seed + index;
    const angle = (index / strands) * Math.PI * 2 + hash(seed, salt) * 0.5;
    const thick = pick(strand, hash(seed, salt + 1));
    const points = range(steps + 1).map((step) => {
      const share = step / steps;
      const [x, y, z] = trunkAt(tree, share);
      const reach = tree.waist + (tree.foot * (1.1 + hash(seed, salt + 2) * 0.5) - tree.waist) * (1 - share) ** 3.2;
      const around = angle + turn * share * (hash(seed, salt + 3) - 0.3);
      return [x + Math.cos(around) * reach * 0.8, y, z + Math.sin(around) * reach * 0.8];
    });
    return tube(points, (share) => thick * (1.25 - 0.4 * share), sides);
  });
}

function limbParts(tree) {
  const { limbs, sides, salt } = BANYAN;
  return limbs.map(({ angle, long, rise, size }, index) => {
    const from = trunkAt(tree, 0.8);
    const turn = angle + (hash(tree.seed + index, salt + 5) - 0.5) * 0.7;
    const at = (share) => [from[0] + Math.cos(turn) * long * share, from[1] + rise * share + Math.sin(share * Math.PI) * 0.35, from[2] + Math.sin(turn) * long * share];
    return { at, part: tube([trunkAt(tree, 0.55), at(0.12), at(0.4), at(0.7), at(1)], (share) => size * (1.25 - 0.85 * share), sides + 1) };
  });
}

function airRoots(tree, limbs) {
  const { air, salt } = BANYAN;
  return range(air.count).map((index) => {
    const seed = tree.seed * 7 + index;
    const [x, y, z] = limbs[index % limbs.length].at(0.12 + hash(seed, salt + 7) * 0.7);
    const long = Math.min(y - 1.9, pick(air.long, hash(seed, salt + 8)));
    const shift = (hash(seed, salt + 9) - 0.5) * 0.2;
    return box("banyanBark", [air.thick * 1.6, long, air.thick * 1.6], [x + shift, y - long, z - shift]);
  });
}

export function banyanPieces(tree) {
  if (!BANYAN.on) return [];
  const limbs = limbParts(tree);
  const core = tube(range(6).map((step) => trunkAt(tree, step / 5)), (share) => tree.waist * (1.55 - 0.65 * share), 10);
  return [core, ...strandParts(tree), ...limbs.map(({ part }) => part), ...airRoots(tree, limbs)];
}
