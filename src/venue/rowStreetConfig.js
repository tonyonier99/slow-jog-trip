import { QUALITY } from "../quality.js";

const at = (x, z) => Object.freeze([x, z]);
const span = (from, to) => Object.freeze([from, to]);
const spec = (value) => Object.freeze(value);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const patch = (look, ...points) => ({ look, ring: Object.freeze(points.map(([x, z]) => at(x, z))) });

export const ROW_ROAD = spec({
  lift: 0.052,
  patches: list(
    patch("rowAsphaltOld", [-291.9, -38.5], [-290.2, -38.7], [-290.5, -49.2], [-292.1, -49.0]),
    patch("rowAsphalt", [-289.9, -14], [-288.4, -14.1], [-288.7, -26.3], [-290.2, -26.2]),
    patch("rowAsphalt", [-293.7, -8], [-291.8, -8.2], [-292.1, -24], [-293.8, -23.8]),
    patch("rowAsphalt", [-292.7, -60.5], [-291.3, -60.4], [-292.4, -76], [-293.8, -75.8]),
    patch("rowAsphaltOld", [-290.0, -58.6], [-289.4, -58.6], [-291.3, -93], [-291.9, -93]),
  ),
  lids: list([-291.1, -36.2, 0.36], [-290.6, -52.8, 0.33], [-292.9, -31.6, 0.33], [-289.6, -13.5, 0.36], [-292.6, -66, 0.33], [-289.6, -40.9, 0.24]),
  grates: list([-287.6, -31.6], [-287.5, -25.2], [-287.4, -19.8], [-287.3, -5], [-288.7, -62.5], [-289.4, -76], [-290, -88]), grate: spec({ size: at(0.42, 0.75), bars: 7 }),
});

const FERN = spec({ blades: 7, reach: 0.6, high: 0.5 });
const GRASS = spec({ blades: 6, reach: 0.42, high: 0.55 });
export const ROW_WILD = list(
  { from: at(-289.9, -96.8), to: at(-287.7, -53), lift: 0.5, every: 1.0, spread: 0.28, size: FERN },
  { from: at(-286.4, -51.7), to: at(-286.2, -46.1), lift: 0.92, every: 0.34, spread: 0.3, size: FERN },
  { from: at(-285.4, -51.4), to: at(-285.2, -45.8), lift: 1.35, every: 0.5, spread: 0.25, size: GRASS },
  { from: at(-285.5, -22), to: at(-284.3, 11.6), lift: 0.34, every: 0.85, spread: 0.35, size: GRASS },
);

const bush = (x, z, long, scale) => spec({ line: list(at(x, z), at(x + long * 0.051, z + long)), scale, lift: scale * 0.5, tint: 0xb9c68c });
const BUSHES = list(
  bush(-289.6, -94.5, 1.6, 0.95), bush(-289.1, -85.4, 1.1, 1.2), bush(-288.6, -75.6, 1.3, 1.15), bush(-288.0, -64.6, 1.8, 0.95), bush(-287.55, -54.9, 1.0, 1.0),
  bush(-286.25, -51.2, 1.3, 1.5), bush(-286.15, -47.8, 1.0, 1.75), bush(-284.85, -11.8, 1.0, 1.0), bush(-284.4, 6.4, 1.1, 1.05),
);
export const ROW_BUSHES = QUALITY.id === "low" ? list() : BUSHES;

export const CAMPUS_CORNER = spec({
  seams: spec({ x: -277.3, z: span(-102.5, -97.4), top: 17.4, every: 1.7, levels: list(4.2, 8.1, 12.0, 15.6), look: "rowSand" }),
  streaks: list([-101.9, 13.2, 17.4, 0.16], [-100.6, 14.6, 17.4, 0.1], [-99.2, 11.8, 17.4, 0.2], [-98.0, 15.1, 17.4, 0.12]),
  glass: spec({ x: -276.2, z: span(-105.1, -103.0), y: span(0.4, 17.2), columns: 3, rows: 9, look: "rowMint", bar: "cornerAlu" }),
  stairs: spec({ x: span(-279.6, -277.4), z: -97.72, floors: list(4.1, 8.0, 11.9), high: 3.1, look: "cornerNight", flight: "cornerGrey" }),
  tiles: spec({ x: span(-287, -273.6), z: span(-109.2, -98), size: 0.3, share: 0.25, looks: list("rowTileDark", "rowTilePale"), lift: 0.012 }),
  pots: list([-282.4, -106.6, 1], [-282.1, -105.5, 0.85], [-281.9, -104.3, 1.1], [-281.7, -103.2, 0.9], [-281.5, -102.0, 1.15], [-281.4, -100.8, 0.95], [-279.9, -98.7, 1], [-276.4, -98.7, 0.9]),
  pot: spec({ radius: 0.27, high: 0.4, look: "cornerGrey", size: spec({ blades: 12, reach: 0.42, high: 0.5 }) }),
});
