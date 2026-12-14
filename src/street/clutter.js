import * as THREE from "three";
import { box, cylinder, tube } from "./mesh.js";
import { textPanel } from "./signs.js";
import { SIGN_COLORS } from "./streetConfig.js";

const KERB = Object.freeze({ near: 0.16, far: 0.42, doorClear: 0.9, edge: 0.35 });
const PLANT = Object.freeze({ height: [0.45, 1.15] });
const CRATE = Object.freeze({ size: [0.44, 0.3, 0.33], maxStack: 3, jitter: 0.03 });
const CONE = Object.freeze({ height: 0.62, radius: 0.13, tip: 0.02, base: [0.34, 0.03, 0.34], band: 0.09 });
const BIKE = Object.freeze({ wheelRadius: 0.31, tyre: 0.02, hub: 0.52, tubeRadius: 0.016, lean: 0.1 });
const STAND = Object.freeze({ width: 0.5, height: 0.82, thickness: 0.02, spread: 0.13, lean: 0.17 });
const PIPE = Object.freeze({ radius: 0.045, inset: 0.14, reach: 0.06, bracketEvery: 1.8, bracket: [0.14, 0.03, 0.1] });
const METER = Object.freeze({ size: [0.3, 0.42, 0.16], y: 1.45, conduit: 0.02 });
const ITEM_COUNT = Object.freeze([1, 5]);

function plant(mats, random) {
  const group = new THREE.Group();
  const pick = random.next();
  const height = random.range(...PLANT.height);
  const turn = random.range(0, Math.PI * 2);
  if (mats.plantModels.length === 0) return group;
  const model = mats.plantModels[Math.floor(pick * mats.plantModels.length)];
  const copy = model.object.clone();
  copy.scale.setScalar(height / model.height);
  copy.rotation.y = turn;
  copy.userData.standalone = true;
  group.add(copy);
  return group;
}

function crates(mats, random) {
  const group = new THREE.Group();
  const stack = 1 + Math.floor(random.range(0, CRATE.maxStack));
  for (let i = 0; i < stack; i += 1) {
    const crate = box(random.pick(mats.crates), CRATE.size, [random.range(-CRATE.jitter, CRATE.jitter), CRATE.size[1] * (i + 0.5), 0]);
    crate.rotation.y = random.range(-0.08, 0.08);
    group.add(crate);
  }
  return group;
}

function cone(mats) {
  const group = new THREE.Group();
  group.add(box(mats.cone, CONE.base, [0, CONE.base[1] / 2, 0]));
  const body = new THREE.Mesh(new THREE.CylinderGeometry(CONE.tip, CONE.radius, CONE.height, 16), mats.cone);
  body.position.y = CONE.height / 2 + CONE.base[1];
  body.castShadow = true;
  group.add(body);
  const bandRadius = CONE.radius * 0.58;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(bandRadius - 0.012, bandRadius + 0.012, CONE.band, 16), mats.paintWhite);
  band.position.y = CONE.height * 0.52 + CONE.base[1];
  group.add(band);
  return group;
}

function bicycle(mats, random) {
  const group = new THREE.Group();
  const frame = random.pick(mats.bikeFrames);
  const r = BIKE.wheelRadius;
  const rear = [-BIKE.hub, r, 0];
  const front = [BIKE.hub, r, 0];
  const crank = [-0.06, r - 0.03, 0];
  const seat = [-0.2, 0.8, 0];
  const head = [0.36, 0.86, 0];
  [rear, front].forEach(([x, y]) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(r, BIKE.tyre, 6, 22), mats.rubber);
    wheel.position.set(x, y, 0);
    wheel.castShadow = true;
    group.add(wheel);
  });
  [[rear, crank], [crank, seat], [seat, head], [crank, [0.4, 0.66, 0]], [rear, seat], [head, front], [head, [0.33, 1.03, 0]], [seat, [-0.24, 0.9, 0]]].forEach(
    ([from, to]) => group.add(tube(frame, from, to, BIKE.tubeRadius)),
  );
  group.add(tube(mats.darkMetal, [0.33, 1.03, -0.26], [0.33, 1.03, 0.26], BIKE.tubeRadius));
  group.add(box(mats.rubber, [0.26, 0.05, 0.15], [-0.25, 0.92, 0]));
  group.add(box(mats.darkMetal, [0.3, 0.22, 0.36], [0.64, 0.86, 0]));
  group.rotation.x = BIKE.lean;
  return group;
}

function standSign(mats, random, locale) {
  const group = new THREE.Group();
  const material = textPanel(random.pick(locale.standSigns), STAND.width, STAND.height, random.pick(SIGN_COLORS), locale.font);
  [-1, 1].forEach((side) => {
    const panel = box(material, [STAND.width, STAND.height, STAND.thickness], [0, STAND.height / 2, side * STAND.spread]);
    panel.rotation.x = -side * STAND.lean;
    group.add(panel);
  });
  group.rotation.y = Math.PI / 2;
  return group;
}

function wallFittings(group, spec, mats, random, height) {
  const side = random.pick([-1, 1]);
  const x = side * (spec.width / 2 - PIPE.inset);
  group.add(cylinder(mats.pipe, PIPE.radius, height, [x, height / 2, PIPE.reach], 10));
  for (let y = 0.6; y < height; y += PIPE.bracketEvery) group.add(box(mats.darkMetal, PIPE.bracket, [x, y, PIPE.reach / 2]));
  const meterX = -side * (spec.width / 2 - METER.size[0]);
  group.add(box(mats.meter, METER.size, [meterX, METER.y, METER.size[2] / 2]));
  group.add(cylinder(mats.pipe, METER.conduit, METER.y, [meterX, METER.y / 2, METER.conduit + 0.01], 6));
}

const MAKERS = Object.freeze([plant, plant, plant, crates, cone, bicycle, standSign]);

export function addClutter(group, spec, mats, random, height) {
  wallFittings(group, spec, mats, random, height);
  const count = Math.floor(random.range(...ITEM_COUNT));
  const reach = spec.width / 2 - KERB.edge;
  for (let i = 0; i < count; i += 1) {
    const side = random.pick([-1, 1]);
    const item = random.pick(MAKERS)(mats, random, spec.locale);
    item.position.x += side * random.range(KERB.doorClear, Math.max(KERB.doorClear + 0.1, reach));
    item.position.z += random.range(KERB.near, KERB.far);
    group.add(item);
  }
}
