// 摩斯門的方磚與店面玻璃；尺寸從 A21、A17、A18 反推，見 docs/技術規範.md 第 9 節第 224 條「磚與玻璃」。
const spec = (value) => Object.freeze(value);
const pair = (a, b) => Object.freeze([a, b]);
const tones = (...items) => Object.freeze(items.map(Object.freeze));
const look = (tint, texture, meters, gain, extra = {}) => spec({ tint, roughness: 0.85, metalness: 0, weather: null, texture, meters, gain, ...extra });

export const MOS_TILES = spec({
  mosPaver: spec({ look: look(0xb3b0a9, "brushed_concrete", 3.2, 5), size: pair(0.15, 0.15), joint: 0.009, joints: 0.55, stagger: 0, tones: tones([0.17, 0.36], [0.2, 0.62], [0.63, 1]), band: spec({ every: 26, wide: 2, level: 0.42 }), far: pair(0.35, 1.1), seed: 3.1 }),
  mosSett: spec({ look: look(0xdcd9d2, "brushed_concrete", 3.2, 5), size: pair(0.2, 0.11), joint: 0.009, joints: 0.55, stagger: 0.5, tones: tones([0.24, 0.34], [0.22, 0.62], [0.54, 1]), band: null, far: pair(0.35, 1.1), seed: 8.7 }),
  mosRiser: spec({ look: look(0x857a6e, "brushed_concrete", 3.2, 5), size: pair(0.05, 0.1), joint: 0.006, joints: 0.6, stagger: 0, tones: tones([0.3, 0.8], [0.35, 0.9], [0.35, 1]), band: null, far: pair(0.35, 1.1), seed: 5.3 }),
});

export const MOS_GLASS_PANE = spec({ color: 0xb4c4c8, roughness: 0.06, metalness: 0.85, clear: 0.07, edge: 0.7, power: 2.4 });
