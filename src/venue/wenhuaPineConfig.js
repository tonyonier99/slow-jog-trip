const f = Object.freeze;

export const PINE_LOOK = f({
  venue: "fengchia",
  boleSpread: 1.2, taper: 0.62, foot: 0.6, footRise: 2.6,
  gap: 0.72, spread: 1.05, least: 4, crowd: 0.92, leastReach: 0.3,
  jitter: f([0.72, 1.2]), skew: 0.45, inner: 0.12, droop: f([0.06, 0.26]), tall: f([0.55, 1.35]), across: 0.75, leastHalf: 0.12,
  shades: f([0.62, 1.1]), climb: f([0.82, 1.12]), innerShade: 0.5, lift: 0.45,
  tones: f({ green: 0xcfcfe2, rust: 0xdcb4ac }),
  leader: f({ high: 1.1, half: 0.16 }),
  leaves: f({ high: f({ kit: "araucaria", grid: 2, rows: 2, wash: f([1.05, 1.05, 1.05]), solid: f({ uv: f([0.875, 0.2266]), color: 0x35482a }) }), low: f({ kit: "hedge", grid: 3, rows: 2, wash: f([0.33, 0.44, 0.78]), solid: f({ uv: f([0.7422, 0.2109]), color: 0x303613 }) }) }),
  trunk: 0.0125, wood: 0x2b211b, sides: 7,
  core: f({ share: 0.36, lift: 0.8, top: 0.62, color: 0x1c251c }),
  near: f({ step: 1, fat: 1, shadow: true }), far: f({ step: 1.7, fat: 1.6 }),
  farFrom: 80, view: 150,
});
