const pair = (low, high) => Object.freeze([low, high]);

export const LEAF_CARD_ATLAS = Object.freeze({ grid: Object.freeze([3, 3]),
  cells: Object.freeze([0, 1, 2, 3, 4, 5]), vineCells: Object.freeze([6, 7, 8]) });
export const HEDGE_WALL = Object.freeze({ folder: "assets/trees/walls", color: "hedge_wall.webp", normal: "hedge_wall_nor.webp", meters: 0.8, mean: Object.freeze([0.08, 0.098, 0.024]), roughness: 0.9, sky: 1, anisotropy: 8 });

const style = (values) => Object.freeze({ ...values, face: Object.freeze(values.face), top: Object.freeze(values.top), hang: Object.freeze(values.hang), patch: Object.freeze(values.patch) });

const VINE_FACE = { step: 0.21, row: 0.2, size: pair(0.24, 0.4), out: pair(0.0, 0.14), tilt: pair(-0.2, 0.4), turn: 0.55, bare: pair(0.0, 0.42) };
const VINE_TOP = { step: 0.13, across: 1, size: pair(0.24, 0.42), rise: pair(-0.12, 0.2), turn: 0.8 };

const YARD_LEAF = {
  core: 0.7,
  face: { step: 0.24, row: 0.22, size: pair(0.24, 0.4), out: pair(0.0, 0.16), tilt: pair(-0.25, 0.35), turn: 0.45 },
  top: { step: 0.24, across: 5, size: pair(0.32, 0.5), rise: pair(-0.14, 0.12), turn: 0.7 },
  hang: { share: 0, edge: "top", size: pair(0.2, 0.34), stretch: 1, out: pair(0.1, 0.2), drop: pair(0.7, 1.3) },
  patch: { along: 0.9, up: 0.45, shades: pair(0.7, 1.05), jitter: 0.2 },
  normalLift: 1.6,
  salt: 43,
};

const EAST_EVEN = { patch: { along: 1.1, up: 0.5, shades: pair(0.78, 1.1), jitter: 0.12 } };

const DRAPE_LEAF = {
  core: 0,
  cells: LEAF_CARD_ATLAS.vineCells,
  face: { step: 0.34, row: 0.32, size: pair(0.26, 0.46), out: pair(-0.06, 0.1), tilt: pair(0.0, 0.6), turn: 0.6, bare: pair(0.3, 0.6) },
  top: { step: 0.16, across: 2, size: pair(0.26, 0.46), rise: pair(-0.14, 0.12), turn: 1.2, tilt: pair(-0.2, 0.9) },
  hang: { share: 0.55, edge: "bottom", size: pair(0.16, 0.26), stretch: 2.6, out: pair(-0.16, 0.02), drop: pair(-0.1, 0.5) },
  patch: { along: 0.9, up: 0.45, shades: pair(0.55, 1.2), jitter: 0.25 },
  normalLift: 0.8,
};

const WOODS_LEAF = {
  core: 0,
  top: { step: 0.5, across: 3, size: pair(1.0, 1.7), rise: pair(-0.5, 0.5), turn: 0.8 },
  hang: { share: 0.6, edge: "top", size: pair(0.5, 0.9), stretch: 2.6, out: pair(0.1, 0.4), drop: pair(1.2, 2.6) },
  patch: { along: 2.6, up: 1.6, shades: pair(0.45, 1.25), jitter: 0.35 },
  normalLift: 0.9,
};

export const LITE_HEDGE = Object.freeze({ width: 0.62, height: 0.78 });

export const TRIM_STYLE = "trimmed";

