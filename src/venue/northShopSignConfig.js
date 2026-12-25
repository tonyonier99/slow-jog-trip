const list = (...items) => Object.freeze(items);
const spec = (fields) => Object.freeze(fields);
const INK = "#1f4c94";
const line = (text, box, weight = 700) => spec({ text, box: list(...box), ink: INK, weight });

export const SHOP_SHEET = spec({ base: list(1024, 768), scale: spec({ high: 1, low: 0.5 }), bleed: 3, anisotropy: 8, seed: 6100, view: 150, proud: 0.05, half: 0.12, fill: 0.86, family: '"PingFang TC", "Heiti TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif' });
export const SHOP_ARTS = spec({
  board: spec({ box: list(0, 0, 768, 648), make: "metal", back: list("#eef0f1", "#dfe3e6"), wear: 0.3, lines: list(
    line("晴山輔具", [0.06, 0.1, 0.94, 0.44], 900), line("輪椅・電動床・助行器", [0.07, 0.52, 0.93, 0.66]), line("租借　維修　到府服務", [0.07, 0.72, 0.93, 0.86]),
  ) }),
  near: spec({ box: list(776, 0, 112, 480), make: "metal", back: list("#1f56a6", "#19488e"), wear: 0.25, column: "輔具租借", ink: "#f3f5f7" }),
  tall: spec({ box: list(896, 0, 128, 560), make: "metal", back: list("#1b3f92", "#16357c"), wear: 0.25, column: "健康生活館", ink: "#f3f5f7" }),
});
