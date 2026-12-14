import { ATHLETES } from "./venueConfig.js";

const between = ([low, high], roll) => low + (high - low) * roll;
const yawToward = (dx, dz) => Math.atan2(dx, dz);
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

export function laneRunner(track, kind, random) {
  const rules = ATHLETES[kind];
  const lane = rules.lanes[0] + Math.floor(random() * (rules.lanes[1] - rules.lanes[0] + 1));
  const offset = (lane - 0.5) * track.laneWidth;
  return { kind, offset, shift: 0, along: random() * track.lapOf(offset), pace: between(rules.pace, random()), easy: rules.easy ? between(rules.easy, random()) : null };
}

function passing(pose, player) {
  const { ahead, behind, side } = ATHLETES.pass;
  const [dx, dz] = [player.x - pose.x, player.z - pose.z];
  const forward = dx * pose.heading[0] + dz * pose.heading[1];
  const across = dx * pose.heading[1] - dz * pose.heading[0];
  return forward > -behind && forward < ahead && Math.abs(across) < side;
}

export function laneStep(track, runner, player, dt) {
  const before = track.at(runner.offset, runner.along);
  const fast = runner.easy === null || before.part === "home" || before.part === "back";
  const speed = fast ? runner.pace : runner.easy;
  const wanted = passing(before, player) ? ATHLETES.pass.shift : 0;
  const reach = ATHLETES.pass.perSecond * dt;
  const shift = runner.shift + Math.max(-reach, Math.min(reach, wanted - runner.shift));
  const along = runner.along + speed * dt;
  const pose = track.at(runner.offset, along, shift);
  return { runner: { ...runner, shift, along }, pose: { x: pose.x, z: pose.z, yaw: yawToward(pose.heading[0], pose.heading[1]), speed, fast } };
}

export function shuttleRunner(from, to, random) {
  return { from, to, at: random(), heading: 1, rest: 0, pace: between(ATHLETES.shuttle.pace, random()) };
}

export function shuttleStep(shuttle, dt) {
  const length = Math.hypot(shuttle.to[0] - shuttle.from[0], shuttle.to[1] - shuttle.from[1]);
  const dir = [(shuttle.to[0] - shuttle.from[0]) / length, (shuttle.to[1] - shuttle.from[1]) / length];
  const resting = shuttle.rest > 0;
  const moved = resting ? shuttle.at : shuttle.at + (shuttle.heading * shuttle.pace * dt) / length;
  const turned = moved <= 0 || moved >= 1;
  const next = { ...shuttle, at: Math.max(0, Math.min(1, moved)), heading: turned ? -shuttle.heading : shuttle.heading, rest: turned ? ATHLETES.shuttle.rest : Math.max(0, shuttle.rest - dt) };
  const yaw = yawToward(dir[0] * next.heading, dir[1] * next.heading);
  return { shuttle: next, pose: { x: shuttle.from[0] + dir[0] * length * next.at, z: shuttle.from[1] + dir[1] * length * next.at, yaw, speed: resting || turned ? 0 : shuttle.pace } };
}

function clearWay(from, to, blocked) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const steps = Math.ceil(length / ATHLETES.stroll.step);
  return Array.from({ length: steps }, (_, index) => (index + 1) / steps).every((share) => !blocked(from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share));
}

function nextTarget(stroller, allowed, blocked, random) {
  const { reach, tries } = ATHLETES.stroll;
  for (let attempt = 0; attempt < tries; attempt += 1) {
    const [far, bearing] = [between(reach, random()), random() * 2 * Math.PI];
    const target = [stroller.x + Math.cos(bearing) * far, stroller.z + Math.sin(bearing) * far];
    if (allowed(target[0], target[1]) && clearWay([stroller.x, stroller.z], target, blocked)) return target;
  }
  return null;
}

export function stroller(spot, random) {
  return { x: spot[0], z: spot[1], yaw: random() * 2 * Math.PI, target: null, pause: between(ATHLETES.stroll.pause, random()), pace: between(ATHLETES.stroll.pace, random()) };
}

export function strollStep(walker, dt, { allowed, blocked, random }) {
  if (walker.pause > 0) return { walker: { ...walker, pause: walker.pause - dt }, pose: { x: walker.x, z: walker.z, yaw: walker.yaw, speed: 0 } };
  const target = walker.target ?? nextTarget(walker, allowed, blocked, random);
  if (!target) return { walker: { ...walker, pause: between(ATHLETES.stroll.pause, random()) }, pose: { x: walker.x, z: walker.z, yaw: walker.yaw, speed: 0 } };
  const [dx, dz] = [target[0] - walker.x, target[1] - walker.z];
  const left = Math.hypot(dx, dz);
  const step = walker.pace * dt;
  const arrived = left <= step;
  const yaw = walker.yaw + wrap(yawToward(dx, dz) - walker.yaw) * Math.min(1, ATHLETES.turnPerSecond * dt);
  const [x, z] = arrived ? target : [walker.x + (dx / left) * step, walker.z + (dz / left) * step];
  const next = { ...walker, x, z, yaw, target: arrived ? null : target, pause: arrived ? between(ATHLETES.stroll.pause, random()) : 0 };
  return { walker: next, pose: { x, z, yaw, speed: arrived ? 0 : walker.pace } };
}
