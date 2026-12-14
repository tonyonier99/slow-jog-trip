import { GRAB } from "./grabConfig.js";

const EMPTY = Object.freeze({ holding: null, near: null, nearFor: 0, lostFor: 0 });

export const emptyGrips = (sides) => Object.freeze(Object.fromEntries(sides.map((side) => [side, EMPTY])));

function nearest(items, hand) {
  const reachable = items
    .filter((item) => item.state !== "held" && item.cool <= 0)
    .map((item) => ({ item, away: Math.hypot(item.x - hand.x, item.y - hand.y, item.z - hand.z) }))
    .filter(({ away }) => away <= GRAB.reach)
    .sort((one, other) => one.away - other.away);
  return reachable.length > 0 ? reachable[0].item : null;
}

function reaching(grip, hand, items, dt) {
  const found = hand.tracked && hand.speed <= GRAB.calmSpeed ? nearest(items, hand) : null;
  if (!found) return { grip: EMPTY, take: null };
  const nearFor = found.id === grip.near ? grip.nearFor + dt : 0;
  if (nearFor < GRAB.holdSeconds) return { grip: { ...EMPTY, near: found.id, nearFor }, take: null };
  return { grip: { ...EMPTY, holding: found.id }, take: found.id };
}

function carrying(grip, hand, dt) {
  const lostFor = hand.tracked ? 0 : grip.lostFor + dt;
  if (lostFor >= GRAB.dropAfterSeconds) return { grip: EMPTY, let: "drop" };
  if (hand.tracked && hand.speed >= GRAB.throwSpeed) return { grip: EMPTY, let: "throw" };
  return { grip: { ...grip, lostFor }, let: null };
}

const carried = (item, side, hand) => ({ ...item, state: "held", by: side, x: hand.x, y: hand.y, z: hand.z, vx: hand.vx, vy: hand.vy, vz: hand.vz, idle: 0 });

function released(item, hand, player, how) {
  const boost = how === "throw" ? GRAB.throwGain - 1 : 0;
  const body = [-Math.sin(player.yaw) * player.speed, 0, -Math.cos(player.yaw) * player.speed];
  const [vx, vy, vz] = [hand.vx, hand.vy, hand.vz].map((value, axis) => (how === "throw" ? value + (value - body[axis]) * boost : body[axis]));
  return { ...item, state: "free", by: null, vx, vy, vz, cool: GRAB.regrabSeconds, idle: 0 };
}

function oneHand({ items, grips }, hand, player, dt) {
  const grip = grips[hand.side];
  if (grip.holding === null) {
    const next = reaching(grip, hand, items, dt);
    const taken = next.take === null ? items : items.map((item) => (item.id === next.take ? carried(item, hand.side, hand) : item));
    return { items: taken, grips: { ...grips, [hand.side]: next.grip } };
  }
  const next = carrying(grip, hand, dt);
  const update = (item) => (next.let ? released(item, hand, player, next.let) : carried(item, hand.side, hand));
  return { items: items.map((item) => (item.id === grip.holding ? update(item) : item)), grips: { ...grips, [hand.side]: next.grip } };
}

export function handled(items, grips, hands, player, dt) {
  return hands.reduce((state, hand) => oneHand(state, hand, player, dt), { items, grips });
}
