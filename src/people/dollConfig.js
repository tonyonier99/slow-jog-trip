const f = Object.freeze;

export const DOLL = f({
  list: "doll.json",
  body: "doll_body_",
  face: "doll_face_",
  neck: "neck",
  head: "head",
  looks: f(["casual", "sport", "business", "party"]),
  wearers: 2,
  faces: f({ m: 5, f: 5 }),
});
