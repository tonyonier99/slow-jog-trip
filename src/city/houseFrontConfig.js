// 規則見 docs/技術規範.md 第 9 節第 69 條。
const list = (...items) => Object.freeze(items);
const spec = (value) => Object.freeze(value);

export const GROUND = spec({
  districts: list("house", "reach-tile"),
  minEdge: 3,
  pier: 0.32,
  floor: 0.18,
  unit: spec({ home: 5, shop: 4.2, min: 2.6 }),
  kinds: spec({ plain: 0, roller: 1, shop: 2, door: 3, window: 4 }),
  shop: spec({ height: 2.75, headroom: 0.28, depth: list(0.6, 1.1), arcadeDepth: list(0.3, 0.55), closed: 0.14, half: 0.3, halfDrop: list(0.35, 0.95), door: 1.7, kick: 0.32, transom: 2.25, mullion: 0.05, lit: 0.75, transomGap: 0.2, doorShare: 0.45, doorEdge: 0.1, minPane: 0.2, pane: 1.6, bar: 0.06, kickBar: 0.04, halfBox: list(0.32, 0.3, 0.05), halfFace: list(0.02, 0.05), halfTones: list(3, 4) }),
  leaf: spec({ stile: 0.05, rail: 0.09, proud: 0.04, handle: list(0.09, 0.03), grip: list(0.85, 1.45) }),
  door: spec({ width: list(0.95, 1.5), height: 2.25, depth: list(0.3, 0.65), step: 0.13, tints: list(0xffffff, 0xf0ece2, 0xb04a36, 0x6e7c6a, 0x8a6a4e, 0x9aa2a8, 0x4d5a68) }),
  window: spec({ width: list(1.1, 1.8), sill: 0.95, top: 2.25, depth: 0.2, cage: 0.45, ledge: 0.06, ledgeOut: 0.07 }),
  roller: spec({ share: 0.6, span: 0.6, height: 2.4, sideWindow: 0.35 }),
  reveal: spec({ shade: 0.86, soffit: 0.7, tile: "paint" }),
  frame: spec({ thick: 0.06, depth: 0.07 }),
  plate: spec({ gap: 0.12, size: list(0.3, 0.16), lift: 2.0, proud: 0.012, color: 0x1f4f9a }),
  near: list(42, 50),
  far: spec({ shop: 0x3a3e40, shopLit: 0xffd9a8, door: 0x6a625a, window: 0x30363c, shutter: 0x8d9194, frame: 0xb9bcbd }),
  arcadeFloor: spec({ lift: 0.17, riser: 0.17, tile: "floorTile" }),
  salts: spec({ kind: 1301, depth: 1302, width: 1303, tint: 1304, side: 1305, half: 1306, cage: 1307, lit: 1308, drop: 1309 }),
});

export const ROOFTOP = spec({
  uses: list("house", "terrace", "apartments", "residential", "detached", "semidetached_house", "yes"),
  levels: list(2, 6),
  addition: spec({ share: 0.5, wall: 2.4, rise: 0.55, overhang: 0.3, along: list(0.5, 0.92), deep: list(3.5, 7.5), inset: 0.45, setback: list(0.6, 1.8), minLength: 2.4, rust: list(0.35, 0.65), tints: list(0xffffff, 0x8fb0cf, 0xd8d8d0, 0x9bb8a2, 0xe6dcc4, 0xa7b4bc), window: list(1.1, 0.9), frame: 0.05, frameDeep: 0.06, windowLift: 0.9, windowRoom: 1.2, proud: 0.012, tankInset: 0.9, underShade: 0.6, fallback: list(1, 0.7, 0.5) }),
  unit: spec({ tin: 0.38, raise: 0.22, storey: 0.18, raiseHeight: list(0.5, 1.1), storeyHeight: 2.9, storeySetback: list(1.2, 2.4), gap: 0.12, parapet: list(-0.18, 0.02) }),
  hut: spec({ size: list(2.6, 2.3, 2.4), slab: 0.12, overhang: 0.25, door: list(0.9, 2.0), back: 1.5, doorProud: 0.01, doorTints: list(0xb04a36, 0x9aa2a8, 0xffffff) }),
  laundry: spec({ share: 0.55, height: 1.7, post: 0.045, rails: 3, length: list(1.6, 3.2), from: 0.9, back: 0.8, margin: 0.6, least: 1, railGap: 0.25, rail: 0.03, railThick: 0.02, clothes: list(0.35, 0.65), drop: list(0.4, 0.8), lead: 0.1, tail: 0.3, edge: 0.05, space: 0.08, tints: list(0xf2f0ea, 0xdfe6ee, 0x4a5f86, 0xb5483e, 0x2e2f33, 0xd8c7a0, 0x7fa88f, 0xe8b9c0) }),
  pots: spec({ share: 0.6, most: 5, size: list(0.28, 0.42), gap: 0.55, jitter: 0.2, margin: 0.5, back: 0.3, end: 0.4, body: 0.8, soil: 0.6, leaf: list(0.35, 0.75), potTints: list(0x9a5a3c, 0x8a4e34, 0x6f6d68, 0x3e5e8a, 0xc8c4bc) }),
  antenna: spec({ share: 0.45, height: list(2.4, 4.2), mast: 0.05, boom: list(1.0, 1.6), rod: 0.02, elements: 6, span: list(0.55, 0.28), booms: 2, gap: 0.7, along: list(0.25, 0.75), back: list(1.2, 3.5) }),
  salts: spec({ pick: 1401, along: 1402, deep: 1403, start: 1404, tint: 1405, rust: 1406, unit: 1407, raise: 1408, laundry: 1409, pots: 1410, potTint: 1411, door: 1412, setback: 1413, antenna: 1414 }),
});

export const WEAR = spec({
  stain: spec({ tile: "stain", length: list(0.8, 2.2), widen: 0.6, proud: 0.006, shade: 0.42, edge: 0.01 }),
  sill: spec({ depth: 0.26, reach: 2.6, columns: 9 }),
  base: spec({ height: 0.9, rag: 0.6, depth: 0.22, moss: 0x8f9c7c }),
  age: list(0.35, 1.25),
  tiles: spec({ walls: list("tw_small_tile"), grid: list(9, 16), cluster: 0.8, gap: 0.45, mortar: 0x7d7a73, patch: 0.74, patchTint: list(1.07, 1.0, 0.9) }),
  repaint: spec({ walls: list("rectangular_facade_tiles", "tw_small_tile"), share: 0.72, tint: list(1.06, 1.02, 0.94) }),
  salts: spec({ stain: 1601 }),
});
