const f = Object.freeze;

export const DOLL = f({
  list: "doll.json",
  body: "doll_body_",
  face: "doll_face_",
  tops: "doll_top_",
  lows: "doll_low_",
  masks: f({ top: "masks/top_", low: "masks/low_" }),
  low: "low",
  lowMark: "wearLow",
  neck: "neck",
  head: "head",
  looks: f(["casual", "sport", "business", "party"]),
  easeBelow: 0.04,
  followed: 3,
  waistReach: 0.25,
  lowShare: 0.6,
  leastLows: 2,
  costs: f({ same: 1000, fresh: 100 }),
  wearers: 2,
  faces: f({ m: 5, f: 5 }),
});
