import * as THREE from "three";
import { AVATAR, PEDESTRIANS } from "../config.js";
import { loadCharacter, spawn } from "../people/character.js";
import { catchUp, farBodyFor, placeBody } from "../people/farBody.js";
import { enroll } from "../people/crowdStrain.js";
import { randomWear } from "../people/tint.js";
import { distanceToSegment, segmentsOf } from "./planMath.js";
import { profileOf } from "./roadProfile.js";
import { footingAt } from "./groundHeight.js";
import { CITY } from "./cityConfig.js";
import { QUALITY } from "../quality.js";

const SIDES = Object.freeze([-1, 1]);
const pickFrom = (list) => list[Math.floor(Math.random() * list.length)];

function walkways(plan) {
  return plan.roads.flatMap((road) => {
    const profile = profileOf(road);
    if (!profile) return [];
    const offset = profile.sidewalk > 0 ? profile.carriage / 2 + profile.sidewalk / 2 : Math.max(0, profile.carriage / 2 - PEDESTRIANS.edgeInset);
    return segmentsOf(road.line)
      .filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) >= PEDESTRIANS.minSegment)
      .map(([a, b]) => ({ a, b, offset }));
  });
}

// 規則見 docs/技術規範.md 第 9 節第 115 條（CITY.pedestrianCrowd 沒設照 PEDESTRIANS）。
const CROWD = Object.freeze({ ...PEDESTRIANS, ...(CITY.pedestrianCrowd ?? {}) });
const waysAround = (ways, player) => ways.filter(({ a, b }) => distanceToSegment(player.x, player.z, a, b) <= CROWD.spawnFar);

function routeNear(ways, player, probe) {
  const { spawnNear, spawnFar, tries } = CROWD;
  for (let attempt = 0; attempt < tries && ways.length > 0; attempt += 1) {
    const way = pickFrom(ways);
    const length = Math.hypot(way.b[0] - way.a[0], way.b[1] - way.a[1]);
    const dir = [(way.b[0] - way.a[0]) / length, (way.b[1] - way.a[1]) / length];
    const side = pickFrom(SIDES);
    const shift = [-dir[1] * way.offset * side, dir[0] * way.offset * side];
    const from = [way.a[0] + shift[0], way.a[1] + shift[1]];
    const at = Math.random() * length;
    const [x, z] = [from[0] + dir[0] * at, from[1] + dir[1] * at];
    const far = Math.hypot(x - player.x, z - player.z);
    if (far < spawnNear || far > spawnFar || probe.inBuilding(x, z) || probe.inWater(x, z)) continue;
    return { from, dir, length, at, heading: pickFrom(SIDES) };
  }
  return null;
}

function createWalker(character, group) {
  const wear = randomWear(character.entry, Math.random);
  const model = spawn(character, wear);
  const look = farBodyFor(model, character, wear);
  enroll(model);
  const mixer = new THREE.AnimationMixer(model);
  const pace = PEDESTRIANS.pace[0] + Math.random() * (PEDESTRIANS.pace[1] - PEDESTRIANS.pace[0]);
  const action = mixer.clipAction(character.clip(AVATAR.clips.walk.clip));
  action.timeScale = pace / character.gait("walk").fullSpeed;
  action.time = Math.random();
  action.play();
  model.visible = false;
  group.add(model);
  return { model, look, mixer, pace, route: null, owed: 0 };
}

// CITY.pedestrianShadow：這張圖路人投影只到多近（見 docs/技術規範.md 第 9 節第 106 條）；沒設定照 PEDESTRIANS。
// CITY.pedestrianCount：這張圖各畫質的路人數（見 docs/技術規範.md 第 9 節第 111 條）；沒設定照 CROWD.count（第 115 條）。
const WALKER_COUNT = Math.ceil((CITY.pedestrianCount?.[QUALITY.id] ?? CROWD.count) * QUALITY.walkers);
const SHADOW = Object.freeze({ within: CITY.pedestrianShadow?.within ?? PEDESTRIANS.shadowWithin, behind: CITY.pedestrianShadow?.behind ?? PEDESTRIANS.shadowBehind });

function castsShadow(model, player) {
  const [dx, dz] = [model.position.x - player.x, model.position.z - player.z];
  const ahead = -dx * Math.sin(player.yaw) - dz * Math.cos(player.yaw);
  return Math.hypot(dx, dz) <= SHADOW.within && ahead > -SHADOW.behind;
}

function advanced(route, pace, dt) {
  const next = route.at + route.heading * pace * dt;
  const turned = next < 0 || next > route.length;
  return { ...route, heading: turned ? -route.heading : route.heading, at: Math.max(0, Math.min(route.length, next)) };
}

function stepped(walker, ways, player, probe, dt, sight) {
  const { model, mixer, pace } = walker;
  const gone = !walker.route || Math.hypot(model.position.x - player.x, model.position.z - player.z) > PEDESTRIANS.despawn;
  const current = gone ? routeNear(ways, player, probe) : walker.route;
  model.visible = Boolean(current);
  if (!current) return { ...walker, route: null };
  const route = advanced(current, pace, dt);
  const [x, z] = [route.from[0] + route.dir[0] * route.at, route.from[1] + route.dir[1] * route.at];
  model.position.set(x, footingAt(x, z), z);
  model.rotation.y = Math.atan2(route.dir[0] * route.heading, route.dir[1] * route.heading);
  const seen = placeBody(walker.look, model, sight, castsShadow(model, player));
  return { ...walker, route, owed: catchUp(mixer, walker.owed + dt, seen) };
}

async function castWalkers(troupe, group) {
  const results = await Promise.allSettled((await troupe).map(loadCharacter));
  const characters = results.filter((result) => result.status === "fulfilled").map((result) => result.value);
  const walkers = characters.length === 0 ? [] : Array.from({ length: WALKER_COUNT }, (_, index) => createWalker(characters[index % characters.length], group));
  const failed = results.filter((result) => result.status === "rejected");
  return { walkers, trouble: failed.length > 0 ? new Error(`有 ${failed.length} 位路人沒載入（${failed[0].reason.message}）`) : null };
}

export function createPedestrians(plan, probe, troupe, { always = false } = {}) {
  const group = new THREE.Group();
  const own = walkways(plan);
  const extras = new Map();
  let ways = own;
  let walkers = [];
  let around = [];
  let sinceLook = Infinity;
  const ready = (ways.length === 0 && !always ? Promise.resolve({ walkers: [], trouble: null }) : castWalkers(troupe, group)).then((cast) => {
    walkers = cast.walkers;
    if (cast.trouble) throw cast.trouble;
  });
  return {
    group,
    ready,
    setExtra(key, list) {
      if (list && list.length > 0) extras.set(key, list);
      else extras.delete(key);
      ways = [...own, ...[...extras.values()].flat()];
      sinceLook = Infinity;
    },
    update(player, dt, sight) {
      if (walkers.length === 0) return;
      sinceLook += dt;
      if (sinceLook >= PEDESTRIANS.lookSeconds) {
        around = waysAround(ways, player);
        sinceLook = 0;
      }
      walkers = walkers.map((walker) => stepped(walker, around, player, probe, dt, sight));
    },
  };
}
