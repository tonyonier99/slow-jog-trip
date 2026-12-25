const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);
const spec = (value) => Object.freeze(value);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const MOS_BED = spec({
  look: "mosWashed",
  back: spec({ x: pair(-13.5, -3.72), z: pair(4.4, 4.68), y: 1.6 }),
  fill: spec({ x: pair(-8.3, -3.72), z: pair(4.0, 4.42), y: 0.7 }),
  front: spec({ x: pair(-13.5, -7.15), z: pair(6.05, 6.3), y: 0.78 }),
  side: spec({ x: pair(-7.4, -7.15), z: pair(4.62, 6.05), h: pair(1.2, 0.78) }),
  far: spec({ x: pair(-13.5, -13.25), z: pair(4.62, 6.05), h: pair(1.2, 0.78) }),
  steps: list({ x: pair(-11.6, -10.2), z: pair(4.62, 5.35), y: 1.32 }),
  soil: spec({ x: pair(-13.3, -7.35), z: pair(4.6, 6.1), h: pair(1.36, 0.7) }),
  pad: spec({ x: pair(-7.15, -3.72), z: pair(4.62, 6.25), y: 0.2, look: "mosOldWall" }),
  coping: 0.03,
  hedges: list({ x: pair(-13.0, -7.3), z: 5.75, scale: 1.0, lift: 0.45 }, { x: pair(-12.6, -6.7), z: 4.95, scale: 0.8, lift: 1.1 }),
  hedgeTint: 0xc9d49a,
  solids: list({ x: pair(-13.5, -8.3), z: pair(4.4, 6.3) }, { x: pair(-8.3, -3.72), z: pair(4.05, 6.3) }),
  pole: spec({
    at: at(-4.85, 5.25), base: 0.2, radius: 0.13, height: 9.5, foot: spec({ size: 0.62, thick: 0.06, flare: 0.3, tall: 0.5 }),
    joint: 3.95, braces: list([-7.3, 1.62, 4.5], [-4.02, 0.2, 5.85]), brace: 0.045,
    wrap: spec({ from: 0.6, to: 1.9, stripes: 8, gap: 0.012 }),
    plate: spec({ size: pair(0.42, 0.62), y: 5.4 }),
    flag: spec({ look: "mosGreen", points: list([-0.12, 5.55], [-1.3, 5.2], [-1.12, 4.15], [-0.12, 4.65]) }),
  }),
  sign: spec({ x: pair(-11.75, -10.6), y: pair(1.5, 3.4), z: pair(5.5, 5.62), blade: 1, legs: 0.9 }),
  lamp: spec({
    at: at(-7.0, 5.95), radius: 0.085, height: 7.4, foot: spec({ size: 0.42, tall: 0.34 }), look: "mosGalv",
    board: spec({ size: pair(1.15, 0.62), y: 5.0, out: 0.16, look: "mosCream", rails: pair(0.12, 0.44) }),
    arm: spec({ y: 4.1, to: [-5.75, 3.72, 5.8], radius: 0.035 }),
    lantern: spec({ low: 0.1, high: 0.17, tall: 0.36, cap: 0.23 }),
  }),
});
