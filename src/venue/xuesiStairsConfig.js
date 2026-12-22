// 規則見 docs/技術規範.md 第 9 節第 181 條（學思樓東面大台階專屬建模：位置照 OpenStreetMap「學思樓室外梯」外框，級數與高度照 B19 反推）。
const at = (x, z) => Object.freeze([x, z]);
const pair = (a, b) => Object.freeze([a, b]);

export const XUESI_STAIRS = Object.freeze({
  view: 160,
  centre: at(-232, -50.5),
  foot: -226.5,
  top: -234.0,
  back: -238.6,
  north: -59.5,
  south: -41.6,
  rise: 2.8,
  wedge: 0.346,
  seats: Object.freeze({ count: 8, split: pair(-54.0, -54.0) }),
  steps: Object.freeze({ perSeat: 2 }),
  board: Object.freeze({ thick: 0.04, depth: 0.3, over: 0.03 }),
  cap: Object.freeze({ thick: 0.06 }),
  looks: Object.freeze({ step: "xuesiStep", seat: "xuesiSeat", cap: "boardFace" }),
  padSplit: -54.0,
  edgeFrom: -228.5,
  edgeOut: 0.3,
  seam: 0.05,
});
