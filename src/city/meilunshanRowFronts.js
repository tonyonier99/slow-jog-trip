const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const block = (skin, size, at, color, tilt = 0) => ({ skin, size: Object.freeze(size), at: Object.freeze(at), color, tilt });

const INK = Object.freeze({ stained: 0x9fadb4, frame: 0x4f4844, glass: 0x35423f, mint: 0xa7d3ca, kick: 0x8b7f78, red: 0xb2292d, board: 0x8b7683, parapet: 0xaaa9a0, post: 0x6a4a3a, rod: 0x9a9c98, wood: 0xb9ad8c });

export const FIN_WALL = list(block("cement", [1.15, 2.4, 0.16], [6.95, 0.85, -0.42], INK.stained));

const PANE = Object.freeze({ from: 1.3, width: 0.78, count: 4, top: 2.15, mint: 1.15, kick: 0.35, frame: 0.05, v: -0.07 });
const paneBlocks = (k) => {
  const u = PANE.from + PANE.width * (k + 0.5);
  const wide = PANE.width - PANE.frame;
  return [
    block("paint", [wide, PANE.top - PANE.mint, 0.03], [u, (PANE.top + PANE.mint) / 2, PANE.v], INK.glass),
    block("paint", [wide, PANE.mint - PANE.kick, 0.03], [u, (PANE.mint + PANE.kick) / 2, PANE.v], INK.mint),
    block("paint", [wide, PANE.kick, 0.03], [u, PANE.kick / 2, PANE.v], INK.kick),
  ];
};
const SPAN = PANE.width * PANE.count;
const SHUTTERS = [0.32, 0.72].map((u) => block("plank", [0.36, 1.7, 0.03], [u, 1.17, -0.055], INK.wood));
export const GLASS_FRONT = list(
  block("paint", [SPAN + 0.14, PANE.top + 0.1, 0.04], [PANE.from + SPAN / 2, (PANE.top + 0.1) / 2, -0.045], INK.frame),
  ...Array.from({ length: PANE.count }, (_, k) => paneBlocks(k)).flat(),
  ...[1.75, 3.75].map((u) => block("paint", [0.17, 0.62, 0.012], [u, 1.6, -0.095], INK.red)),
  ...SHUTTERS,
  block("paint", [0.62, 1.3, 0.05], [2.05, 0.62, -0.32], INK.board, 0.12),
  block("paint", [0.5, 1.2, 0.05], [2.75, 0.58, -0.3], INK.board, 0.1),
);

const LAUNDRY = Object.freeze([[3.9, 0.5, 0.75, 0x2f3138], [4.45, 0.42, 0.62, 0xcfd2d4], [4.95, 0.5, 0.8, 0x3a2f3a], [5.5, 0.38, 0.55, 0x8d9aa8], [6.4, 0.55, 0.5, 0x4c2d30], [7.1, 0.45, 0.7, 0x24262b]]);
export const YARD_FRONT = list(
  block("cement", [7.0, 1.75, 0.14], [6.6, 0.32, -0.95], INK.parapet),
  ...[3.12, 10.05].map((u) => block("plank", [0.1, 2.6, 0.1], [u, 1.2, -0.95], INK.post)),
  block("paint", [6.9, 0.025, 0.025], [6.6, 2.05, -0.8], INK.rod),
  ...LAUNDRY.map(([u, wide, tall, color]) => block("paint", [wide, tall, 0.05], [u, 2.03 - tall / 2, -0.8], color)),
);

const plank = (u, v, size, color, tilt) => ({ at: Object.freeze([u, v]), size: Object.freeze(size), color, skin: "plank", ...(tilt === undefined ? {} : { tilt }) });
const WRECK_POLES = [
  plank(0.7, 0.1, [0.05, 1.0, 0.06], 0xcfcabb, 1.0),
  plank(0.8, 0.05, [0.06, 1.2, 0.05], 0x8c3a3a, -1.1),
  plank(0.87, 0.12, [0.05, 0.9, 0.07], 0xd8d4c8, 1.2),
  plank(0.95, 0.06, [0.05, 1.1, 0.05], 0x77685a, -0.8),
  plank(1.0, 0.1, [0.06, 0.8, 0.05], 0x8c3a3a, 0.9),
  plank(0.78, 0.16, [0.7, 0.4, 0.04], 0xdad9d2, 1.15),
  plank(0.93, 0.18, [0.55, 0.35, 0.04], 0xb9c2c4, -1.0),
  plank(0.85, 0.02, [1.0, 0.05, 0.08], 0xb9b4a6, 0.2),
];
export const WRECK_JUNK = list(plank(0.2, 0.15, [1.9, 0.08, 0.14], 0x9a8f80), plank(0.55, 0.3, [0.14, 0.1, 2.1], 0x6f5a48), plank(0.75, 0.55, [1.5, 0.12, 0.2], 0xb9b4a6), plank(0.35, 0.7, [0.18, 0.16, 1.7], 0x7a3038), plank(0.6, 0.12, [1.1, 0.5, 0.06], 0xd5d6d2), ...WRECK_POLES);
