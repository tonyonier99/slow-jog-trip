const list = (...items) => Object.freeze(items);
const held = (upper, fore, palm) => Object.freeze({ upper: list(...upper), fore: list(...fore), palm: Object.freeze({ y: list(...palm.y), z: list(...palm.z) }) });

const PHONE_ARM = held([-0.12, -0.93, 0.3], [0.42, 0.5, 0.76], { y: [0.5, 0.62, 0.6], z: [-0.1, 0.72, -0.68] });
const POCKET = (side) => held([side * 0.24, -0.95, -0.2], [side * -0.04, -0.87, 0.48], { y: [side * -0.3, -0.84, 0.44], z: [side * 0.2, 0.4, 0.9] });
const BEHIND = (side) => held([side * 0.2, -0.92, -0.36], [side * -0.62, -0.62, -0.42], { y: [side * -0.86, -0.42, -0.1], z: [0, 0.1, -1] });

const CUP_ARM = held([-0.1, -0.97, 0.12], [0.18, 0.12, 0.97], { y: [0.28, 0.1, 0.95], z: [0.95, 0, -0.28] });
const PARASOL_ARM = held([-0.12, -0.95, 0.28], [0.12, 0.55, 0.82], { y: [0.2, 0.12, 0.97], z: [0.97, 0, -0.2] });
const TOTE_ARM = held([-0.42, -0.9, -0.12], [0.3, 0.62, 0.72], { y: [0.5, 0.75, 0.42], z: [0.2, -0.35, -0.9] });

export const MANNERS = Object.freeze({
  plain: Object.freeze({ share: 6, pace: list(1.1, 1.4), swing: 1, lean: 2, nod: 0 }),
  brisk: Object.freeze({ share: 2, pace: list(1.45, 1.7), swing: 1.25, lean: 5, nod: 0 }),
  stroll: Object.freeze({ share: 3, pace: list(0.8, 1.05), swing: 0.65, lean: 0, nod: 0 }),
  phone: Object.freeze({ share: 3, pace: list(0.75, 1), swing: 0.7, lean: 3, nod: 26, arms: Object.freeze({ right: PHONE_ARM }), curl: 0.55, prop: "phone" }),
  pocket: Object.freeze({ share: 2, pace: list(0.9, 1.2), swing: 1, lean: 3, nod: 6, arms: Object.freeze({ left: POCKET(1), right: POCKET(-1) }), curl: 0.4 }),
  behind: Object.freeze({ share: 0, pace: list(0.7, 0.9), swing: 1, lean: 4, nod: 3, arms: Object.freeze({ left: BEHIND(1), right: BEHIND(-1) }), curl: 0.35 }),
  cup: Object.freeze({ share: 0, pace: list(0.95, 1.2), swing: 0.8, lean: 1, nod: 3, arms: Object.freeze({ right: CUP_ARM }), curl: 0.5 }),
  parasol: Object.freeze({ share: 0, pace: list(0.9, 1.15), swing: 0.75, lean: 1, nod: 0, arms: Object.freeze({ right: PARASOL_ARM }), curl: 0.85 }),
  tote: Object.freeze({ share: 0, pace: list(1, 1.25), swing: 0.8, lean: 1, nod: 0, arms: Object.freeze({ right: TOTE_ARM }), curl: 0.7 }),
});

export const MANNER_BY_AGE = Object.freeze({
  child: Object.freeze({ plain: 3, brisk: 1 }),
  senior: Object.freeze({ stroll: 3, behind: 3, plain: 1 }),
});

export const STRIDE = Object.freeze({ steps: list(list(0.7, 88), list(1.2, 110), list(1.7, 130)), hip: 0.95 });

export const POSTURE = Object.freeze({
  loosen: 0.6,
  lean: list("DEF-spine.001", "DEF-spine.002", "DEF-spine.003"),
  nod: list("DEF-neck", "DEF-head"),
  swing: list("DEF-shoulder", "DEF-upper_arm", "DEF-forearm"),
});

export const STANCE = Object.freeze({ keep: 0.3, tuck: 9, legs: list("DEF-thigh", "DEF-shin", "DEF-foot", "DEF-toe"), sole: "DEF-toe", spine: "DEF-spine.001", up: 1 });

export const PHONE = Object.freeze({ size: list(0.072, 0.15, 0.009), at: list(0, 0.085, 0.035), tilt: 0, color: 0x15171a, roughness: 0.25, within: 22 });
