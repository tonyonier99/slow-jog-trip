import * as THREE from "three";
import { AVATAR } from "../config.js";
import { loadCharacter, spawn } from "../people/character.js";
import { catchUp, farBodyFor, placeBody } from "../people/farBody.js";
import { enroll } from "../people/crowdStrain.js";
import { randomWear } from "../people/tint.js";
import { QUALITY } from "../quality.js";
import { distanceToSegment } from "./planMath.js";

// 規則見 docs/技術規範.md 第 9 節第 60 條：夜晚夜市街上多一批路人（逛街、站在攤位前），只在玩家靠近夜市時出現；流暢版不加人（第 13 節的 10% 上限），只把原本的路人集中到夜市街上。
const pickFrom = (list) => list[Math.floor(Math.random() * list.length)];
const STEP = 1;
const NO_ROUTE = Object.freeze({ route: null });

function freeRun(open, start, dir, limit) {
  let run = 0;
  while (run < limit && open(start[0] + dir[0] * (run + STEP), start[1] + dir[1] * (run + STEP))) run += STEP;
  return run;
}

function walkRoute(ways, player, open, crowd) {
  const way = pickFrom(ways);
  const length = Math.hypot(way.b[0] - way.a[0], way.b[1] - way.a[1]);
  const dir = [(way.b[0] - way.a[0]) / length, (way.b[1] - way.a[1]) / length];
  const shift = (Math.random() * 2 - 1) * crowd.spread;
  const at = Math.random() * length;
  const point = [way.a[0] + dir[0] * at - dir[1] * shift, way.a[1] + dir[1] * at + dir[0] * shift];
  const far = Math.hypot(point[0] - player.x, point[1] - player.z);
  if (far < crowd.spawnNear || far > crowd.spawnFar || !open(point[0], point[1])) return null;
  const back = freeRun(open, point, [-dir[0], -dir[1]], crowd.spawnFar);
  const ahead = freeRun(open, point, dir, crowd.spawnFar);
  if (back + ahead < crowd.minRun) return null;
  return { from: [point[0] - dir[0] * back, point[1] - dir[1] * back], dir, length: back + ahead, at: back, heading: Math.random() < 0.5 ? -1 : 1 };
}

function standRoute(stalls, player, crowd) {
  const stall = pickFrom(stalls);
  const at = [stall.x + stall.out[0] * crowd.standOut, stall.z + stall.out[1] * crowd.standOut];
  const far = Math.hypot(at[0] - player.x, at[1] - player.z);
  if (far < crowd.spawnNear || far > crowd.spawnFar) return null;
  return { from: at, dir: [-stall.out[0], -stall.out[1]], length: 0, at: 0, heading: 1 };
}

function findRoute(walker, setting) {
  for (let attempt = 0; attempt < setting.crowd.tries; attempt += 1) {
    const route = walker.stands ? standRoute(setting.stalls, setting.player, setting.crowd) : walkRoute(setting.ways, setting.player, setting.open, setting.crowd);
    if (route) return route;
  }
  return null;
}

function createWalker(character, group, stands, crowd) {
  const wear = randomWear(character.entry, Math.random);
  const model = spawn(character, wear);
  const look = farBodyFor(model, character, wear);
  enroll(model);
  const mixer = new THREE.AnimationMixer(model);
  const pace = stands ? 0 : crowd.pace[0] + Math.random() * (crowd.pace[1] - crowd.pace[0]);
  const action = mixer.clipAction(character.clip(stands ? AVATAR.clips.idle.clip : AVATAR.clips.walk.clip));
  if (!stands) action.timeScale = pace / character.gait("walk").fullSpeed;
  action.time = Math.random();
  action.play();
  model.visible = false;
  group.add(model);
  return { model, look, mixer, pace, stands, route: null, owed: 0 };
}

function stepped(walker, setting, dt) {
  const { model, mixer, pace } = walker;
  const gone = !walker.route || Math.hypot(model.position.x - setting.player.x, model.position.z - setting.player.z) > setting.crowd.despawn;
  const current = gone ? findRoute(walker, setting) : walker.route;
  model.visible = Boolean(current);
  if (!current) return { ...walker, ...NO_ROUTE };
  const next = current.at + current.heading * pace * dt;
  const turned = next < 0 || next > current.length;
  const route = { ...current, heading: turned ? -current.heading : current.heading, at: Math.max(0, Math.min(current.length, next)) };
  model.position.set(route.from[0] + route.dir[0] * route.at, 0, route.from[1] + route.dir[1] * route.at);
  model.rotation.y = Math.atan2(route.dir[0] * route.heading, route.dir[1] * route.heading);
  const seen = placeBody(walker.look, model, setting.sight, true);
  return { ...walker, route, owed: catchUp(mixer, walker.owed + dt, seen) };
}

const hideAll = (walkers) => walkers.map((walker) => {
  walker.model.visible = false;
  return { ...walker, ...NO_ROUTE };
});

const focusWays = (ways, crowd) => Array.from({ length: QUALITY.id === "low" ? crowd.lowFocus : crowd.focus }, () => ways.map(({ a, b }) => ({ a, b, offset: crowd.focusOffset }))).flat();

function openTest(probe, stalls, clear) {
  return (x, z) => !probe.inBuilding(x, z) && !stalls.some((stall) => Math.abs(stall.x - x) < clear && Math.abs(stall.z - z) < clear && Math.hypot(stall.x - x, stall.z - z) < clear);
}

export function createMarketCrowd(look, stalls, ways, collision, troupe, focus) {
  const group = new THREE.Group();
  group.name = "marketCrowd";
  const crowd = look.crowd;
  const count = Math.ceil((QUALITY.id === "low" ? crowd.lowCount : crowd.count) * QUALITY.walkers);
  let walkers = [];
  let open = false;
  let focused = false;
  const weighted = focusWays(ways, crowd);
  const clearOf = openTest(collision.probe, stalls, look.stall.radius + crowd.stallGap);
  const setFocus = (wanted) => {
    if (wanted === focused) return;
    focused = wanted;
    focus(wanted ? weighted : null);
  };
  const ready = troupe
    .then((list) => Promise.allSettled(list.map(loadCharacter)))
    .then((results) => {
      const characters = results.filter((result) => result.status === "fulfilled").map((result) => result.value);
      walkers = characters.length === 0 ? [] : Array.from({ length: count }, (_, index) => createWalker(characters[index % characters.length], group, index < count * crowd.standers && stalls.length > 0, crowd));
    });
  return {
    group,
    ready,
    setOpen(level) {
      open = level;
      if (!open) walkers = hideAll(walkers);
      if (!open) setFocus(false);
    },
    update(player, dt, sight) {
      if (!open) return;
      const near = ways.some(({ a, b }) => distanceToSegment(player.x, player.z, a, b) <= crowd.reach);
      setFocus(near);
      if (!near) {
        walkers = hideAll(walkers);
        return;
      }
      if (walkers.length === 0) return;
      const setting = { ways, stalls, open: clearOf, player, crowd, sight };
      walkers = walkers.map((walker) => stepped(walker, setting, dt));
    },
  };
}
