const f = Object.freeze;
const list = (...items) => f(items);

const PART = "[a-z0-9_]{1,40}";
export const LOOK_CODE = new RegExp(`^${PART}(~${PART})?(\\.[a-z]{3,8}\\d{1,2}){0,3}$`);

export const CLOSET = f({
  key: "outfit",
  wholes: list("local", "swim"),
  genders: list(f({ id: "m", label: "男生" }), f({ id: "f", label: "女生" })),
  tabs: list(f({ id: "face", label: "臉和髮型" }), f({ id: "clothes", label: "衣服" }), f({ id: "gear", label: "配件" })),
  faceThumb: "thumbs/face_",
  bodyThumb: "thumbs/",
});

export const GEAR = f({
  hat: f({ label: "帽子", sayNone: "不戴", items: f({ cap: "棒球帽", bucket: "漁夫帽" }) }),
  eyes: f({ label: "眼鏡", sayNone: "不戴", items: f({ glasses: "眼鏡" }) }),
  bag: f({ label: "背包", sayNone: "不背", items: f({ pack: "後背包" }) }),
});

export const FIRST_ODDS = f({ hat: 0.4, eyes: 0.25, bag: 0.12 });

export const PORTRAIT = f({
  shots: f({
    face: f({ height: 1.52, span: 0.95, wide: 0.75 }),
    clothes: f({ height: 0.92, span: 2.15, wide: 1.1 }),
    gear: f({ height: 1.28, span: 1.35, wide: 0.95 }),
  }),
  turn: 0.45,
  dragTurn: 0.01,
  easePerSecond: 6,
  sideShare: 0.7,
  clear: 4.5,
  steps: 9,
  tries: 12,
  sunSide: 0.6,
});