export const LEAF_CARD_STYLES = Object.freeze({
  [TRIM_STYLE]: style({
    ownTint: true,
    face: { step: 0.19, row: 0.2, size: pair(0.3, 0.42), out: pair(0.0, 0.07), tilt: pair(-0.2, 0.3), turn: 0.3 },
    top: { step: 0.2, across: 4, size: pair(0.3, 0.42), rise: pair(-0.12, 0.03), turn: 1.2 },
    hang: { share: 0, edge: "top", size: pair(0.2, 0.3), stretch: 1, out: pair(0, 0.05), drop: pair(0, 0.2) },
    patch: { along: 0.7, up: 0.35, shades: pair(0.55, 0.95), jitter: 0.22 },
    normalLift: 0.8,
    salt: 83,
  }),
  woodsEdge: style({ ...WOODS_LEAF, tint: 0x68844a, face: { step: 0.55, row: 0.5, size: pair(0.8, 1.4), out: pair(-0.3, 0.5), tilt: pair(-0.3, 0.4), turn: 0.7 }, salt: 61 }),
  woodsDeep: style({ ...WOODS_LEAF, tint: 0x48602f, face: { step: 0.95, row: 0.85, size: pair(1.5, 2.4), out: pair(-0.4, 0.6), tilt: pair(-0.3, 0.4), turn: 0.6 }, salt: 67 }),
  coastWoods: style({ ...WOODS_LEAF, tint: 0x3c5228, face: { step: 0.95, row: 0.85, size: pair(1.5, 2.4), out: pair(-0.4, 0.8), tilt: pair(-0.3, 0.4), turn: 0.6 }, top: { step: 0.7, across: 3, size: pair(1.2, 2.2), rise: pair(-0.7, 0.7), turn: 0.8 }, patch: { along: 3.2, up: 1.8, shades: pair(0.35, 1.3), jitter: 0.35 }, salt: 71 }),
  riverEdge: style({ ...WOODS_LEAF, tint: 0x73845a, face: { step: 0.5, row: 0.46, size: pair(0.6, 1.2), out: pair(-0.35, 0.65), tilt: pair(-0.3, 0.5), turn: 0.8 }, patch: { along: 1.6, up: 1.1, shades: pair(0.45, 1.2), jitter: 0.35 }, normalLift: 1.8, salt: 73 }),
  riverDeep: style({ ...WOODS_LEAF, tint: 0x5c6f42, face: { step: 0.95, row: 0.85, size: pair(1.5, 2.4), out: pair(-0.4, 0.8), tilt: pair(-0.3, 0.4), turn: 0.6 }, salt: 79 }),
  laneHedge: style({ ...YARD_LEAF, tint: 0x587234, face: { ...YARD_LEAF.face, step: 0.17, row: 0.17, size: pair(0.32, 0.55) }, top: { ...YARD_LEAF.top, step: 0.17, across: 4, size: pair(0.36, 0.6), tint: 0x7f7f3c }, salt: 71 }),
  bankHedge: style({ ...YARD_LEAF, tint: 0x7c9450, face: { ...YARD_LEAF.face, step: 0.17, row: 0.17, size: pair(0.32, 0.55) }, top: { ...YARD_LEAF.top, step: 0.17, across: 4, size: pair(0.36, 0.6), tint: 0x93a058 }, normalLift: 2.4, salt: 71 }),
  laneIxora: style({ ...YARD_LEAF, tint: 0x7f9a44, face: { ...YARD_LEAF.face, step: 0.17, row: 0.17, size: pair(0.32, 0.55) }, top: { ...YARD_LEAF.top, step: 0.17, across: 4, size: pair(0.36, 0.6), tint: 0x8c8038 }, salt: 97 }),
  lotHedge: style({ ...YARD_LEAF, tint: 0x8a8f33, face: { ...YARD_LEAF.face, step: 0.17, row: 0.17, size: pair(0.32, 0.55) }, top: { ...YARD_LEAF.top, step: 0.17, across: 4, size: pair(0.36, 0.6), tint: 0xc3bd42 }, salt: 89 }),
  vineMound: style({ ...WOODS_LEAF, tint: 0x84966a, face: { step: 0.36, row: 0.34, size: pair(0.45, 0.95), out: pair(-0.3, 0.55), tilt: pair(-0.3, 0.5), turn: 0.8 }, patch: { along: 1.3, up: 0.9, shades: pair(0.5, 1.25), jitter: 0.35 }, normalLift: 2.4, salt: 97 }),
  vineThatch: style({ ...WOODS_LEAF, tint: 0xdcb887, face: { step: 0.26, row: 0.4, size: pair(0.3, 0.6), out: pair(-0.2, 0.5), tilt: pair(-0.2, 0.3), turn: 0.4 }, hang: { share: 0.95, edge: "bottom", size: pair(0.3, 0.5), stretch: 3.4, out: pair(0, 0.4), drop: pair(0.1, 1.1) }, patch: { along: 0.8, up: 1.2, shades: pair(0.6, 1.2), jitter: 0.25 }, normalLift: 2.4, salt: 101 }),
  westVineCap: style({
    core: 0,
    cells: LEAF_CARD_ATLAS.vineCells,
    tint: 0x66733a,
    face: { step: 0.17, row: 0.3, size: pair(0.12, 0.22), out: pair(-0.05, 0.1), tilt: pair(-0.2, 0.4), turn: 0.6 },
    top: { step: 0.15, across: 5, size: pair(0.13, 0.24), rise: pair(-0.05, 0.08), turn: 0.9, tint: 0x7d8844 },
    hang: { share: 0, edge: "top", size: pair(0.1, 0.18), stretch: 2.2, out: pair(0.06, 0.12), drop: pair(0.35, 0.75) },
    patch: { along: 1.6, up: 0.5, shades: pair(0.6, 1.2), jitter: 0.3 },
    normalLift: 1.2,
    salt: 83,
  }),
  westVineFace: style({
    core: 0,
    cells: LEAF_CARD_ATLAS.vineCells,
    tint: 0x64704a,
    face: { step: 0.2, row: 0.19, size: pair(0.2, 0.34), out: pair(0.05, 0.14), tilt: pair(-0.1, 0.45), turn: 0.6 },
    top: { step: 10, across: 1, size: pair(0.1, 0.12), rise: pair(-0.1, 0), turn: 0.5 },
    hang: { share: 0, edge: "top", size: pair(0.1, 0.18), stretch: 2.2, out: pair(0.06, 0.12), drop: pair(0.35, 0.75) },
    patch: { along: 1.3, up: 0.5, shades: pair(0.55, 1.15), jitter: 0.32 },
    normalLift: 1.4,
    salt: 103,
  }),
  westShrub: style({ ...YARD_LEAF, tint: 0x5d7034, patch: { along: 0.7, up: 0.4, shades: pair(0.55, 1.15), jitter: 0.25 }, salt: 89 }),
  westCroton: style({ ...YARD_LEAF, core: 0, tint: [2.4, 0.32, 0.4], top: { ...YARD_LEAF.top, tint: [3.4, 0.55, 0.5] }, patch: { along: 0.5, up: 0.4, shades: pair(0.45, 1.25), jitter: 0.4 }, salt: 97 }),
  westBloom: style({ ...YARD_LEAF, core: 0, tint: [1.6, 0.35, 3.6], top: { ...YARD_LEAF.top, tint: [2.4, 0.45, 5.2] }, patch: { along: 0.5, up: 0.4, shades: pair(0.5, 1.25), jitter: 0.4 }, salt: 101 }),
  hedge: style({
    core: 0.3,
    tint: 0x748250,
    face: { step: 0.25, row: 0.23, size: pair(0.28, 0.48), out: pair(0.0, 0.16), tilt: pair(-0.25, 0.35), turn: 0.45 },
    top: { step: 0.2, across: 5, size: pair(0.28, 0.46), rise: pair(-0.14, 0.1), turn: 0.7 },
    hang: { share: 0.4, edge: "top", size: pair(0.2, 0.34), stretch: 3, out: pair(0.12, 0.22), drop: pair(0.7, 1.3) },
    patch: { along: 0.9, up: 0.4, shades: pair(0.4, 1.25), jitter: 0.32 },
    normalLift: 1.6,
    salt: 41,
  }),
  yard: style({ ...YARD_LEAF, tint: 0x66753a, top: { ...YARD_LEAF.top, tint: 0x9aa84a } }),
  eastBush: style({ ...YARD_LEAF, ...EAST_EVEN, core: 0.3, sink: 0.14, tint: [0.28, 0.29, 0.26], face: { ...YARD_LEAF.face, step: 0.13, row: 0.13, size: pair(0.24, 0.4) }, top: { ...YARD_LEAF.top, step: 0.12, across: 15, size: pair(0.24, 0.4), rise: pair(-0.08, 0.1), tilt: pair(0.1, 0.95), turn: 3.1, tint: [0.42, 0.44, 0.4], mound: Object.freeze({ along: 0.8, up: 0.6, amount: 0.24 }) }, salt: 73 }),
  eastSlope: style({ ...YARD_LEAF, core: 0.3, sink: 0.12, tint: [0.13, 0.14, 0.2], top: { ...YARD_LEAF.top, step: 0.11, across: 15, size: pair(0.2, 0.36), rise: pair(-0.1, 0.1), tilt: pair(0, 0.8), turn: 3.1, tint: [0.2, 0.21, 0.28], mound: Object.freeze({ along: 0.8, up: 0.6, amount: 0.3 }) }, patch: { along: 0.8, up: 0.5, shades: pair(0.5, 1.1), jitter: 0.3 }, salt: 97 }),
  eastWalk: style({ ...YARD_LEAF, ...EAST_EVEN, core: 0.45, tint: 0x808d48, face: { ...YARD_LEAF.face, step: 0.19, row: 0.19, size: pair(0.3, 0.46) }, top: { ...YARD_LEAF.top, step: 0.15, across: 5, size: pair(0.32, 0.48), rise: pair(-0.08, 0.14), tilt: pair(0.2, 1.2), tint: 0xa2ac58 }, salt: 73 }),
  eastRust: style({ ...YARD_LEAF, ...EAST_EVEN, core: 0.35, tint: [0.18, 0.13, 0.17], face: { ...YARD_LEAF.face, step: 0.11, row: 0.11, size: pair(0.13, 0.22), out: pair(0.0, 0.05) }, top: { ...YARD_LEAF.top, step: 0.075, across: 10, size: pair(0.13, 0.22), rise: pair(-0.05, 0.04), tilt: pair(0.2, 1.2), tint: [0.29, 0.1, 0.13] }, salt: 79 }),
  eastShade: style({ ...YARD_LEAF, core: 0.75, sink: 0.06, tint: [0.1, 0.125, 0.12], top: { ...YARD_LEAF.top, step: 0.075, across: 22, size: pair(0.09, 0.18), rise: pair(-0.08, 0.1), tilt: pair(0.2, 1.1), turn: 3.1, tint: [0.13, 0.17, 0.14], mound: Object.freeze({ along: 0.7, up: 0.6, amount: 0.3 }) }, patch: { along: 0.8, up: 0.5, shades: pair(0.5, 1.05), jitter: 0.3 }, salt: 89 }),
  eastBloom: style({ ...YARD_LEAF, tint: 0x55702f, top: { ...YARD_LEAF.top, step: 0.2, across: 4, size: pair(0.16, 0.32), rise: pair(-0.02, 0.26), tint: [1.8, 0.07, 0.9] }, patch: { along: 0.35, up: 0.4, shades: pair(0.55, 1.2), jitter: 0.35 }, salt: 83 }),
  westGold: style({ ...YARD_LEAF, core: 0, face: { ...YARD_LEAF.face, size: pair(0.12, 0.2), step: 0.12, row: 0.12, out: pair(0, 0.06) }, tint: [1.15, 0.62, 0.07], top: { ...YARD_LEAF.top, size: pair(0.14, 0.22), tint: [1.3, 0.72, 0.08] }, patch: { along: 0.3, up: 0.2, shades: pair(0.35, 1.2), jitter: 0.4 }, salt: 103 }),
  yardGold: style({ ...YARD_LEAF, tint: 0x66753a, top: { ...YARD_LEAF.top, size: pair(0.24, 0.42), tint: [3.4, 1.55, 0.25] } }),
  vine: style({
    core: 0,
    cells: LEAF_CARD_ATLAS.vineCells,
    tint: 0x64803a,
    face: VINE_FACE,
    top: VINE_TOP,
    hang: { share: 0.5, edge: "bottom", size: pair(0.16, 0.3), stretch: 3, out: pair(0.06, 0.16), drop: pair(-0.1, 0.55) },
    patch: { along: 0.8, up: 0.45, shades: pair(0.35, 1.25), jitter: 0.35 },
    normalLift: 0.35,
    salt: 47,
  }),
  deckVine: style({
    core: 0,
    cells: LEAF_CARD_ATLAS.vineCells,
    tint: 0x688539,
    face: { step: 0.27, row: 0.26, size: pair(0.36, 0.66), out: pair(-0.12, 0.28), tilt: pair(-0.3, 0.3), turn: 0.7 },
    top: { step: 0.26, across: 2, size: pair(0.4, 0.75), rise: pair(-0.2, 0.2), turn: 1.4 },
    hang: { share: 0.8, edge: "bottom", size: pair(0.2, 0.42), stretch: 3.6, out: pair(-0.1, 0.24), drop: pair(-0.1, 1.5) },
    patch: { along: 1.6, up: 0.6, shades: pair(0.6, 1.25), jitter: 0.35 },
    normalLift: 0.9,
    salt: 61,
  }),
  vineFine: style({ ...DRAPE_LEAF, tint: [0.17, 0.24, 0.075], salt: 57 }),
  southVine: style({ ...DRAPE_LEAF, tint: [0.13, 0.185, 0.058], salt: 79 }),
  hallVine: style({
    core: 0,
    cells: LEAF_CARD_ATLAS.vineCells,
    tint: [0.13, 0.2, 0.06],
    face: { step: 0.17, row: 0.17, size: pair(0.2, 0.38), out: pair(0.0, 0.22), tilt: pair(-0.2, 0.45), turn: 0.7, bare: pair(0.42, 0.05) },
    top: { step: 0.3, across: 1, size: pair(0.16, 0.3), rise: pair(-0.5, 0.1), turn: 0.9 },
    hang: { share: 0.4, edge: "bottom", size: pair(0.14, 0.26), stretch: 2.4, out: pair(0.06, 0.24), drop: pair(-0.3, 0.3) },
    patch: { along: 0.6, up: 1.1, shades: pair(0.45, 1.25), jitter: 0.35 },
    normalLift: 0.4,
    salt: 107,
  }),
  coastWeed: style({ ...YARD_LEAF, core: 0, tint: [0.3, 0.42, 0.1], face: { ...YARD_LEAF.face, step: 0.145, row: 0.13, size: pair(0.1, 0.22) }, top: { ...YARD_LEAF.top, step: 0.135, across: 4, size: pair(0.12, 0.27), rise: pair(-0.1, 0.32) }, patch: { along: 0.7, up: 0.4, shades: pair(0.5, 1.3), jitter: 0.35 }, salt: 113 }),
  coastBush: style({ ...YARD_LEAF, core: 0, tint: [0.26, 0.38, 0.09], face: { ...YARD_LEAF.face, step: 0.16, row: 0.16, size: pair(0.24, 0.42) }, top: { ...YARD_LEAF.top, step: 0.16, across: 4, size: pair(0.26, 0.44) }, salt: 89 }),
  bamboo: style({ ...YARD_LEAF, core: 0, tint: [0.8, 0.78, 0.2], face: { ...YARD_LEAF.face, step: 0.19, row: 0.2, size: pair(0.14, 0.32), tilt: pair(-0.6, 0.7), bare: pair(0.26, 0.1) }, top: { ...YARD_LEAF.top, step: 0.15, across: 3, size: pair(0.22, 0.5), rise: pair(-0.3, 0.7) }, patch: { along: 0.35, up: 0.9, shades: pair(0.5, 1.25), jitter: 0.35 }, salt: 127 }),
  wallVine: style({ core: 0, cells: LEAF_CARD_ATLAS.vineCells, tint: [0.16, 0.25, 0.07], face: { step: 0.15, row: 0.15, size: pair(0.2, 0.38), out: pair(0, 0.18), tilt: pair(-0.2, 0.45), turn: 0.7, bare: pair(0.14, 0.05) }, top: { step: 0.16, across: 2, size: pair(0.2, 0.36), rise: pair(-0.1, 0.25), turn: 0.9 }, hang: { share: 0.4, edge: "bottom", size: pair(0.14, 0.26), stretch: 2.4, out: pair(0.06, 0.24), drop: pair(-0.3, 0.3) }, patch: { along: 0.7, up: 0.8, shades: pair(0.5, 1.3), jitter: 0.35 }, normalLift: 0.4, salt: 131 }),
  coastShrub: style({ ...YARD_LEAF, core: 0, tint: [0.11, 0.17, 0.05], face: { ...YARD_LEAF.face, step: 0.16, row: 0.16, size: pair(0.24, 0.42) }, top: { ...YARD_LEAF.top, step: 0.16, across: 4, size: pair(0.26, 0.44) }, salt: 89 }),
  dryWeed: style({ ...YARD_LEAF, core: 0, tint: [0.62, 0.47, 0.19], face: { ...YARD_LEAF.face, step: 0.145, row: 0.13, size: pair(0.1, 0.22) }, top: { ...YARD_LEAF.top, step: 0.135, across: 4, size: pair(0.12, 0.27), rise: pair(-0.1, 0.32) }, patch: { along: 0.7, up: 0.4, shades: pair(0.5, 1.3), jitter: 0.35 }, salt: 113 }),
  bambooScreen: style({ ...YARD_LEAF, core: 0, tint: [0.5, 0.45, 0.14], face: { ...YARD_LEAF.face, step: 0.16, row: 0.16, size: pair(0.24, 0.42) }, top: { ...YARD_LEAF.top, step: 0.16, across: 4, size: pair(0.26, 0.44) }, salt: 89 }),
  laneBack: style({ ...YARD_LEAF, core: 0.5, sink: 0.12, tint: [0.05, 0.075, 0.025], face: { ...YARD_LEAF.face, step: 0.6, row: 0.5, size: pair(0.8, 1.2) }, top: { ...YARD_LEAF.top, step: 0.5, across: 1, size: pair(0.8, 1.2) }, salt: 113 }),
  laneShrub: style({ ...YARD_LEAF, core: 0.4, sink: 0.1, tint: [0.085, 0.118, 0.04], face: { ...YARD_LEAF.face, step: 0.24, row: 0.22, size: pair(0.42, 0.66) }, top: { ...YARD_LEAF.top, step: 0.2, across: 4, size: pair(0.42, 0.66) }, salt: 89 }),
});
