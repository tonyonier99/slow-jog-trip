import { JUNCTION } from "./trafficConfig.js";

function near(a, b, reach) {
  return a.some(([ax, az]) => b.some(([bx, bz]) => (ax - bx) ** 2 + (az - bz) ** 2 < reach * reach));
}

const crosses = (own, other) => {
  if (own.way !== undefined) return other.way !== own.way && (own.hard || Math.min(own.wide, other.wide) > JUNCTION.small);
  return near(own.curve, other.curve, own.wide + other.wide + JUNCTION.clear);
};

export function gateBook() {
  return Object.freeze({ held: new Map(), queue: new Map() });
}

export function released(book, holds) {
  const alive = new Set(holds);
  const kept = (list, key) => list.filter(({ id }) => alive.has(`${key}|${id}`));
  const next = (lists) => new Map([...lists].map(([key, list]) => [key, kept(list, key)]).filter(([, list]) => list.length > 0));
  return Object.freeze({ held: next(book.held), queue: next(book.queue) });
}

export const holds = (book, key, id) => (book.held.get(key) ?? []).some((item) => item.id === id);

const joined = (lists, key, item) => new Map(lists).set(key, [...(lists.get(key) ?? []).filter(({ id }) => id !== item.id), item]);

function verdict(book, { key, request }, now, exitFree) {
  const waiting = book.queue.get(key) ?? [];
  const own = waiting.find(({ id }) => id === request.id) ?? { ...request, since: now };
  const ahead = waiting.filter(({ id, since, stuck }) => !stuck && id !== own.id && (since < own.since || (since === own.since && id < own.id)));
  const taken = (book.held.get(key) ?? []).some((other) => crosses(own, other));
  return { own, taken, ok: !taken && !ahead.some((other) => crosses(own, other)) && (exitFree || now - own.since > JUNCTION.patience) };
}

export function asked(book, wants, now, exitFree) {
  const open = wants.filter(({ key, request }) => !holds(book, key, request.id));
  if (open.length === 0) return book;
  const views = open.map((want) => ({ key: want.key, ...verdict(book, want, now, exitFree) }));
  const whole = views.every(({ ok }) => ok);
  if (whole) {
    const held = views.reduce((lists, { key, own }) => joined(lists, key, own), book.held);
    const queue = views.reduce((lists, { key, own }) => new Map(lists).set(key, (lists.get(key) ?? []).filter(({ id }) => id !== own.id)), book.queue);
    return Object.freeze({ held, queue });
  }
  const [first] = views;
  const stuck = !exitFree || views.some(({ taken }) => taken);
  return Object.freeze({ ...book, queue: joined(book.queue, first.key, { ...first.own, stuck }) });
}
