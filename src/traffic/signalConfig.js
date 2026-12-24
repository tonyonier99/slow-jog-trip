const list = (...items) => Object.freeze(items);
const spec = (values) => Object.freeze(values);

export const TIMING = spec({ green: list(22, 14), yellow: 3, clear: 2, stagger: 17 });

export const SIGNALS = spec({
  near: 13,
  aligned: 0.7,
  back: 24,
  crossing: spec({ reach: 5, before: 1 }),
  gentle: 0.9,
  hard: 5,
  over: -1,
  rank: spec({ avenue: 3, street: 2, lane: 1 }),
  extra: spec({
    meilun: spec({
      points: list(list(62, -230)),
      stops: list(spec({ road: "民權路", at: list(97.4, -288.4), follows: list(62, -230) }), spec({ road: "民權路", at: list(89, -253), follows: list(62, -230) })),
    }),
  }),
});

export const LENS = spec({
  colors: spec({ red: list(1.3, 0.025, 0.02), yellow: list(1.25, 0.5, 0.02), green: list(0.02, 1, 0.5) }),
  proud: 0.004,
  sides: 14,
  follows: 45,
  order: list("red", "yellow", "green"),
});
