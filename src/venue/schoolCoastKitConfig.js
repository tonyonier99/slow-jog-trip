const span = (from, to) => Object.freeze([from, to]);
const list = (...items) => Object.freeze(items);
const f = Object.freeze;

export const COAST_KIT_COLORS = f({
  kitGreen: 0x869a91,
  kitGreenDark: 0x4d5a55,
  kitGreenLid: 0xa9b1ac,
  kitLilac: 0x8b8894,
  kitLilacLid: 0xa3a1aa,
  kitWhite: 0xc9cdcb,
  kitInk: 0x23262a,
  kitRust: 0x7d5236,
  kitYellow: 0xd8a818,
  kitBase: 0x8f8d86,
  kitMat: 0x66493c,
  kitMirror: 0x8d9499,
  kitIron: 0x5a5048,
  kitIronPale: 0x9a8f83,
  lampWhite: 0xe3e6e6,
  lampSleeve: 0xe9c91c,
  lampBow: 0xcabb4a,
});

export const COAST_KIT = f({
  yaw: 0.824,
  view: 62,
  lamp: f({ height: 8.4, pole: span(0.115, 0.07), sleeve: f({ height: 2.6, radius: 0.165, collar: 0.2, thick: 0.07, band: f({ from: 2.62, to: 3.25, material: "signBlue" }) }), arm: f({ reach: 2.3, rise: 1.0, thick: 0.075 }), bow: f({ from: 6.7, to: 8.5, out: -0.75, width: 0.2, steps: 8 }), sides: 10 }),
  tower: f({
    at: span(2.74, -5.35),
    size: list(0.88, 2.2, 0.6),
    lid: f({ out: 0.11, thick: 0.09, rise: 0.05 }),
    seams: list(0.25, 0.52, 0.73),
    seam: 0.012,
    vents: f({ y: 1.55, xs: list(-0.2, 0.05), radius: 0.055 }),
    locks: f({ ys: list(0.28, 0.82, 1.42, 1.98), x: -0.36, radius: 0.035 }),
    louvers: f({ x: span(-0.1, 0.3), y: span(0.8, 1.04), count: 6 }),
    plinth: 0.1,
    rust: list(list(-0.36, 0.1, 0.07, 0.16), list(0.28, 0.1, 0.2, 0.05), list(0.1, 0.66, 0.05, 0.1), list(0.4, 1.02, 0.04, 0.14)),
  }),
  side: f({ at: span(2.05, -5.4), size: list(0.4, 0.8, 0.4), out: 0.03 }),
  low: f({ at: span(4.21, -5.1), size: list(0.57, 1.03, 0.98), seams: list(0.3, 0.7), lid: 0.04, base: f({ height: 0.25, out: 0.12, stripe: 0.15 }) }),
  between: f({ at: span(3.62, -5.05), size: list(0.4, 1.12, 0.4) }),
  mirror: f({ at: span(8.15, -6.55), radius: 0.042, height: 1.76, bands: 9, disc: f({ radius: 0.22, y: 1.67, rim: 0.03, thick: 0.03 }), plate: f({ size: list(0.2, 0.75, 0.02), y: 0.55 }) }),
  mat: f({ s: span(8.5, 13.3), o: span(-6.5, -5.05), lift: 0.08 }),
  manhole: f({ spots: list(span(-74, 4.05), span(-22, -1.2)), radius: 0.36, ring: 0.045, lift: 0.062, bars: 7 }),
  stops: list(list(2.74, -5.35, 0.55), list(2.05, -5.4, 0.3), list(3.62, -5.05, 0.3), list(4.21, -5.3, 0.45), list(4.21, -4.9, 0.45), list(8.15, -6.55, 0.2)),
  yardRail: f({ line: list(span(-39.2, 11.4), span(-46.6, 11.4)), heights: list(0.45, 0.85), pipe: 0.055, postEvery: 1.85, material: "lampWhite" }),
});
