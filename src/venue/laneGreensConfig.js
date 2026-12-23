import { QUALITY } from "../quality.js";

const f = (spec) => Object.freeze(spec);
const pair = (a, b) => Object.freeze([a, b]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const LITE = QUALITY.id === "low";

export const DRAPE_SHEET = f({
  tile: 4, tall: 2.8, pixels: LITE ? pair(1024, 717) : pair(2048, 1434), solid: 0.95, ground: "#161d0b", salt: 311,
  layers: list(
    { count: 400, from: 0.82, size: pair(0.4, 0.62), wash: "#5c6644", strands: true },
    { count: 330, from: 0.84, size: pair(0.32, 0.55), wash: "#a5b186", strands: true },
    { count: 210, from: 0.88, size: pair(0.28, 0.48), wash: "#f2f6d4", strands: false },
    { count: 22, from: 0.95, size: pair(0.2, 0.34), wash: "#b08a5c", strands: false },
  ),
  strands: f({ count: 30, from: 1.0, reach: pair(0.2, 0.96), every: 0.075, size: pair(0.15, 0.25) }),
});

export const DRAPE_STYLES = f({
  south: f({
    top: 2.92, tint: Object.freeze([1.12, 1.5, 0.78]), step: LITE ? 0.6 : 0.26, rows: LITE ? 5 : 9,
    front: list([0, 0.4], [0.3, 0.5], [0.62, 0.62], [0.88, 0.58], [1, 0.44]), rim: 0.2,
    crown: list([0.26, -0.05], [0.02, 0], [-0.22, -0.06], [-0.4, -0.3], [-0.42, -0.85]),
    lump: f({ reach: 0.17, along: 0.85, up: 0.6 }), fine: f({ reach: 0.07, along: 0.32, up: 0.28 }), wave: f({ along: 1.7, reach: 0.2 }),
    hem: f({ along: 0.62, reach: 0.3 }), shades: pair(0.5, 1.3), taper: 1.1, salt: 401,
  }),
  xian: f({
    top: 2.42, tint: Object.freeze([1.35, 1.55, 0.85]), step: LITE ? 0.6 : 0.26, rows: LITE ? 5 : 8,
    front: list([0, 0.42], [0.3, 0.56], [0.62, 0.66], [0.88, 0.6], [1, 0.46]), rim: 0.2,
    crown: list([0.26, -0.05], [0.02, 0], [-0.22, -0.06], [-0.4, -0.3], [-0.42, -0.8]),
    lump: f({ reach: 0.18, along: 0.8, up: 0.55 }), fine: f({ reach: 0.07, along: 0.32, up: 0.28 }), wave: f({ along: 1.5, reach: 0.22 }),
    hem: f({ along: 0.7, reach: 0.35 }), shades: pair(0.62, 1.2), taper: 0.7, salt: 433,
  }),
});
export const DRAPE_LOOK = f({ sun: 0.42, shine: 0.1, roughness: 0.92, alphaTest: 0.42, anisotropy: 8 });

export const WEEDS = f({ on: !LITE, tints: list(0xdfe8a8, 0xf0dc9a, 0xc8dc90, 0xe8d08c), glow: 1.7, stretch: 1.6, salt: 521 });
