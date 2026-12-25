const f = Object.freeze;
const list = (...items) => f(items);

export const PLAZA_MOSAIC = f({
  at: list(178.74, -350.31), along: list(0.789, 0.6144), side: list(-0.6144, 0.789),
  cell: list(1.85, 2.3), band: 0.2, stone: 0.15, gap: 0.2,
  light: list(0.72, 0.73, 0.71), joint: list(0.075, 0.08, 0.085), dark: list(0.05, 0.066, 0.062), trim: list(0.3, 0.285, 0.25),
  every: 5, phase: 4, fade: list(9, 34),
  stripe: f({ side: -9.8, half: 0.05, until: 11.8, color: list(0.42, 0.045, 0.06) }),
});

export const PLAZA_GATE = f({ s: list(14.9, 21.5), u: -13.7, rails: list(2.42, 3.16), post: 0.17, bar: 0.1, dash: 0.36, sign: f({ s: list(17.1, 19.1), y: list(2.5, 3.08), out: 0.12 }) });
export const PLAZA_PORTAL = f({ s: list(14.9, 21.3), u: -17.4, open: 1.3, top: 2.3, deep: 0.5, wing: 3.6, panel: f({ s: list(17.4, 18.7), y: list(1.62, 1.95) }) });
export const PLAZA_RAMPS = list(f({ s: list(9.6, 12), u: list(-5.9, -8.1), skew: 1.3 }), f({ s: list(21.9, 24.8), u: list(-5.9, -7.7), skew: -1.3 }));
export const RAMP_LOOK = f({ wide: 0.3, y: 0.1, thick: 0.012 });
