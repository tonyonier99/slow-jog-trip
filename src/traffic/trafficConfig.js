const list = (...items) => Object.freeze(items);
const spec = (values) => Object.freeze(values);

export const TRAFFIC = spec({
  seed: 24801,
  cities: spec({
    fengchia: spec({ closed: list("逢大路"), night: list("文華路", "文華路138巷", "文華路162巷", "逢甲路"), extra: list("street") }),
    meilun: spec({ closed: list("洗車道"), night: list(), extra: list("street") }),
    meilunshan: spec({ closed: list(), night: list(), extra: list("street") }),
  }),
  count: spec({ eco: 6, low: 8, high: 16, max: 24 }),
  mix: list("scooter", "car", "scooter", "scooter", "car", "scooter", "bike", "scooter", "car", "scooter", "scooter", "car", "scooter", "car", "scooter", "bike"),
});

export const ROAD_CLASSES = spec({
  avenue: spec({ speed: list(9.5, 12.5), share: 3, apart: 14 }),
  street: spec({ speed: list(7.5, 10.5), share: 2.2, apart: 16 }),
  lane: spec({ speed: list(4.2, 5.6), share: 1, apart: 24 }),
});

export const KINDS = spec({
  car: spec({ needs: 2.3, side: 0, top: Infinity, accel: 1.6, brake: 2.6, turnGrip: 1.9, gap: 2.2, halt: 4.8 }),
  scooter: spec({ needs: 1.3, side: 0.45, top: Infinity, accel: 2, brake: 3, turnGrip: 2.6, gap: 1.6, halt: 3.6 }),
  bike: spec({ needs: 1.2, side: 0.75, top: 3.9, accel: 0.8, brake: 2, turnGrip: 2, gap: 1.4, halt: 3.4 }),
});

export const NET = spec({ join: 1, touch: 1.6, cluster: 18, trim: 3.4, trimMost: 34, shortest: 9, step: 2, turnStep: 1, bend: 0.55, uTurn: 4.5 });

export const ROOM = spec({ line: 0.65, beside: 0.2, across: 0.25, body: 0.3, slack: 0.12, ahead: 3, smooth: 3, perFrame: 3, primed: 500, kerb: 0.08, squeeze: 0.36, hard: 0.6, before: 5, verge: 1.1 });

export const DRIVE = spec({
  thinkSeconds: 0.2,
  horizon: 34,
  behind: 4,
  headway: 1.1,
  stopDecel: 5.5,
  person: spec({ radius: 0.3, wait: 2.6, side: 0.75, tight: 0.32, held: 3.5, kerb: 5, reach: 6, least: 0.22, lean: 0.2, passed: 0.3, pass: 1.7, creep: 1, near: 1.7, easy: 4 }),
  vehicle: spec({ side: 0.3, tight: 0.1, oncoming: 5, clear: 3 }),
  lateral: spec({ rate: 0.24, crawl: 0.65, slow: 2.4, least: 0.35, most: 1.1, ease: 2.2 }),
  still: spec({ apart: 0.5, after: 1, seen: 24 }),
  back: spec({ after: 4, near: 3, tight: 1.6, room: 17, slack: 0.5, speed: 0.9, most: 11 }),
  jam: spec({ after: 1.2, aim: 0.2, aside: 0.4 }),
  freeze: 0.2,
  creep: 0.05,
});

export const JUNCTION = spec({ ask: 14, stopShort: 0.8, clear: 0.55, room: 2.5, patience: 9, slowest: 2.2, through: 0.8, chain: 7, spill: 16, reroute: 8, small: 0.6 });

export const BLINKER = spec({ least: 0.5, seconds: 2.6, near: 7, period: 0.75, lit: 0.55, apart: 0.37 });

export const STAGE = spec({ from: 38, out: 122, to: 150, gone: 172, tries: 9, every: 0.35, sight: 4, stuck: 20, wide: 2.6, beside: 5, walker: 0.35, close: spec({ within: 35, enter: 3, turn: 2.5 }), keepOff: spec({ along: 2, ends: 6 }) });

export const WALKER = spec({ reach: 7, square: 0.25, stuck: 0.2 });
