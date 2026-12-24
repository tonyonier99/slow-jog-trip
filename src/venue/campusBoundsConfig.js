const at = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const IRON_BARS = Object.freeze({ color: 0x1d1e20, pitch: 0.13, wire: 0.22, far: Object.freeze([0.25, 0.6]), opacity: 0.98, roughness: 0.5, metalness: 0.35, diagonal: false, bars: true });

export const BOUND_STYLES = Object.freeze({
  iron: Object.freeze({ wall: Object.freeze([0.32, 0.42]), wallLook: "concrete", post: Object.freeze({ size: 0.46, height: 2.35, every: 3.4, look: "concrete", cap: 0.06 }), bars: 2.1, rail: 0.06, railLook: "metal" }),
  stone: Object.freeze({ wall: Object.freeze([0.36, 0.62]), wallLook: "granite", post: Object.freeze({ size: 0.52, height: 1.95, every: 2.9, look: "granite", cap: 0.08 }), bars: 1.8, rail: 0.05, railLook: "metal" }),
  pier: Object.freeze({ wall: Object.freeze([0.42, 1.05]), wallLook: "concrete", post: Object.freeze({ size: 0.5, height: 1.45, every: 3.2, look: "concrete", cap: 0.06 }), bars: 2.0, rail: 0.05, railLook: "metal" }),
  low: Object.freeze({ wall: Object.freeze([0.3, 1.9]), wallLook: "concrete", post: Object.freeze({ size: 0.42, height: 2.0, every: 3.2, look: "concrete", cap: 0.05 }), bars: 0, rail: 0, railLook: "metal" }),
  hedge: Object.freeze({ wall: null, post: null, bars: 0, rail: 0, railLook: "metal", lowHedge: Object.freeze({ size: Object.freeze([0.8, 1.45]), look: "lotus" }) }),
});

export const BOUND_STOPS = Object.freeze({ every: 0.9, radius: 0.32 });

export const BOUND_GREENS = Object.freeze({
  hedge: Object.freeze({ scale: 1.55, lift: 0, inset: 0 }),
  vines: Object.freeze({ scale: 0.8, lift: 0.4, inset: 0.6 }),
});


export const KIOSK = Object.freeze({ radius: 1.55, sides: 6, base: 1.0, glass: 1.15, band: 0.35, roof: Object.freeze({ out: 0.45, rise: 1.25, look: "redTile" }), wall: "plaster", glassLook: "litGlass", cap: 0.12 });

export const FRAME_GATE = Object.freeze({ width: 4.2, height: 3.6, post: Object.freeze([0.6, 0.6]), beam: 0.7, look: "plaster", wing: Object.freeze({ length: 3.2, height: 0.85, thick: 0.3, look: "redTile" }) });

export const MIRROR = Object.freeze({ pole: 0.045, height: 2.6, radius: 0.42, rim: 0.05, poleLook: "metal", rimLook: "yellow", faceLook: "glass" });


const wenhwaGate = Object.freeze({ at: at(-280.0, -38.96), yaw: -1.5363 });

export const BOUND_SITES = Object.freeze({
  fengchia: list(
    {
      view: 150,
      mosGates: list(wenhwaGate),
      plates: list({ key: "wenhwaName", at: at(-282.9, -26.2), yaw: -1.5363 }),
      hedges: list({ line: line([-289.71, -96.8], [-287.46, -53.0]), scale: 0.6, lift: 0.4716, tint: 0xc4d0a0 }),
    },
    { view: 115, bounds: list({ kind: "stone", line: line([-279.9, 20.4], [-279.9, 28.4]) }) },
    { view: 115, pavings: list({ ring: line([-281.5, 28.6], [-274.9, 28.6], [-274.9, 31.4], [-281.5, 31.4]) }) },
  ),
});
