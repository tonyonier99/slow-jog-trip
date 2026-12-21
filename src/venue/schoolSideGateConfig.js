// 規則見 docs/技術規範.md 第 9 節第 143 條（campus_10 白色弧形門牆、門柱深色牌、一排旗桿紅旗；位置判斷不了，推測是海岸路側游泳館與鐵欄之間的缺口）。
const f = Object.freeze;
const at = (x, z) => f([x, z]);

export const SIDE_GATES = f({
  meilun: f([
    f({
      pier: f({ at: at(175.9, -122.9), yaw: 0.823, size: f([1.1, 2.6, 0.6]), plaque: f({ size: f([0.62, 1.5]), lift: 0.75, proud: 0.03 }) }),
      wing: f({ from: at(179.3, -119.7), to: at(182.2, -117.0), thick: 0.35, low: 1.0, high: 3.3, steps: 8 }),
      column: f({ size: 0.6, height: 3.7 }),
      planter: f({ from: at(182.4, -119.6), to: at(192.6, -130.6), width: 1.0, height: 0.6, wall: 0.18 }),
      flags: f({ count: 6, tall: 7.5, base: 0.06, top: 0.04, sides: 8, cloth: f([1.2, 0.8]), drop: 0.2, gap: 0.04 }),
    }),
  ]),
});

// 碰撞圓：門柱半徑、門牆沿線幾點、花台沿線幾點（花台半寬再加 pad）。
export const SIDE_GATE_STOPS = f({ pier: 0.7, wing: 0.35, wingShares: f([0, 0.33, 0.66, 1]), planterShares: f([0, 0.25, 0.5, 0.75, 1]), planterPad: 0.2 });

export const SIDE_GATE_LOOK =f({ wall: "white", plaque: "plaqueDark", column: "white", planter: "wallGrey", soil: "soil", pole: "white" });
