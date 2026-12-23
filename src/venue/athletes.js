import * as THREE from "three";
import { createArmRig } from "../people/armRig.js";
import { armsFromSpec } from "../people/armSpec.js";
import { SWING, swingingArms } from "../people/armSwing.js";
import { loadCharacter, spawn } from "../people/character.js";
import { enroll, present, waits } from "../people/crowdStrain.js";
import { farBodyFor, placeBody } from "../people/farBody.js";
import { randomWear } from "../people/tint.js";
import { blowOf, clipTime, landed, reactionLength } from "./athleteHits.js";
import { laneRunner, laneStep, shuttleRunner, shuttleStep, stroller, strollStep } from "./athleteMoves.js";
import { QUALITY, thinned } from "../quality.js";
import { ATHLETES, HITS } from "./venueConfig.js";
import { CITY } from "../city/cityConfig.js";

const THIN_KEEP = CITY.athleteThinKeep ?? ATHLETES.cull.thinKeep;

const between = ([low, high], roll) => low + (high - low) * roll;

function cast(character, group, moves) {
  const wear = randomWear(character.entry, Math.random);
  const model = spawn(character, wear);
  const look = farBodyFor(model, character, wear);
  enroll(model);
  const rig = createArmRig(model);
  const mixer = new THREE.AnimationMixer(model);
  const actions = moves.map(({ clip, fullSpeed }, index) => {
    const action = mixer.clipAction(clip);
    action.time = Math.random() * clip.duration;
    action.setEffectiveWeight(index === 0 ? 1 : 0);
    return { action: action.play(), fullSpeed };
  });
  model.visible = false;
  group.add(model);
  return { model, look, mixer, rig, actions, character, owed: 0, seen: false, hittable: true, hits: [], reaction: null };
}

const gaitMove = (character, name) => ({ clip: character.gait(name).moving, fullSpeed: character.gait(name).fullSpeed });
const stillMove = (character, name) => ({ clip: character.clip(ATHLETES.clips[name]), fullSpeed: null });

function blend({ actions }, chosen, speed, dt) {
  const rate = Math.min(1, dt / ATHLETES.fade);
  actions.forEach(({ action, fullSpeed }, index) => {
    const weight = action.getEffectiveWeight();
    action.setEffectiveWeight(weight + ((index === chosen ? 1 : 0) - weight) * rate);
    if (fullSpeed !== null) action.timeScale = speed / fullSpeed;
  });
}

function runnerOf(character, group, track, kind) {
  const moves = kind === "sprint" ? [gaitMove(character, "sprint"), gaitMove(character, "jog")] : [gaitMove(character, ATHLETES[kind].gait)];
  const body = cast(character, group, moves);
  return {
    ...body,
    state: laneRunner(track, kind, Math.random),
    step(state, player, dt) {
      const { runner, pose } = laneStep(track, state, player, dt);
      blend(body, pose.fast ? 0 : 1, pose.speed, dt);
      return { state: runner, pose: { ...pose, y: 0 } };
    },
  };
}

function shuttleOf(character, group, { from, to }) {
  const body = cast(character, group, [gaitMove(character, "jog"), stillMove(character, "idle")]);
  return {
    ...body,
    state: shuttleRunner(from, to, Math.random),
    step(state, player, dt) {
      const { shuttle, pose } = shuttleStep(state, dt);
      blend(body, pose.speed > 0 ? 0 : 1, pose.speed, dt);
      return { state: shuttle, pose: { ...pose, y: 0 } };
    },
  };
}

function strollerOf(character, group, start, rules) {
  const body = cast(character, group, [gaitMove(character, "walk"), stillMove(character, "idle")]);
  return {
    ...body,
    state: stroller(start, Math.random),
    step(state, player, dt) {
      const { walker, pose } = strollStep(state, dt, rules);
      blend(body, pose.speed > 0 ? 0 : 1, pose.speed, dt);
      return { state: walker, pose: { ...pose, y: 0 } };
    },
  };
}

