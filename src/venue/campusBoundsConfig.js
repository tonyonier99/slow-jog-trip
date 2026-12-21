// 規則見 docs/技術規範.md 第 9 節第 80 條（逢甲外圍圍牆、摩斯門與各出入口；照 2025～2026 年街景）。
const at = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const NORTH = Math.PI;
const WEST = -Math.PI / 2;

export const IRON_BARS = Object.freeze({ color: 0x1d1e20, pitch: 0.13, wire: 0.22, far: Object.freeze([0.25, 0.6]), opacity: 0.98, roughness: 0.5, metalness: 0.35, diagonal: false, bars: true });

export const BOUND_STYLES = Object.freeze({
  iron: Object.freeze({ wall: Object.freeze([0.32, 0.42]), wallLook: "concrete", post: Object.freeze({ size: 0.46, height: 2.35, every: 3.4, look: "concrete", cap: 0.06 }), bars: 2.1, rail: 0.06, railLook: "metal" }),
  stone: Object.freeze({ wall: Object.freeze([0.36, 0.62]), wallLook: "granite", post: Object.freeze({ size: 0.52, height: 1.95, every: 2.9, look: "granite", cap: 0.08 }), bars: 1.8, rail: 0.05, railLook: "metal" }),
  pier: Object.freeze({ wall: Object.freeze([0.42, 1.05]), wallLook: "concrete", post: Object.freeze({ size: 0.5, height: 1.45, every: 3.2, look: "concrete", cap: 0.06 }), bars: 2.0, rail: 0.05, railLook: "metal" }),
  // 見 docs/技術規範.md 第 9 節第 154 條「夜市段圍牆」：A06 文華路 z≈300 是約 2 公尺的實心牆（原本 0.85 一整條平板），加高並每 3.2 公尺一根壁柱（推測）。
  low: Object.freeze({ wall: Object.freeze([0.3, 1.9]), wallLook: "concrete", post: Object.freeze({ size: 0.42, height: 2.0, every: 3.2, look: "concrete", cap: 0.05 }), bars: 0, rail: 0, railLook: "metal" }),
  hedge: Object.freeze({ wall: null, post: null, bars: 0, rail: 0, railLook: "metal", lowHedge: Object.freeze({ size: Object.freeze([0.8, 1.45]), look: "lotus" }) }),
});

export const BOUND_STOPS = Object.freeze({ every: 0.9, radius: 0.32 });

export const BOUND_GREENS = Object.freeze({
  hedge: Object.freeze({ scale: 1.55, lift: 0, inset: 0 }),
  // 見 docs/技術規範.md 第 9 節第 154 條「南牆爬藤」：爬藤原本沿牆中線、把石柱整根包住；改種在牆外側、縮小。
  vines: Object.freeze({ scale: 0.8, lift: 0.4, inset: 0.6 }),
});

// 摩斯門：在文華創意中心中段開出的通道。座標系：x 沿大樓往南、z 往文華路（外）為正，原點在缺口中心的臨街牆面上。
// 見 docs/技術規範.md 第 9 節第 121 條「摩斯門」：台階外移到路邊、雨遮前緣對政府資料；第 123 條：拼花鋪面、方格雨遮、圓柱、空橋玻璃帶。
// 見 docs/技術規範.md 第 9 節第 149 條「摩斯門比例」：A17、A22 空橋寬／高約 2.5（原本 3.6），通道寬 15.5→10，門 8.2 不變；臨街台階與廣場前緣照舊（street）。
export const MOS_GATE = Object.freeze({
  gap: 10,
  street: -8.3,
  depth: 5.7,
  steps: Object.freeze({ count: 4, rise: 0.165, run: 0.7, from: 12.4, nose: 0.06 }),
  // 見 docs/技術規範.md 第 9 節第 151 條「摩斯門平台側面」：平台側面原本也貼小方石，改成石材立面，小方石只鋪頂面 skin 厚。
  plaza: Object.freeze({ cell: 3.2, band: 0.3, diagonal: 0.25, skin: 0.02 }),
  inner: Object.freeze({ count: 2, rise: 0.165, run: 0.6, door: -5.75, landing: 1.4, ramp: 6.5 }),
  walkable: true,
  edgeStop: Object.freeze({ every: 0.8, radius: 0.3 }),
  walls: Object.freeze({ door: 8.2, thick: 0.55, height: 4.0 }),
  shutter: Object.freeze({ low: 3.5, box: Object.freeze([0.45, 0.45]), guide: 0.12 }),
  bridge: Object.freeze({ low: 4.1, glass: Object.freeze([5.1, 7.3]), roof: 7.9, inset: 0.25, mullion: 1.55, bar: 0.07 }),
  column: Object.freeze({ at: at(-6.9, 8.9), size: 0.8, height: 9.4, sides: 20 }),
  struts: list({ from: at(6.2, 9.4), to: at(3.6, 5.9), radius: 0.26 }),
  canopy: Object.freeze({ x: Object.freeze([-8.3, 8.3]), z: Object.freeze([-0.7, 11.7]), low: 9.2, high: 10.0, frame: Object.freeze([0.22, 0.38]), slat: Object.freeze({ every: 1.2, width: 0.08, depth: 0.22 }), cross: Object.freeze({ every: 1.2, width: 0.08, depth: 0.22 }) }),
  shops: list({ face: -1, glass: Object.freeze([0.62, 3.3]), band: Object.freeze([3.3, 3.95]), inset: 0.3, mullion: 1.4 }, { face: 1, glass: Object.freeze([0.62, 3.3]), band: Object.freeze([3.3, 3.6]), inset: 0.3, mullion: 1.8 }),
  planter: Object.freeze({ x: Object.freeze([-13.5, -8.4]), z: Object.freeze([12.1, 15.1]), wall: 0.28, height: 0.9, hedge: Object.freeze({ scale: 0.7, lift: 0.55 }) }),
  pots: list({ at: at(9.2, 14.0) }, { at: at(11.4, 14.0) }, { at: at(14.2, 13.7) }),
  pot: Object.freeze({ radius: 0.5, height: 0.8, sides: 14, shrub: Object.freeze({ scale: 0.5, lift: 0.62, length: 0.8 }) }),
  looks: Object.freeze({ tile: "mosSett", inlay: "mosBand", step: "mosStep", concrete: "concrete", metal: "steel", glass: "glass", roof: "roofGlass", shutter: "blockGrid", pot: "concrete" }),
  stop: 0.15,
});

