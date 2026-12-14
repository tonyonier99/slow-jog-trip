import { HITS } from "./venueConfig.js";

export function createFists() {
  let last = null;
  return (hands, arms, player, dt) => {
    if (!hands || !arms || dt <= 0) {
      last = null;
      return [];
    }
    const now = Object.fromEntries(Object.entries(hands).map(([side, at]) => [side, [at.x - player.x, at.y, at.z - player.z]]));
    const before = last;
    last = now;
    if (!before) return [];
    return Object.keys(now)
      .filter((side) => arms[side].trust >= HITS.trust)
      .map((side) => ({ x: hands[side].x, y: hands[side].y, z: hands[side].z, speed: Math.hypot(...now[side].map((value, axis) => value - before[side][axis])) / dt }));
  };
}

export function landed(fists, pose) {
  const within = (fist) => fist.y >= pose.y + HITS.low && fist.y <= pose.y + HITS.high && Math.hypot(fist.x - pose.x, fist.z - pose.z) <= HITS.radius;
  return fists.find((fist) => fist.speed >= HITS.minSpeed && within(fist)) ?? null;
}

export function blowOf(hits, fist, pose, seconds) {
  const recent = [...hits.filter((at) => seconds - at <= HITS.memorySeconds), seconds];
  if (recent.length >= HITS.knockAfter) return { kind: "down", hits: [] };
  return { kind: fist.y - pose.y >= HITS.headFrom ? "head" : "chest", hits: recent };
}

export function reactionLength(kind, duration) {
  return kind === "down" ? 2 * duration + HITS.downSeconds : duration;
}

export function clipTime({ kind, age, duration }) {
  if (kind !== "down") return Math.min(age, duration);
  if (age <= duration) return age;
  return age <= duration + HITS.downSeconds ? duration : Math.max(0, 2 * duration + HITS.downSeconds - age);
}
