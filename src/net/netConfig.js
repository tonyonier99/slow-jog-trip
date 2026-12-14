export const NET = Object.freeze({
  version: 1,
  channel: "jog-together",
  sendPerSecond: 10,
  delayMs: 220,
  coastMs: 300,
  silentMs: 3000,
  keep: 8,
  room: 20,
  maxBytes: 3000,
  floodPerSecond: 40,
  reachMeters: 2000,
  jumpMeters: 12,
  topSpeed: 12,
  topCadence: 320,
  armTrust: 0.5,
  places: Object.freeze({ meters: 2, radians: 3, parts: 2 }),
});

export const NICKNAME = Object.freeze({ longest: 12, fallback: "跑者", tail: 3, storageKey: "nickname" });

export const NAME_TAGS = Object.freeze({ lift: 0.3, reachMeters: 140, fadeFromMeters: 90, shrinkFromMeters: 14, smallest: 0.7 });

export const TOGETHER = Object.freeze({ namesShown: 4 });
