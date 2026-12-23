const list = (...items) => Object.freeze(items);

export const PARTIES = Object.freeze({
  order: list("walk", "pair", "chat", "walk", "sit", "walk", "wait", "pair", "walk", "chat", "walk", "sit"),
  sizes: Object.freeze({ walk: 1, pair: 2, chat: 2, wait: 1, sit: 1 }),
  still: list("chat", "wait", "sit"),
});

export const LANE = Object.freeze({ keep: list(0.15, 0.55), half: 0.55, margin: 0.3, abreast: 0.62, abreastFrom: 1, trail: 1.1, shiftPerSecond: 0.6, turnPerSecond: 3.6 });
export const YIELD = Object.freeze({ within: 2.6, side: 0.85, shift: 0.8, car: 0.6, patience: 1.2 });
export const CHAT = Object.freeze({ apart: 0.92, twist: 0.35, turnSeconds: list(5, 9) });
export const SEAT = Object.freeze({ thigh: 0.1, forward: 0.2, seatHeight: 0.44 });
export const POP = Object.freeze({ within: 50 });
