import * as THREE from "three";
import { afterScene } from "../afterScene.js";
import { ACTIVE_CITY, CITY } from "../city/cityConfig.js";
import { loadKit as loadBikes } from "../city/bikeKit.js";
import { footingAt } from "../city/groundHeight.js";
import { profileOf } from "../city/roadProfile.js";
import { vehicleKit } from "../city/vehicleKit.js";
import { loadVehicleMeshes } from "../city/vehicleModels.js";
import { QUALITY } from "../quality.js";
import { SKY } from "../street/streetConfig.js";
import { aroundCars } from "./aroundCars.js";
import { depthOf } from "./footprint.js";
import { createFleet, paintFor, tierFor } from "./fleet.js";
import { BODIES, CASTING, RIDERS } from "./lookConfig.js";
import { laneFinder, roadNet } from "./roadNet.js";
import { STAGE, TRAFFIC } from "./trafficConfig.js";
import { heardFrom } from "./heard.js";
import { citySignals } from "./citySignals.js";
import { signalLenses } from "./signalLenses.js";
import { createTraffic } from "./trafficSim.js";

const LONGEST_STEP = 0.1;
const LOOK_SECONDS = 1;
const NONE = Object.freeze([]);

function castLooks(count) {
  const kinds = Array.from({ length: count }, (_, index) => TRAFFIC.mix[index % TRAFFIC.mix.length]);
  return kinds.map((kind, slot) => {
    const nth = kinds.slice(0, slot).filter((other) => other === kind).length;
    const cast = CASTING[kind][nth % CASTING[kind].length];
    const [model, person] = cast;
    const rider = kind === "car" && QUALITY.id === "low" ? null : person;
    return Object.freeze({ kind, model, rider, boxed: CASTING.boxed.includes(rider), paint: paintFor(kind, model, nth) });
  });
}

async function riderMap() {
  const texture = await new THREE.TextureLoader().loadAsync(RIDERS.map[QUALITY.lean ? "low" : QUALITY.id]);
  return Object.assign(texture, { colorSpace: THREE.SRGBColorSpace, anisotropy: 4, flipY: false });
}

async function loadFleet(looks, textures) {
  await afterScene();
  const riderFiles = QUALITY.id === "low" ? [RIDERS.files.base] : [RIDERS.files.base, RIDERS.files.close, RIDERS.files.drivers];
  const [vehicles, bikes, riders, ...people] = await Promise.all([vehicleKit(textures), loadBikes(), riderMap(), ...riderFiles.map(loadVehicleMeshes)]);
  const meshes = Object.assign({}, vehicles.meshes, bikes.meshes, ...people);
  return createFleet({ looks, meshes, maps: { ...vehicles.maps, riderMap: riders }, tier: tierFor(QUALITY.id), clear: QUALITY.id !== "low" });
}

function sightTest(sight, probe) {
  const { sight: step, wide } = STAGE;
  const open = (eye, x, z) => {
    const far = Math.hypot(x - eye.x, z - eye.z);
    for (let at = step; at < far; at += step) if (probe.inBuilding(eye.x + ((x - eye.x) * at) / far, eye.z + ((z - eye.z) * at) / far)) return false;
    return true;
  };
  return (x, z) => {
    const eye = sight.eyePoint();
    const far = Math.hypot(x - eye.x, z - eye.z) || 1;
    const [ax, az] = [((z - eye.z) / far) * wide, ((eye.x - x) / far) * wide];
    return [[x, z], [x + ax, z + az], [x - ax, z - az]].some(([px, pz]) => sight.bodySeen({ x: px, y: footingAt(px, pz), z: pz }) && open(eye, px, pz));
  };
}

const freeTest = (plan, collision) => {
  const limit = plan.size / 2 - CITY.edgeMargin;
  return (x, z) => (Math.abs(x) > limit || Math.abs(z) > limit ? !collision.probe.inBuilding(x, z) : collision.isWalkable({ x, z }));
};

async function staged(loading, scene, warm) {
  const made = await loading;
  made.parts.filter((part) => part.isBatchedMesh).forEach((part) => Object.assign(part, { receiveShadow: true, castShadow: SKY.shadows }));
  const group = new THREE.Group().add(...made.parts);
  await warm(group);
  scene.add(group);
  return made;
}

const QUIET = (collision) => Object.freeze({ resolveMove: collision.resolveMove, blocks: null, busy: null, cars: () => NONE, heard: () => NONE, update() {}, setNight() {} });

export function createTrafficScene({ scene, plan, collision, textures, sight, warm, report }) {
  const rules = TRAFFIC.cities[ACTIVE_CITY];
  if (!rules) return QUIET(collision);
  const looks = castLooks(TRAFFIC.count[QUALITY.tier]);
  const slots = looks.map(({ kind, model }) => ({ kind, half: BODIES[model].half, wide: BODIES[model].wide }));
  const net = roadNet(plan.roads, profileOf, rules);
  const signals = citySignals(net, plan, collision.probe);
  const traffic = createTraffic({ roads: { net }, free: freeTest(plan, collision), slots, signals });
  const seen = sightTest(sight, collision.probe);
  let fleet = null;
  let lenses = null;
  let dark = 0;
  let sinceLook = Infinity;
  staged(loadFleet(looks, textures), scene, warm).then((made) => { fleet = made; }).catch((error) => report(`街上的車沒有出來（${error.message}）`));

  signalLenses(plan, collision.probe, signals).then((made) => { scene.add(made.mesh); lenses = made; }).catch((error) => report(`紅綠燈沒有亮（${error.message}）`));

  return Object.freeze({
    resolveMove: aroundCars(collision.resolveMove, traffic.cars),
    cars: traffic.cars,
    busy: laneFinder(net.lanes, STAGE.keepOff),
    blocks: (x, z) => traffic.cars().some((car) => Math.abs(car.x - x) + Math.abs(car.z - z) < STAGE.beside && depthOf(car, { x, z, radius: STAGE.walker }) > 0),
    heard: (player) => (fleet ? heardFrom(player, traffic.cars()) : NONE),
    setNight(level) {
      dark = level;
      traffic.setClosed((name) => level >= 1 && rules.night.includes(name));
    },
    update(player, seconds, people) {
      const dt = Math.min(LONGEST_STEP, seconds);
      lenses?.show(traffic.now());
      if (!fleet) {
        traffic.wait(dt);
        return;
      }
      sinceLook += dt;
      if (sinceLook >= LOOK_SECONDS) {
        traffic.look(player);
        sinceLook = 0;
      }
      const cars = traffic.step(dt, { player, people, seen });
      fleet.show(cars, { dt, eye: sight.eyePoint(), now: traffic.now(), dark, heightAt: footingAt });
    },
  });
}
