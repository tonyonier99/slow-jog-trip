import { insideConvex } from "./convexClip.js";
import { CITY } from "./cityConfig.js";
import { distanceToSegment } from "./planMath.js";
import { startSegmentWorld } from "./segmentWorld.js";

function distanceTo(polygon, x, z) {
  if (insideConvex(polygon, [x, z])) return 0;
  return Math.min(...polygon.map((a, index) => distanceToSegment(x, z, a, polygon[(index + 1) % polygon.length])));
}

async function loadSegmentPlan(entry) {
  const response = await fetch(entry.file);
  if (!response.ok) throw new Error(`溪流第 ${entry.id} 段平面圖下載失敗（${response.status}）`);
  const plan = await response.json().catch(() => {
    throw new Error(`溪流第 ${entry.id} 段平面圖讀不出來（不是合法的 JSON）`);
  });
  if (!plan.frame?.own || !Array.isArray(plan.buildings) || !Array.isArray(plan.roads)) throw new Error(`溪流第 ${entry.id} 段平面圖缺少範圍或清單`);
  return plan;
}

export function compositeCollision(base, live) {
  const holders = () => [base, ...live()];
  const ownerAt = (x, z) => holders().find((holder) => insideConvex(holder.own, [x, z], -CITY.bodyRadius)) ?? holders().find((holder) => insideConvex(holder.own, [x, z])) ?? null;
  const blockedByOthers = (owner, { x, z }) => holders().some((holder) => holder !== owner && holder.collision.probe.inBuilding(x, z));
  const isWalkable = (point) => {
    const owner = ownerAt(point.x, point.z);
    return Boolean(owner) && owner.collision.isWalkable(point) && !blockedByOthers(owner, point);
  };
  const resolveMove = (from, to) => {
    const owner = ownerAt(to.x, to.z);
    if (owner && owner === ownerAt(from.x, from.z)) {
      const moved = owner.collision.resolveMove(from, to);
      return blockedByOthers(owner, moved) ? from : moved;
    }
    return [to, { x: to.x, z: from.z }, { x: from.x, z: to.z }].find(isWalkable) ?? from;
  };
  const probeOf = (x, z) => (ownerAt(x, z) ?? base).collision.probe;
  const probe = Object.freeze({
    inBuilding: (x, z) => holders().some((holder) => holder.collision.probe.inBuilding(x, z)),
    inWater: (x, z) => probeOf(x, z).inWater(x, z),
  });
  const streetNameAt = (x, z) => (ownerAt(x, z) ?? base).collision.streetNameAt(x, z);
  return Object.freeze({ isWalkable, resolveMove, probe, streetNameAt });
}

const NO_HOOKS = Object.freeze({ added: () => null, removed: () => null });

function createBuilder(scene, kit, warm, report, hooks) {
  const queue = [];
  const warming = new Set();
  let job = null;
  function advance() {
    if (!job) {
      if (queue.length === 0) return false;
      const { state, plan } = queue.shift();
      job = state.dropped ? null : { state, work: startSegmentWorld(plan, kit) };
      return true;
    }
    const world = job.work.step();
    if (!world) return true;
    const { state } = job;
    job = null;
    const warmed = warm(world.group).catch((error) => report(`溪流分段預先編譯著色器失敗：${error.message}`)).then(() => {
      warming.delete(warmed);
      if (state.dropped) world.dispose();
      else {
        state.world = world;
        scene.add(world.group);
        hooks.added(state.entry.id, world);
      }
    });
    warming.add(warmed);
    return true;
  }
  return { add: (item) => queue.push(item), advance, settled: () => Promise.all([...warming]) };
}

function createRequests(states, builder, report, retryMs) {
  const askAgainLater = (state) => setTimeout(() => {
    if (states.get(state.entry.id) === state) states.delete(state.entry.id);
  }, retryMs);
  return function request(entry) {
    const state = { entry, world: null, dropped: false };
    states.set(entry.id, state);
    state.loading = loadSegmentPlan(entry).then(
      (plan) => {
        if (!state.dropped) builder.add({ state, plan });
      },
      (error) => {
        askAgainLater(state);
        report(error.message);
      },
    );
    return state;
  };
}

function dropper(states, scene, hooks) {
  return (state) => {
    state.dropped = true;
    states.delete(state.entry.id);
    if (!state.world) return;
    hooks.removed(state.entry.id);
    scene.remove(state.world.group);
    state.world.dispose();
  };
}

export function createRiverSegments({ index, kit, scene, base, report, reach, warm, hooks = NO_HOOKS }) {
  const states = new Map();
  const entries = index.segments.filter((entry) => entry.built);
  const ready = () => [...states.values()].filter((state) => state.world);
  const collision = compositeCollision({ own: index.base.own, collision: base }, () => ready().map(({ entry, world }) => ({ own: entry.own, collision: world.collision })));
  const builder = createBuilder(scene, kit, warm, report, hooks);
  const request = createRequests(states, builder, report, reach.retryMs);
  const drop = dropper(states, scene, hooks);

  function update(player) {
    entries.forEach((entry) => {
      const away = distanceTo(entry.ground, player.x, player.z);
      if (away <= reach.load && !states.has(entry.id)) request(entry);
      if (away > reach.drop && states.has(entry.id)) drop(states.get(entry.id));
    });
    builder.advance();
    ready().forEach(({ world }) => world.update(player));
  }

  async function prime(point) {
    const near = entries.filter((entry) => distanceTo(entry.ground, point.x, point.z) <= reach.load);
    await Promise.all(near.map((entry) => request(entry).loading));
    while (builder.advance());
    await builder.settled();
  }

  return { collision, update, prime };
}
