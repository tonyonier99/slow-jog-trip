// 出處：docs/技術規範.md 第 9 節第 2a 條（逢甲地標照實景照片）。
export const CLIMB_TOWER = Object.freeze({
  height: 15,
  deck: Object.freeze({ thick: 0.35, out: 0.7 }),
  rail: 1.0,
  posts: Object.freeze({ radius: 0.14, height: 2.5 }),
  roof: Object.freeze({ overhang: 1.5, eave: 0.28, rise: 2, tip: 0.25 }),
  finial: Object.freeze([0.1, 0.9]),
  plinth: Object.freeze({ height: 1.1, out: 0.5 }),
  sides: 8,
});

export const GYM_VAULT = Object.freeze({ rise: 5.5, eave: 1.6, segments: 28, skylight: Object.freeze({ width: 1.4, share: 0.85, lift: 0.08, every: 9 }), end: "skinCurtain", arch: Object.freeze({ tube: 0.35, sides: 6, material: "roofWhite" }) });

export const GYM_SKIN = Object.freeze({ upper: "skinCurtain", inset: 0.35, fins: Object.freeze({ every: 1.4, thick: 0.16, out: 0.75, from: 1.2 }) });

export const TOWER_CREAM = 0xddd0b0;

export const TOWER_SHAPE = Object.freeze({ floors: 14 });

export const TOWER_AIRCON = Object.freeze({ share: 0.28, size: Object.freeze([0.62, 0.42, 0.36]), drop: 0.15, salt: 41, color: 0xd6d7d2 });
