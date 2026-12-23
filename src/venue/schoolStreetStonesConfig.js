const f = Object.freeze;

export const STONE_PATCH = f({
  x: f([-20.1, -9.7]),
  z: f([-15.45, -9.3]),
  cell: 0.215,
  jitter: 0.85,
  joint: 0.014,
  lift: 0.1,
  view: 42,
  salt: 311,
  tones: f([0.72, 1.12]),
  colors: f(["stoneCream", "stoneCream", "stoneSand", "stoneGrey"]),
  palette: f({ stoneCream: 0xcbbda3, stoneSand: 0xbfa988, stoneGrey: 0xaeaaa0 }),
  skin: f({ texture: "white_stucco_02", meters: 1.2, roughness: 0.9 }),
});
