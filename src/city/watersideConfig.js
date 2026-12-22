import { ACTIVE_CITY } from "./cityConfig.js";
import { RIVER_FLOW, SHALLOW_STREAM } from "./qijiaochuanLook.js";
import { BRIDGE_LOOK_REACH, BRIDGE_LOOKS } from "./qijiaochuanBanks.js";

const CONCRETE = Object.freeze({ texture: "brushed_concrete", tile: 3, tint: 0xb4b5b0, coping: 0x5f605c });
const CHANNEL_CONCRETE = Object.freeze({ texture: "concrete_wall_007", tile: 3.5 });
const PIPE_RAIL = Object.freeze({ color: 0x9aa1a6 });
const WHITE_RAIL = Object.freeze({ color: 0xe4e6e2 });
const GREY_BRIDGE = Object.freeze({ guard: 0x8c9398, solid: false });

const POND_MIRROR = Object.freeze({
  bins: 256,
  reach: 160,
  sky: 0.55,
  share: 0.9,
  // 見 docs/技術規範.md 第 9 節第 154 條「湖水色」：校舍倒影乘 1.7 倍，整片湖面是乳白灰綠；降到 1.2、牆色壓暗（推測，B77 湖面偏深）。
  light: 1.2,
  soft: 0.05,
  blur: Object.freeze({ taps: 5, spread: 0.014, grain: 0.55, drift: 0.12, jitter: 0.02 }),
  skyPatch: Object.freeze({ dim: 0.3, share: 0.6, scale: 0.32, drift: 0.05 }),
  calm: 0.35,
  roughness: 0.16,
  ripples: Object.freeze([
    Object.freeze([0.94, 0.34, 5.3, 1.7, 0.012]),
    Object.freeze([-0.42, 0.91, 8.9, 2.3, 0.016]),
    Object.freeze([0.21, -0.98, 13.7, 2.9, 0.02]),
    Object.freeze([-0.83, -0.56, 19.1, 3.4, 0.018]),
    Object.freeze([0.62, -0.78, 27.3, 4.1, 0.014]),
    Object.freeze([-0.97, 0.24, 37.9, 4.9, 0.01]),
  ]),
  window: Object.freeze({ from: 0.4, shade: 0.55 }),
  tree: 0x24341f,
  wall: 0xa29e94,
  farShade: 0.6,
  treeSize: Object.freeze({ height: 7, radius: 3 }),
  // 見 docs/技術規範.md 第 9 節第 159 條「春雨塘水面」：淺水岸色 4.2 公尺寬、八成二蓋過整個小池，池面一片乳白；收窄、改深橄欖綠（推測）。
  // 見 docs/技術規範.md 第 9 節第 181 條「湖水色」：hard 只作用在學思湖（石岸、不是草坡的水塘），春雨塘不變。
  shore: Object.freeze({ cell: 0.5, reach: 1.6, color: 0x5d6446, share: 0.3, soft: Object.freeze({ reach: 2.6, color: 0x56654a, share: 0.5 }), hard: Object.freeze({ color: 0x2e3a1c, share: 0.6, sky: 0.6 }) }),
});

