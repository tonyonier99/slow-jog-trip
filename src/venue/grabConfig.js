const kind = (radius, bounce, roll, kick) => Object.freeze({ radius, bounce, roll, kick });
const shelf = (at, faceDeg, items) => Object.freeze({ at: Object.freeze(at), faceDeg, items: Object.freeze(items) });
const loose = (item, at) => Object.freeze({ kind: item, at: Object.freeze(at) });

const HOME_KERB = -36.5;

export const GRAB = Object.freeze({
  gravity: 9.8,
  airDrag: 0.05,
  restSpeed: 0.08,
  settleSpeed: 0.6,
  bumpSpeed: 1.2,
  reach: 0.3,
  calmSpeed: 2.2,
  holdSeconds: 0.3,
  throwSpeed: 3,
  throwGain: 1.25,
  dropAfterSeconds: 1,
  regrabSeconds: 0.7,
  trust: 0.5,
  footReach: 0.4,
  kickFromSpeed: 0.4,
  kickGain: 1.7,
  kickLeast: 2.5,
  kickLift: 0.22,
  kickBelow: 0.25,
  respawnSeconds: 25,
  respawnAway: 12,
  leashMeters: 140,
  reboundShare: 0.35,
});

export const GRAB_KINDS = Object.freeze({
  football: kind(0.11, 0.62, 0.55, true),
  basketball: kind(0.12, 0.74, 0.5, true),
  baton: kind(0.03, 0.3, 2.2, false),
  bottle: kind(0.045, 0.25, 2.5, false),
});

const QUARTER = Math.PI / 2;

export const GRAB_LOOKS = Object.freeze({
  football: Object.freeze({ shape: "ball", color: 0xf2f2ee, roughness: 0.55, seamColor: 0x2b2b2b, seamShare: 0.03, seams: Object.freeze([Object.freeze([0, 0]), Object.freeze([QUARTER, 0]), Object.freeze([0, QUARTER])]) }),
  basketball: Object.freeze({ shape: "ball", color: 0xc8622a, roughness: 0.8, seamColor: 0x1c1c1c, seamShare: 0.02, seams: Object.freeze([Object.freeze([0, 0]), Object.freeze([QUARTER, 0]), Object.freeze([0, QUARTER])]) }),
  baton: Object.freeze({ shape: "stick", length: 0.3, colors: Object.freeze([0xd23b30, 0xe6c23a, 0x2f62b0]), roughness: 0.45 }),
  bottle: Object.freeze({ shape: "bottle", height: 0.2, color: 0x9fc4e8, capColor: 0x2f62b0, capShare: 0.14, roughness: 0.3 }),
});

export const GRAB_DRAW = Object.freeze({ ballSides: 20, ballRings: 14, seamSides: 28, tubeSides: 12, showWithin: 40 });

export const SHELF = Object.freeze({ width: 2.6, depth: 0.5, height: 1.1, board: 0.04, leg: 0.05, lowBoard: 0.45, front: 0.12, footprint: 0.2, footprintStep: 0.65 });

export const GRAB_SETS = Object.freeze({
  fengchia: Object.freeze({
    shelves: Object.freeze([shelf([-30, HOME_KERB + 2.5], -90, ["basketball", "football", "baton", "baton", "bottle", "football"])]),
    loose: Object.freeze([loose("football", [-22, -12]), loose("football", [6, 10]), loose("basketball", [28, -14])]),
  }),
  meilun: Object.freeze({
    shelves: Object.freeze([shelf([-28, HOME_KERB + 2.5], -90, ["football", "basketball", "baton", "baton", "bottle", "football"])]),
    loose: Object.freeze([loose("football", [-18, -8]), loose("football", [8, 14]), loose("football", [30, -10])]),
  }),
});
