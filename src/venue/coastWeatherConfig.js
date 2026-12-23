const f = Object.freeze;

export const COAST_WEATHER = f({
  cell: f([0.6, 0.65]),
  gap: 0.015,
  lift: 0.0,
  salt: 137,
  blotch: f({ scale: 0.55, amount: 0.07 }),
  streak: f({ every: 1.15, from: 0.3, reach: 1.7, amount: 0.42 }),
  sill: f({ every: 1.4, from: 0.5, reach: 0.8, amount: 0.25 }),
  foot: f({ reach: 0.7, amount: 0.22 }),
});
