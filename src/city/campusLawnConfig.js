const f = Object.freeze;

export const CAMPUS_LAWN = f({
  kinds: f(["lawn", "green", "park"]),
  map: f({ rect: f([-282, -112, 126, 310]), perMeter: 5, reach: 1.6 }),
  fringe: 0.09,
  litter: f({ texture: "scattered_leaves_009", meters: 1.9, tint: 0xa8a19a, grey: 0.55, from: 0.08, to: 0.42, wander: 0.7, share: 0.9 }),
  long: f({ to: 1.1, tone: f([0.7, 0.8, 0.6]), share: 0.55 }),
  weeds: f({ meters: 0.34, from: 0.6, to: 0.78, tone: f([0.62, 0.8, 0.5]), share: 0.5 }),
  leaves: f({ meters: 2.3, from: 0.3, to: 0.42, share: 0.7, tone: 0.55, zone: 7, spread: f([0.45, 0.8]) }),
  far: f({ range: f([12, 70]), tone: f([0.94, 0.97, 1.04]) }),
});
