// 規則見 docs/技術規範.md 第 9 節第 80 條（逢甲外圍圍牆、摩斯門與各出入口；照 2025～2026 年街景）。
const at = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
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

// 摩斯門的設定在 mosGateConfig.js（第 164 條「摩斯門專屬建模」）。

export const KIOSK = Object.freeze({ radius: 1.55, sides: 6, base: 1.0, glass: 1.15, band: 0.35, roof: Object.freeze({ out: 0.45, rise: 1.25, look: "redTile" }), wall: "plaster", glassLook: "litGlass", cap: 0.12 });

export const FRAME_GATE = Object.freeze({ width: 4.2, height: 3.6, post: Object.freeze([0.6, 0.6]), beam: 0.7, look: "plaster", wing: Object.freeze({ length: 3.2, height: 0.85, thick: 0.3, look: "redTile" }) });

export const MIRROR = Object.freeze({ pole: 0.045, height: 2.6, radius: 0.42, rim: 0.05, poleLook: "metal", rimLook: "yellow", faceLook: "glass" });


const wenhwaGate = Object.freeze({ at: at(-271.6, -39.25), yaw: -1.5363 });

export const BOUND_SITES = Object.freeze({
  fengchia: list(
    {
      view: 150,
      mosGates: list(wenhwaGate),
      // 見 docs/技術規範.md 第 9 節第 164 條「摩斯門專屬建模」：名字從通道側牆移到南段臨文華路那面（A22、G1）。
      plates: list({ key: "wenhwaName", at: at(-271.66, -30.0), yaw: WEST }),
      // 見 docs/技術規範.md 第 9 節第 154 條「文華北段花台南端」：花台到 z −97.3，綠籬原本從 −90.5 才開始，南端 7 公尺是空水泥槽。
      hedges: list({ line: line([-275.13, -96.8], [-273.4, -48.2]), scale: 0.6, lift: 1.05 }),
    },
    { view: 120, pavings: list({ ring: line([-277.5, -109.8], [-262, -109], [-262, -98.6], [-273.6, -98.6]), look: "mosaicLight" }), mirrors: list({ at: at(-276.9, -108.9), yaw: Math.PI / 4 }) },
    // 西安街與文華路96巷的圍牆、東門警衛亭改由 outerWallConfig.js 專屬建模（第 168 條）。
    // 見 docs/技術規範.md 第 9 節第 154 條「西側停車格綠籬」：車頭插進綠籬，綠籬往校內移 0.8。
    // 見 docs/技術規範.md 第 9 節第 159 條「文華路石柱鐵欄」：G2 文華南端戶外梯腳往南到停車場，臨街一段石柱＋矮牆＋鐵欄（位置與長度推測）。
    { view: 115, bounds: list({ kind: "stone", line: line([-279.9, 20.4], [-279.9, 28.4]) }) },
    // 見 docs/技術規範.md 第 9 節第 162 條「文華路臨街綠籬」（campusGroundsConfig.js 的 WENHWA_STREET_HEDGE）。
    { view: 115, bounds: list({ kind: "hedge", line: line([-273.8, 24.4], [-273.7, 28.5]) }, { kind: "hedge", line: line([-273.62, 31.5], [-271.69, 109.5]) }), pavings: list({ ring: line([-281.5, 28.6], [-263, 28.6], [-263, 31.4], [-281.5, 31.4]) }) },
    { view: 115, bounds: list({ kind: "hedge", line: line([-272.34, 115.5], [-270.1, 205.8], [-269.72, 221]) }), frames: list({ at: at(-270.9, 112.5), yaw: WEST }) },
    // 東門廣場格線改由 eastGateConfig.js 專屬建模，見 docs/技術規範.md 第 9 節第 179 條。
  ),
});
