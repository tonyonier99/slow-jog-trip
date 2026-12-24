const spec = (value) => Object.freeze(value);
const row = (...values) => Object.freeze(values);

export const MOS_FAIR = spec({
  columnMark: 1000,
  meters: 3.2,
  calm: 0.12,
  form: spec({
    looks: row("mosPier"),
    base: 0.7, rise: 1.15, across: 3.6, shift: 1.8,
    joint: 0.009, level: 0.42, cross: 0.8, groove: 0.35,
    tone: 0.05,
    brush: spec({ size: row(1.3, 0.028), depth: 0.075 }),
    cloud: spec({ meters: 0.85, depth: 0.1 }),
    rain: spec({ size: row(0.11, 2.6), mask: 1.1, from: 0.5, to: 0.85, depth: 0.2 }),
    pore: spec({ meters: 0.016, from: 0.86, to: 0.95, depth: 0.32 }),
    foot: spec({ height: 0.6, depth: 0.55, tint: row(0.72, 0.65, 0.55) }),
  }),
  column: spec({ cloud: 0.22, meters: 0.32 }),
  course: spec({ looks: row("mosBridge", "mosTile"), rise: 0.105, joint: 0.0045, level: 0.82, tone: 0.04, cloud: spec({ meters: 1.6, depth: 0.05 }) }),
  smooth: spec({ looks: row("mosSiding") }),
});
