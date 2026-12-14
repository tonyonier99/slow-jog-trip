import * as THREE from "three";
import { box, cylinder, tube } from "./mesh.js";
import { STREET } from "./streetConfig.js";

const TANK = Object.freeze({ radius: 0.55, height: 1.2, legHeight: 0.7, leg: 0.06, chance: 0.5 });
const CONDENSER = Object.freeze({ size: [0.9, 0.7, 0.36], count: [0, 3], base: 0.08 });
const ANTENNA = Object.freeze({ height: 2.4, radius: 0.015, arms: [0.9, 0.7, 0.5], armGap: 0.3, chance: 0.45 });
const ROOF_ZONE = Object.freeze({ edge: 0.9, front: 0.7, back: 3.2 });
const LAUNDRY = Object.freeze({ poleRadius: 0.014, height: 1.75, inset: 0.18, items: [2, 6], width: [0.28, 0.6], drop: [0.4, 0.85], thickness: 0.015, chance: 0.5 });
const DROP_WIRE = Object.freeze({ fromHeight: 7.6, toHeight: 5.3, sag: 0.5, radius: 0.009, spans: [-6, 5], segments: 10 });
const COVER = Object.freeze({ length: 0.6, gap: 0.012, wobble: 0.004, grateEvery: 9 });

export function addRooftop(group, spec, mats, random, height) {
  const spotX = () => random.range(-(spec.width / 2 - ROOF_ZONE.edge), spec.width / 2 - ROOF_ZONE.edge);
  const spotZ = () => -random.range(ROOF_ZONE.front, ROOF_ZONE.back);
  if (random.chance(TANK.chance)) {
    const [x, z] = [spotX(), spotZ()];
    group.add(cylinder(mats.tank, TANK.radius, TANK.height, [x, height + TANK.legHeight + TANK.height / 2, z], 18));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) =>
      group.add(box(mats.darkMetal, [TANK.leg, TANK.legHeight, TANK.leg], [x + sx * TANK.radius * 0.6, height + TANK.legHeight / 2, z + sz * TANK.radius * 0.6])),
    );
  }
  const condensers = Math.floor(random.range(...CONDENSER.count));
  for (let i = 0; i < condensers; i += 1) {
    const [x, z] = [spotX(), spotZ()];
    group.add(box(mats.concrete, [CONDENSER.size[0], CONDENSER.base, CONDENSER.size[2]], [x, height + CONDENSER.base / 2, z]));
    group.add(box(mats.applianceWhite, CONDENSER.size, [x, height + CONDENSER.base + CONDENSER.size[1] / 2, z]));
  }
  if (random.chance(ANTENNA.chance)) {
    const [x, z] = [spotX(), spotZ()];
    group.add(tube(mats.frame, [x, height, z], [x, height + ANTENNA.height, z], ANTENNA.radius, 6));
    ANTENNA.arms.forEach((span, index) => {
      const y = height + ANTENNA.height - index * ANTENNA.armGap;
      group.add(tube(mats.frame, [x - span / 2, y, z], [x + span / 2, y, z], ANTENNA.radius * 0.7, 5));
    });
  }
}

export function addLaundry(group, mats, random, width, floorY, balconyDepth) {
  if (!random.chance(LAUNDRY.chance)) return;
  const y = floorY + LAUNDRY.height;
  const z = balconyDepth - LAUNDRY.inset;
  const half = width / 2 - 0.3;
  group.add(tube(mats.frame, [-half, y, z], [half, y, z], LAUNDRY.poleRadius, 6));
  const count = Math.floor(random.range(...LAUNDRY.items));
  for (let i = 0; i < count; i += 1) {
    const w = random.range(...LAUNDRY.width);
    const h = random.range(...LAUNDRY.drop);
    group.add(box(random.pick(mats.cloths), [w, h, LAUNDRY.thickness], [random.range(-half + w, half - w), y - h / 2 - 0.02, z]));
  }
}

export function dropWires(mats, pole, frontX) {
  const group = new THREE.Group();
  [-1, 1].forEach((side) =>
    DROP_WIRE.spans.forEach((along) => {
      const start = new THREE.Vector3(pole.x, DROP_WIRE.fromHeight, pole.z);
      const end = new THREE.Vector3(side * frontX, DROP_WIRE.toHeight, pole.z + along);
      const middle = start.clone().lerp(end, 0.5).setY((DROP_WIRE.fromHeight + DROP_WIRE.toHeight) / 2 - DROP_WIRE.sag);
      const curve = new THREE.QuadraticBezierCurve3(start, middle, end);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, DROP_WIRE.segments, DROP_WIRE.radius, 4), mats.wire));
    }),
  );
  return group;
}

export function gutterCovers(mats, random, x, startZ, endZ) {
  const group = new THREE.Group();
  const y = -STREET.roadThickness / 2 + STREET.gutterRise;
  let index = 0;
  for (let z = startZ; z > endZ; z -= COVER.length) {
    const grate = index % COVER.grateEvery === COVER.grateEvery - 1;
    const size = [STREET.gutterWidth, STREET.roadThickness, COVER.length - COVER.gap];
    group.add(box(grate ? mats.darkMetal : mats.concrete, size, [x, y + random.range(-COVER.wobble, COVER.wobble), z - COVER.length / 2]));
    index += 1;
  }
  return group;
}