const STYLES = Object.freeze({
  asakusa: Object.freeze({ water: 0x2b3d42, ...CONCRETE, drop: 2.4, streamDrop: 1.2, run: 0, rail: PIPE_RAIL, verge: null, bridge: Object.freeze({ guard: 0xb5362c, solid: false }) }),
  dadaocheng: Object.freeze({ water: 0x3d4234, texture: "pebble_embedded_concrete", tile: 2.5, tint: 0xa9a8a2, coping: 0x5c5c58, drop: 1.8, streamDrop: 1, run: 2.6, rail: PIPE_RAIL, verge: null, bridge: GREY_BRIDGE }),
  strasbourg: Object.freeze({ water: 0x24392c, texture: "large_sandstone_blocks", tile: 3, tint: 0xdcc7b6, coping: 0x6f5f52, drop: 2.6, streamDrop: 2.6, run: 0, rail: Object.freeze({ color: 0x23282a }), verge: null, bridge: Object.freeze({ guard: 0xbfa994, solid: true }) }),
  kamogawa: Object.freeze({ water: 0x36402f, texture: "japanese_stone_wall", tile: 2.4, tint: 0xc9c6bd, coping: 0x5a5853, drop: 1.3, streamDrop: 0.8, run: 1.6, rail: null, verge: Object.freeze({ from: 0.5, width: 2.8, color: 0x8fa56a }), bridge: Object.freeze({ guard: 0x6b5a48, solid: false }) }),
  yuigahama: Object.freeze({ water: 0x1f4a5c, ...CONCRETE, drop: 0.6, streamDrop: 0.6, run: 0, rail: WHITE_RAIL, verge: null, bridge: Object.freeze({ guard: 0xe4e6e2, solid: false }) }),
  chishang: Object.freeze({ water: 0x2f4034, ...CONCRETE, drop: 0.6, streamDrop: 0.6, run: 0, rail: null, verge: null, bridge: GREY_BRIDGE }),
  // 見 docs/技術規範.md 第 9 節第 139 條「春雨塘水色」：學校照片與 R01、R10 的池水是混濁的橄欖綠，原本 0x2b3128 近黑。
  // 見 docs/技術規範.md 第 9 節第 181 條「學思湖壓頂」：B20、B49、B76 壓頂是寬約 0.5 公尺、比鋪面亮的淺色花崗石，略高出鋪面（取代第 110 條的窄暗灰石）。
  fengchia: Object.freeze({ water: 0x3b4733, texture: "japanese_stone_wall", tile: 2.2, tint: 0xb3ada2, coping: 0xc2bcb0, copingSize: Object.freeze({ width: 0.5, shift: 0.15, lift: 0.07 }), drop: 0.6, streamDrop: 0.6, run: 0, rail: null, verge: null, bridge: GREY_BRIDGE, mirror: POND_MIRROR }),
  meilun: Object.freeze({ water: 0x1f4a5c, ...CONCRETE, drop: 0.6, streamDrop: 0.6, run: 0, rail: WHITE_RAIL, verge: null, bridge: GREY_BRIDGE }),
  meilunshan: Object.freeze({ water: 0x3a4a3c, ...CONCRETE, drop: 2.2, streamDrop: 1, run: 0, rail: PIPE_RAIL, verge: null, bridge: GREY_BRIDGE }),
  qijiaochuan: Object.freeze({ water: 0x34453a, ...CONCRETE, ...CHANNEL_CONCRETE, wear: true, railDress: true, flow: RIVER_FLOW, shallow: SHALLOW_STREAM, drop: 3, streamDrop: 3, run: 1.5, rail: PIPE_RAIL, verge: null, bridge: Object.freeze({
      ...GREY_BRIDGE,
      placed: Object.freeze({ list: BRIDGE_LOOKS, reach: BRIDGE_LOOK_REACH }),
      styles: Object.freeze({
        吉安溪橋: Object.freeze({ barrier: Object.freeze({ height: 0.85, rail: Object.freeze({ color: 0xb9bec2, base: 0.85, height: 1.15, bar: 0.06, post: 0.06, step: 2, plate: Object.freeze({ size: 0.16, height: 0.025, color: 0x8f9499 }) }) }), joints: Object.freeze({ width: 0.12, lift: 0.062, thick: 0.008, color: 0x3a3d40 }) }),
        洄瀾橋: Object.freeze({ custom: true, deckHalf: 1.45 }),
      }),
    }),
  }),
});

export const WATERSIDE = Object.freeze({
  maskSize: 2048,
  maskCut: 0.62,
  seamWidth: 2.5,
  streamStep: 4,
  pieceStep: 4,
  probes: Object.freeze([0.4, 1.6]),
  reach: 200,
  indexCell: 24,
  band: 16,
  pondArea: 3000,
  touch: 2,
  canalWidth: 12,
  pondDrop: 0.35,
  bed: Object.freeze({ below: 0.5, color: 0x26302e }),
  wall: Object.freeze({ top: 0.02, foot: 0.6, slopeFoot: 0.25, wet: Object.freeze([0.5, 0.56, 0.48]) }),
  coping: Object.freeze({ width: 0.8, shift: 0.1, lift: 0.08, lip: 0.16 }),
  rail: Object.freeze({ height: 1.1, postStep: 2, post: 0.07, bar: 0.05, back: 0.55, mid: 0.55, gateGap: 0.8 }),
  vergeLift: 0.035,
  span: Object.freeze({ step: 2, landing: 0.3, same: 1e-6 }),
  quay: Object.freeze({ probe: 0.5, reach: 9, clear: 10, steady: 3, share: 0.66, wander: 6, landLap: 0.5, endLap: 0.3, mitreLimit: 2, mitreFloor: 0.2, nodeDigits: 2, jointFloor: 0.05, gap: 8 }),
  deck: Object.freeze({ top: -0.02, thick: 0.9, pierStep: 20, pier: 1.2, pierShare: 0.8, pierClear: 5, guardHeight: 1.05, guardThick: 0.36, guardStep: 0.5, guardProbe: 1.6, guardGap: 0.3, solidFrom: 3.5, postStep: 3, post: 0.1, bar: 0.07, mid: 0.55 }),
  skirtTop: 0.05,
  terrace: Object.freeze({ lift: 0.7, foot: 0.35, kinds: Object.freeze({ grass: "green", gravel: "gravel", scrub: "scrub" }) }),
  softBank: Object.freeze({ run: 0.9, kind: "green" }),
});

export const BANK = STYLES[ACTIVE_CITY];
