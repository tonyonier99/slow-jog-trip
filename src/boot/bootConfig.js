export const PACKS = Object.freeze({
  worker: "sw.js",
  cache: "jog-packs-v1",
  installedKey: "jog.packs.v1",
  connections: Object.freeze({ wide: 16, touch: 8 }),
  bundleAtLeast: 12,
  tries: 3,
  retryMs: 700,
  controlMs: 5000,
  keepDays: 30,
  drawMs: 200,
  estimateAfterMs: 2500,
});

export const COVER = Object.freeze({ folder: "assets/cover/", opening: "opening", modePrefix: "mode_", decodeMs: 700 });

export const LOADING_BAR = Object.freeze({ download: 0.55, most: 0.98 });
export const PACE = Object.freeze({ key: "jog.pace.v1", firstMs: Object.freeze({ wide: 9000, touch: 22000 }), slack: 1.3, leastMs: 1000, mostMs: 120000 });

export const SETUP_WORDS = Object.freeze({ touch: "手機立在胸口高的地方，螢幕朝你", wide: "螢幕轉正，讓鏡頭對著你要跑的位置" });

export const MOTION = Object.freeze({ leaveMs: 340, liftMs: 950 });
