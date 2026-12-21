// 規則見 docs/技術規範.md 第 9 節第 175 條。
const at = (x, z) => Object.freeze([x, z]);
const ring = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

const ROUND_END = Object.freeze({ radius: 0.9, steps: 4 });

function roundedEast(x0, x1, z0, z1) {
  const [cz, r] = [(z0 + z1) / 2, (z1 - z0) / 2];
  const arc = Array.from({ length: ROUND_END.steps + 1 }, (_, index) => {
    const angle = -Math.PI / 2 + (Math.PI * index) / ROUND_END.steps;
    return [x1 - r + r * Math.cos(angle), cz + r * Math.sin(angle)];
  });
  return ring([x0, z0], ...arc, [x0, z1]);
}

const WEST_BED = Object.freeze({ x: Object.freeze([-84, -61.2]), z: Object.freeze([208.3, 210.1]) });
const LIB_BEDS = Object.freeze([Object.freeze([-46.0, -37.5]), Object.freeze([-14.5, -6.0])]);
const LIB_BED_Z = 209.25;
const midZ = ({ z }) => (z[0] + z[1]) / 2;
const HEDGE_TINT = 0x3f6126;

export const RENYAN_FRONT = Object.freeze({
  plaza: Object.freeze({
    view: 130,
    planters: list({ look: "redTile", capped: true, ring: roundedEast(WEST_BED.x[0], WEST_BED.x[1], WEST_BED.z[0], WEST_BED.z[1]) }),
    hedges: list(
      { line: ring([WEST_BED.x[0] + 0.3, midZ(WEST_BED)], [WEST_BED.x[1] - 0.9, midZ(WEST_BED)], [WEST_BED.x[1] - 0.2, midZ(WEST_BED)]), box: Object.freeze({ width: 1.95, height: 1.35 }), tint: HEDGE_TINT, scale: 1, lift: 0 },
      ...LIB_BEDS.map(([x0, x1]) => ({ line: ring([x0 + 0.3, LIB_BED_Z], [x1 - 0.3, LIB_BED_Z]), box: Object.freeze({ width: 1.0, height: 1.3 }), tint: HEDGE_TINT, scale: 1, lift: 0 })),
    ),
    solids: list(ring([WEST_BED.x[0], WEST_BED.z[0]], [WEST_BED.x[1], WEST_BED.z[0]], [WEST_BED.x[1], WEST_BED.z[1]], [WEST_BED.x[0], WEST_BED.z[1]])),
    studs: list(at(-48, 207.3), at(-44, 207.3), at(-40, 207.3)),
  }),
  north: Object.freeze({
    bay: 5.7,
    glass: 3.9,
    sill: 1.3,
    head: 6.75,
    proud: 0.32,
    glassBack: 0.14,
    mullion: 0.09,
    transoms: Object.freeze([0.36, 0.7]),
    granite: "renyanGranite",
    frame: "columnGrey",
    louver: Object.freeze({ slats: 5, depth: 0.32, thick: 0.05, rise: 0.11, reach: 1.05, material: "steel" }),
    grilles: Object.freeze({ perBay: 2, width: 1.25, height: 0.85, from: 0.18, bars: 5, bar: 0.04, recess: "archDark", material: "steel" }),
  }),
  northBed: Object.freeze({
    view: 110,
    planters: list({ look: "redTile", capped: true, ring: ring([-79.5, 116.1], [-25.5, 115.2], [-25.5, 116.4], [-79.5, 117.3]) }),
    hedges: list({ line: ring([-79.1, 116.7], [-25.9, 115.8]), box: Object.freeze({ width: 0.8, height: 0.5 }), tint: 0x4a6a2c, scale: 1, lift: 0 }),
    solids: list(ring([-79.5, 116.1], [-25.5, 115.2], [-25.5, 116.4], [-79.5, 117.3])),
  }),
});
