import { NET } from "./netConfig.js";

const MS_PER_SECOND = 1000;
const TURN = Math.PI * 2;

export const emptyRoster = Object.freeze({});

const snapOf = ({ sentMs, x, z, yaw, speed, cadence, mode }) => ({ sentMs, x, z, yaw, speed, cadence, mode });
const newest = (player) => player.snaps[player.snaps.length - 1];
const mixed = (from, to, share) => from + (to - from) * share;
const turned = (from, to, share) => from + (to - from - TURN * Math.round((to - from) / TURN)) * share;

function burstAfter(burst, nowMs) {
  return burst && nowMs - burst.sinceMs < MS_PER_SECOND ? { sinceMs: burst.sinceMs, count: burst.count + 1 } : { sinceMs: nowMs, count: 1 };
}

function playerAfter(previous, message, nowMs) {
  const burst = burstAfter(previous?.burst, nowMs);
  if (previous && burst.count > NET.floodPerSecond) return { ...previous, burst };
  if (previous && message.sentMs <= newest(previous).sentMs) return { ...previous, burst, heardMs: nowMs };
  const snap = snapOf(message);
  const jumped = previous && Math.hypot(snap.x - newest(previous).x, snap.z - newest(previous).z) > NET.jumpMeters;
  return {
    id: message.id,
    name: message.name,
    lookId: message.lookId,
    colors: message.colors,
    arms: message.arms,
    snaps: previous && !jumped ? [...previous.snaps, snap].slice(-NET.keep) : [snap],
    offset: Math.min(previous?.offset ?? Infinity, nowMs - message.sentMs),
    burst,
    heardMs: nowMs,
  };
}

const without = (roster, id) => Object.fromEntries(Object.entries(roster).filter(([key]) => key !== id));

export function heard(roster, message, nowMs, selfId) {
  if (message.id === selfId) return roster;
  if (message.kind === "bye") return Object.hasOwn(roster, message.id) ? without(roster, message.id) : roster;
  const known = Object.hasOwn(roster, message.id) ? roster[message.id] : null;
  if (!known && Object.keys(roster).length >= NET.room - 1) return roster;
  return { ...roster, [message.id]: playerAfter(known, message, nowMs) };
}

export function forgotten(roster, nowMs) {
  const kept = Object.values(roster).filter((player) => nowMs - player.heardMs <= NET.silentMs);
  return kept.length === Object.keys(roster).length ? roster : Object.fromEntries(kept.map((player) => [player.id, player]));
}

function coasting(last, aheadMs) {
  const seconds = Math.min(aheadMs, NET.coastMs) / MS_PER_SECOND;
  const stopped = aheadMs > NET.coastMs;
  return {
    ...last,
    x: last.x - Math.sin(last.yaw) * last.speed * seconds,
    z: last.z - Math.cos(last.yaw) * last.speed * seconds,
    speed: stopped ? 0 : last.speed,
    cadence: stopped ? 0 : last.cadence,
  };
}

function poseAt(snaps, sentMs) {
  const next = snaps.findIndex((snap) => snap.sentMs >= sentMs);
  if (next === 0) return snaps[0];
  if (next < 0) return coasting(snaps[snaps.length - 1], sentMs - snaps[snaps.length - 1].sentMs);
  const [from, to] = [snaps[next - 1], snaps[next]];
  const share = (sentMs - from.sentMs) / (to.sentMs - from.sentMs);
  return {
    ...from,
    x: mixed(from.x, to.x, share),
    z: mixed(from.z, to.z, share),
    yaw: turned(from.yaw, to.yaw, share),
    speed: mixed(from.speed, to.speed, share),
    cadence: mixed(from.cadence, to.cadence, share),
  };
}

export function seenAt(roster, nowMs) {
  return Object.values(roster).map((player) => {
    const { x, z, yaw, speed, cadence, mode } = poseAt(player.snaps, nowMs - NET.delayMs - player.offset);
    return { id: player.id, name: player.name, lookId: player.lookId, colors: player.colors, arms: player.arms, x, z, yaw, speed, cadence, mode };
  });
}