export const KIOSK = Object.freeze({ radius: 1.55, sides: 6, base: 1.0, glass: 1.15, band: 0.35, roof: Object.freeze({ out: 0.45, rise: 1.25, look: "redTile" }), wall: "plaster", glassLook: "litGlass", cap: 0.12 });

export const FRAME_GATE = Object.freeze({ width: 4.2, height: 3.6, post: Object.freeze([0.6, 0.6]), beam: 0.7, look: "plaster", wing: Object.freeze({ length: 3.2, height: 0.85, thick: 0.3, look: "redTile" }) });

export const MIRROR = Object.freeze({ pole: 0.045, height: 2.6, radius: 0.42, rim: 0.05, poleLook: "metal", rimLook: "yellow", faceLook: "glass" });

// 見 docs/技術規範.md 第 9 節第 154 條「東側廣場格線」：近黑 22 公分寬像貼膠帶，改中灰石材、14 公分（推測）。
export const EAST_GRID = Object.freeze({ material: "mosaicDark", line: 0.14, thick: 0.008, y: 0.056, step: 4.8 });

const wenhwaGate = Object.freeze({ at: at(-271.6, -39.25), yaw: -1.5363 });

export const BOUND_SITES = Object.freeze({
  fengchia: list(
    {
      view: 150,
      mosGates: list(wenhwaGate),
      plates: list({ key: "wenhwaName", at: at(-268.55, -34.31), yaw: NORTH }),
      // 見 docs/技術規範.md 第 9 節第 154 條「文華北段花台南端」：花台到 z −97.3，綠籬原本從 −90.5 才開始，南端 7 公尺是空水泥槽。
      hedges: list({ line: line([-275.13, -96.8], [-273.4, -48.2]), scale: 0.6, lift: 1.05 }),
    },
    { view: 120, pavings: list({ ring: line([-277.5, -109.8], [-262, -109], [-262, -98.6], [-273.6, -98.6]), look: "mosaicLight" }), mirrors: list({ at: at(-276.9, -108.9), yaw: Math.PI / 4 }) },
    { view: 115, bounds: list({ kind: "iron", line: line([-262, -108.4], [-226, -108], [-185, -107.75]) }) },
    { view: 115, bounds: list({ kind: "iron", line: line([-185, -107.75], [-150, -107.55], [-110.4, -107.3]) }) },
    // 見 docs/技術規範.md 第 9 節第 154 條「西側停車格綠籬」：車頭插進綠籬，綠籬往校內移 0.8。
    { view: 115, bounds: list({ kind: "hedge", line: line([-273.8, 24.4], [-273.7, 28.5]) }, { kind: "hedge", line: line([-273.62, 31.5], [-271.69, 109.5]) }), pavings: list({ ring: line([-281.5, 28.6], [-263, 28.6], [-263, 31.4], [-281.5, 31.4]) }) },
    { view: 115, bounds: list({ kind: "hedge", line: line([-272.34, 115.5], [-270.1, 205.8], [-269.72, 221]) }), frames: list({ at: at(-270.9, 112.5), yaw: WEST }) },
    { view: 115, bounds: list({ kind: "low", line: line([-272.6, 251], [-270.6, 300], [-270.2, 318.9]) }) },
    { view: 115, bounds: list({ kind: "pier", line: line([-262, 319.09], [-200, 317.71], [-145, 316.5]) }) },
    { view: 115, bounds: list({ kind: "stone", line: line([-145, 316.5], [-133.5, 316.24]) }, { kind: "stone", line: line([-129.8, 316.16], [-60, 314.61]) }) },
    { view: 115, bounds: list({ kind: "stone", line: line([-60, 314.61], [0, 313.28]), vines: true }) },
    { view: 115, bounds: list({ kind: "stone", line: line([0, 313.28], [92, 311.24]), vines: true }) },
    { view: 120, boxJunctions: list({ at: at(100.9, 259.5), yaw: 0, size: Object.freeze([12.4, 24.6]), style: EAST_GRID }), kiosks: list({ at: at(101.6, 266.3), yaw: WEST }) },
  ),
});
