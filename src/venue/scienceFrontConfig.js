const span = (from, to) => Object.freeze([from, to]);

// 見 docs/技術規範.md 第 9 節第 171 條「第三輪：科學館」（H06、H08、H10、H11；u 從西南端往東北量）。
export const JAR_ARCHES = Object.freeze({
  depth: 0.75,
  bays: 9,
  pier: 1.5,
  half: 3.3,
  low: 0.75,
  top: 11.2,
  topRadius: 2.05,
  lowRadius: 1.35,
  steps: 7,
  lowSteps: 4,
  floors: Object.freeze([1.25, 5.3, 9.05]),
  window: Object.freeze({ width: 1.05, height: 1.35, frame: 0.08, proud: 0.06, slats: 6, slat: 0.035 }),
  windowShift: 0.24,
  pipe: Object.freeze({ radius: 0.05, out: 0.1, material: "arcPipe" }),
  bundle: Object.freeze({ offsets: Object.freeze([0.25, 0.62, 1.0]), radius: 0.1, out: 0.3, low: 0.4 }),
  band: Object.freeze({ height: 0.34, out: 0.1 }),
  panel: Object.freeze({ perBay: 5, width: span(0.1, 0.42), drop: span(1.2, 7.5), proud: 0.014, material: "arcBayStain>arcBay" }),
  streaks: Object.freeze({ every: 0.85, width: span(0.12, 0.6), drop: span(0.35, 1.9), proud: 0.012, materials: Object.freeze(["arcStain>arcBeige", "arcStainPale>arcBeige"]) }),
});

export const EAVE_WING = Object.freeze({
  height: 12.4,
  piers: Object.freeze([1.2, 5.8, 10.5, 15.0, 19.4, 23.1, 26.9, 30.8]),
  open: Object.freeze([false, true, true, false, true, true, false]),
  pier: 0.52,
  out: 0.42,
  infill: 0.1,
  storeys: Object.freeze([0, 4.1, 8.2]),
  ledges: Object.freeze([Object.freeze({ y: 4.1, out: 0.55 }), Object.freeze({ y: 8.2, out: 1.0 }), Object.freeze({ y: 12.25, out: 1.5 })]),
  ledge: Object.freeze({ thick: 0.16, over: 1.2, material: "arcLedge" }),
  ribs: Object.freeze({ levels: Object.freeze([1.0, 2.9, 3.55]), thick: 0.12, out: 0.07, material: "arcRib" }),
  window: Object.freeze({ sill: 1.35, height: 1.75, inset: 0.3, frame: 0.09, lights: 4, rail: 0.62 }),
  cooler: Object.freeze({ size: Object.freeze([0.82, 0.58, 0.42]), lift: 0.72, every: 2, material: "white", vent: Object.freeze({ material: "sciVent", inset: 0.09, proud: 0.015 }) }),
  // 見 docs/技術規範.md 第 9 節第 227 條「科學館臨路面」（H11：挑簷下垂直水漬、薄鐵皮斜頂、落水管、爬藤）。
  drips: Object.freeze({ every: 0.42, width: span(0.05, 0.26), drop: span(0.3, 1.5), proud: 0.012, material: "sciStain>sciPink" }),
  tins: Object.freeze([
    Object.freeze({ from: -0.9, to: 14.7, y: span(0.72, 1.18), z: span(-1.0, 5.6) }),
    Object.freeze({ from: 27.3, to: 33.4, y: span(2.35, 0.75), z: span(-1.0, 5.6) }),
  ]),
  tin: Object.freeze({ thick: 0.07, lip: 0.16, material: "sciTin", post: 0.09, postEvery: 3.1, postMaterial: "pipe", inset: 0.5 }),
  downpipes: Object.freeze([Object.freeze({ u: 14.55, y: span(0.2, 12.2) }), Object.freeze({ u: 14.85, y: span(3.9, 12.2) }), Object.freeze({ u: 27.45, y: span(0.2, 12.2) })]),
  downpipe: Object.freeze({ radius: 0.075, out: 0.55, material: "pipe" }),
  vines: Object.freeze([
    Object.freeze({ u: span(18.7, 20.0), y: span(0, 10.6) }),
    Object.freeze({ u: span(20.0, 21.4), y: span(3.4, 7.6) }),
    Object.freeze({ u: span(1.0, 3.6), y: span(0, 5.2) }),
    Object.freeze({ u: span(-0.2, 1.2), y: span(0, 7.4) }),
    Object.freeze({ u: span(28.6, 30.6), y: span(0, 4.2) }),
  ]),
  vine: Object.freeze({ cards: "hallVine", thick: 0.12, out: 0.5, view: 90 }),
  attic: Object.freeze({ from: 3, to: 6, rise: 3.7, open: Object.freeze([false, false, true]), roof: Object.freeze({ over: 0.6, out: 1.0, thick: 0.18 }) }),
  wall: "sciPink",
  pierMaterial: "arcPier",
});