function fixedOf(character, group, spot) {
  const body = cast(character, group, [stillMove(character, spot.kind)]);
  const swing = spot.kind === "swing" ? swingingArms(between(ATHLETES.swingSeconds, Math.random())) : null;
  if (spot.kind === "dance") body.actions[0].action.time = Math.random() * 0.08;
  return {
    ...body,
    hittable: spot.y === 0 && !HITS.spared.includes(spot.kind),
    state: { seconds: Math.random() * 10 },
    after: swing ? (state) => body.rig.pose(armsFromSpec(swing(state.seconds), SWING.curl, body.rig)) : null,
    step: (state, player, dt) => ({ state: { seconds: state.seconds + dt }, pose: spot }),
  };
}

function shown(athlete, pose, world) {
  const { player } = world;
  const { behind, slowBeyond, shadowWithin } = ATHLETES.cull;
  const hideBeyond = QUALITY.id === "low" ? ATHLETES.cull.lowHideBeyond : ATHLETES.cull.hideBeyond;
  const [dx, dz] = [pose.x - player.x, pose.z - player.z];
  const far = Math.hypot(dx, dz);
  const ahead = -dx * Math.sin(player.yaw) - dz * Math.cos(player.yaw);
  const thinnedOut = athlete.sparse && far > ATHLETES.cull.thinBeyond;
  const open = far <= hideBeyond && ahead > -behind && !thinnedOut;
  return { visible: open && !world.screens.screened(world.eye, pose), slow: far > slowBeyond, shadowed: far <= shadowWithin };
}

function struck(athlete, kind, pose) {
  const clip = athlete.character.clip(HITS.clips[kind]);
  const action = athlete.mixer.clipAction(clip);
  athlete.actions.forEach((item) => item.action.setEffectiveWeight(0));
  action.timeScale = 0;
  action.setEffectiveWeight(1);
  action.play();
  return { kind, action, pose, age: 0, duration: clip.duration, length: reactionLength(kind, clip.duration) };
}

function reacting(athlete, dt) {
  const reaction = { ...athlete.reaction, age: athlete.reaction.age + dt };
  reaction.action.time = clipTime(reaction);
  if (reaction.age < reaction.length) return { next: { ...athlete, reaction }, pose: reaction.pose, posed: false };
  reaction.action.setEffectiveWeight(0);
  reaction.action.stop();
  athlete.actions[0].action.setEffectiveWeight(1);
  return { next: { ...athlete, reaction: null }, pose: reaction.pose, posed: false };
}

function routine(athlete, world, dt) {
  const { state, pose } = athlete.step(athlete.state, world.player, dt);
  const fist = athlete.hittable && present(athlete.model) ? landed(world.fists, pose) : null;
  if (!fist) return { next: { ...athlete, state }, pose, posed: true };
  const blow = blowOf(athlete.hits, fist, pose, world.seconds);
  return { next: { ...athlete, state, hits: blow.hits, reaction: { ...struck(athlete, blow.kind, pose), by: fist.item ?? null } }, pose, posed: false };
}

function stepped(athlete, world, dt, frame) {
  const { next, pose, posed } = athlete.reaction ? reacting(athlete, dt) : routine(athlete, world, dt);
  const { visible, slow, shadowed } = shown(next, pose, world);
  next.model.visible = visible;
  if (!visible) return { ...next, owed: 0, seen: false };
  next.model.position.set(pose.x, pose.y, pose.z);
  next.model.rotation.y = pose.yaw;
  const seen = placeBody(next.look, next.model, world.sight, shadowed);
  const owed = next.owed + dt;
  if (!seen) return { ...next, owed, seen };
  if (slow && next.seen && frame % ATHLETES.cull.slowEvery !== 0) return { ...next, owed };
  if (next.seen && waits(next.model, owed)) return { ...next, owed };
  next.mixer.update(owed);
  if (posed) next.after?.(next.state);
  return { ...next, owed: 0, seen };
}

