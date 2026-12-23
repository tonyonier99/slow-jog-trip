// 規則見 docs/技術規範.md 第 9 節第 216 條「草地邊緣」：數值是照 B83、B68 目測（推測）。
const f = Object.freeze;

export const CAMPUS_LAWN = f({
  kinds: f(["lawn", "green", "park"]),
  // 離邊緣多遠的查表圖：涵蓋範圍（西、北、東、南，公尺）、一公尺幾格、最遠記到幾公尺。
  map: f({ rect: f([-282, -112, 126, 310]), perMeter: 5, reach: 1.6 }),
  // 草葉參差的寬度、土帶、沒割到的長草帶、落葉。
  fringe: 0.09,
  litter: f({ texture: "scattered_leaves_009", meters: 1.9, tint: 0xa8a19a, grey: 0.55, from: 0.08, to: 0.42, wander: 0.7, share: 0.9 }),
  long: f({ to: 1.1, tone: f([0.7, 0.8, 0.6]), share: 0.55 }),
  weeds: f({ meters: 0.34, from: 0.6, to: 0.78, tone: f([0.62, 0.8, 0.5]), share: 0.5 }),
  leaves: f({ meters: 2.3, from: 0.3, to: 0.42, share: 0.7, tone: 0.55, zone: 7, spread: f([0.45, 0.8]) }),
  // 遠處的草偏淡、偏藍一點，近處照原色。
  far: f({ range: f([12, 70]), tone: f([0.94, 0.97, 1.04]) }),
});
