// 規則見 docs/技術規範.md 第 9 節第 219 條（花蓮迪士尼的路燈）。
const f = Object.freeze;
const at = (x, z) => f([x, z]);

// 步道沒有電桿的地方：照 C03 那支藍灰色庭園燈，沿跑步路線約 36 公尺一支（位置是推測）。
const PATH_LAMP = f({ height: 3.0, radius: 0.055, sides: 8, sink: 0.3, head: f({ radius: 0.13, height: 0.34, cap: 0.17, capHeight: 0.06 }), colors: f({ pole: 0x6c8492, head: 0xe2e5e3 }) });
const PATH_SPOTS = f([
  at(59.1, 58.5), at(44.9, 69.5), at(30.6, 80.5), at(-13.1, 28.1), at(-4.8, -52.7), at(-2.5, -73), at(7.8, -90.8), at(11.7, -108.4), at(15.1, -126.7), at(17.8, -145),
  at(1.1, -156.6), at(-13.3, -145.8), at(-24.3, -130), at(-31.9, -113.7), at(-39.4, -97.3), at(-47, -81), at(-50.7, -63.2), at(-54, -45.5), at(-57.2, -27.7), at(-75.5, -27.3),
  at(-73.8, -47), at(-72.3, -65.8), at(-75.2, -84.7), at(-108.5, 62.8), at(-99, 78.8), at(-88.9, 93.7), at(-69.3, 128.5),
  // 上山車道照街景沒有電線桿的兩段（第 217 條），改掛步道燈。
  at(9.6, 93.6), at(-7.6, 82.7), at(-11.5, 6.2), at(-9.8, -15.8),
]);
export const PATH_LAMPS = f(PATH_SPOTS.map((spot) => f({ ...PATH_LAMP, at: spot })));

export const HILL_LAMP_LIGHT = f({
  // 路線旁這個範圍內的電桿都掛一支燈臂，朝最近的路。
  within: f([-130, -200, 125, 200]),
  arm: f({ height: 6.6, reach: 1.5, rise: 0.35, tube: 0.035, sides: 6, color: 0x9a9da0 }),
  head: f({ size: f([0.62, 0.09, 0.24]), color: 0xc9ccce, drop: 0.09 }),
  // 樹林裡的小路燈光離樹葉很近，照大馬路的亮度葉子會發白。
  pole: f({ share: 1.1, lane: 0.42 }),
  garden: f({ share: 0.22, lens: 0.92 }),
});