function startSpots(layout, count, rules) {
  const { track } = layout;
  const reach = track.straight / 2 + track.radius;
  const spots = [];
  for (let attempt = 0; attempt < count * 40 && spots.length < count; attempt += 1) {
    const spot = track.world((Math.random() * 2 - 1) * reach, (Math.random() * 2 - 1) * track.radius);
    if (rules.allowed(...spot) && !rules.blocked(...spot)) spots.push(spot);
  }
  return spots;
}

function rolesOf(layout, rules) {
  const { people } = layout.venue;
  const lanes = (kind, count) => Array.from({ length: Math.ceil(count * QUALITY.crowd) }, () => (character, group) => runnerOf(character, group, layout.track, kind));
  const fixed = (warming) => thinned(layout.spots, QUALITY.crowd)
    .filter((spot) => ATHLETES.warmUps.includes(spot.kind) === warming)
    .map((spot) => (character, group) => fixedOf(character, group, spot));
  return {
    runners: [
      ...lanes("jog", people.joggers),
      ...lanes("sprint", people.sprinters),
      ...layout.shuttles.map((line) => (character, group) => shuttleOf(character, group, line)),
      ...fixed(true),
    ],
    street: [
      ...lanes("walk", people.walkers),
      ...startSpots(layout, Math.ceil(people.strollers * QUALITY.crowd), rules).map((spot) => (character, group) => strollerOf(character, group, spot, rules)),
      ...fixed(false),
    ],
  };
}

async function loadSquad({ street, runners }) {
  const results = await Promise.allSettled([...street, ...runners].map(loadCharacter));
  const loaded = (part) => part.filter((result) => result.status === "fulfilled").map((result) => result.value);
  const everyone = loaded(results);
  if (everyone.length === 0) throw new Error("場上的人一個都沒載入");
  const orAnyone = (part) => (part.length > 0 ? part : everyone);
  return {
    characters: { street: orAnyone(loaded(results.slice(0, street.length))), runners: orAnyone(loaded(results.slice(street.length))) },
    failed: results.filter((result) => result.status === "rejected"),
  };
}

function strollRules(layout) {
  const { inside, clear } = ATHLETES.stroll;
  return {
    allowed: (x, z) => layout.track.locate(x, z).offset < -inside,
    blocked: (x, z) => layout.obstacles.some((obstacle) => Math.hypot(obstacle.x - x, obstacle.z - z) < obstacle.radius + clear),
    random: Math.random,
  };
}

export function createAthletes(layout, squad, screens) {
  const group = new THREE.Group();
  let athletes = [];
  let frame = 0;
  let seconds = 0;
  const ready = squad
    .then(loadSquad)
    .then(({ characters, failed }) => {
      const roles = rolesOf(layout, strollRules(layout));
      athletes = ["runners", "street"]
        .flatMap((part) => roles[part].map((make, index) => make(characters[part][index % characters[part].length], group)))
        .map((athlete, index) => ({ ...athlete, sparse: index % THIN_KEEP !== 0 }));
      if (failed.length > 0) throw new Error(`場上有 ${failed.length} 位人物沒載入（${failed[0].reason.message}）`);
    });
  return {
    group,
    ready,
    count: () => athletes.length,
    update(player, dt, fists, sight) {
      frame += 1;
      seconds += dt;
      const world = { player, fists, seconds, sight, screens, eye: sight.eyePoint() };
      const before = athletes;
      athletes = athletes.map((athlete) => stepped(athlete, world, dt, frame));
      return athletes.filter((athlete, index) => athlete.reaction && !before[index].reaction).map(({ reaction }) => ({ kind: reaction.kind, by: reaction.by }));
    },
    struckNow: () => athletes.filter((athlete) => athlete.reaction).length,
  };
}
