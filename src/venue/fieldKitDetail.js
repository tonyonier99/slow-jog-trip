import * as THREE from "three";
import { beam, box, piece, posed, post } from "../city/landmarkParts.js";
import { KIT_DETAIL } from "./fieldWearConfig.js";
import { PROPS } from "./detailConfig.js";
import { FENCE, FENCE_LOOK, KIT } from "./venueKitConfig.js";
import { paintKey, wireKey } from "./venueMaterials.js";
import { QUALITY } from "../quality.js";

const FINE = QUALITY.id !== "low";
const fine = (pieces) => (FINE ? pieces : []);

// 出處：docs/技術規範.md 第 9 節第 38 條（欄架、垃圾桶、水龍頭、圍網）。
const SIDES = Object.freeze([-1, 1]);
const spread = (count, length) => Array.from({ length: count }, (_, index) => -length / 2 + (length * index) / (count - 1));

export function hurdle() {
  const { width, height, foot, footBack, tube, board, stripes } = KIT.hurdle;
  const { weight, weightAt, cap, inner, innerTube, knot, knotAt, brace } = KIT_DETAIL.hurdle;
  const lower = height * inner;
  const share = width / stripes;
  return [
    ...SIDES.flatMap((side) => {
      const x = (side * width) / 2;
      return [
        box("steel", [tube * 2, tube * 2, foot], [x, 0, foot / 2 - footBack]),
        ...fine([box("hurdleBlack", cap, [x, 0, foot - footBack]), box("hurdleBlack", cap, [x, 0, -footBack])]),
        box("hurdleBlack", weight, [x, tube * 2, foot * weightAt]),
        box("steel", [tube * 2, lower, tube * 2], [x, 0, 0]),
        box("white", [innerTube * 2, height - lower, innerTube * 2], [x, lower, 0]),
        ...fine([post("hurdleBlack", knot[1], knot[0], [x + side * tube, height * knotAt, 0], 8)]),
      ];
    }),
    beam("steel", [-width / 2, brace * 4, 0], [width / 2, brace * 4, 0], [brace, brace]),
    ...Array.from({ length: stripes }, (_, index) => box(index % 2 === 0 ? "white" : "hurdleBlack", [share, board[0], board[1]], [-width / 2 + share * (index + 0.5), height - board[0], 0])),
  ];
}

export function bin() {
  const { radius, height, lid, color, lidColor, taper } = PROPS.bin;
  const { ribs, rib, lip, slot, bag, base } = KIT_DETAIL.bin;
  const body = height - lid;
  const ribAt = (index) => (index / ribs) * Math.PI * 2;
  const mid = radius * (taper[0] + 1) / 2;
  return [
    post(paintKey(color), radius * taper[0], body, [0, 0, 0], 16, radius),
    post(paintKey(lidColor), radius * taper[0] + base[0], base[1], [0, 0, 0], 16),
    ...fine(Array.from({ length: ribs }, (_, index) => posed(box(paintKey(color), [rib[0], body * 0.8, rib[1]], [0, body * 0.1, 0]), { yaw: ribAt(index), at: [mid * Math.sin(ribAt(index)), 0, mid * Math.cos(ribAt(index))] }))),
    post("hurdleBlack", radius + bag[0], bag[1], [0, body - bag[1], 0], 16),
    post(paintKey(color), radius + lip[0], lip[1], [0, body - lip[1], 0], 16),
    post(paintKey(lidColor), radius * taper[1], lid, [0, body, 0], 16, radius * taper[2]),
    box("hurdleBlack", slot, [0, height - slot[1] / 2, radius * 0.25]),
  ];
}

export function fountain() {
  const { post: body, basin, wall, depth, drain, pipe, riser, reach, drop, handle, sides } = KIT_DETAIL.tap;
  const top = body[1];
  const rimTop = top + depth;
  const back = -basin[2] / 2 + wall;
  return [
    box("concrete", body, [0, 0, -basin[2] / 2 + body[2] / 2]),
    box("steel", [basin[0], basin[1], basin[2]], [0, top - basin[1], 0]),
    ...SIDES.map((side) => box("steel", [wall, depth, basin[2]], [(side * (basin[0] - wall)) / 2, top, 0])),
    ...SIDES.map((side) => box("steel", [basin[0], depth, wall], [0, top, (side * (basin[2] - wall)) / 2])),
    post("hurdleBlack", drain, 0.004, [0, top, 0], sides),
    post("steel", pipe, riser, [0, rimTop, back], sides),
    beam("steel", [0, rimTop + riser, back], [0, rimTop + riser, back + reach], [pipe * 2, pipe * 2]),
    post("steel", pipe, drop, [0, rimTop + riser - drop, back + reach], sides),
    box("steel", [handle[0], handle[1], handle[1]], [0, rimTop + riser + pipe, back + reach * 0.4]),
    box("steel", [handle[1], handle[1], handle[0]], [0, rimTop + riser + pipe, back + reach * 0.4]),
  ];
}

function saggingNet(length, height, base) {
  const { spanSegments, sag, bottomDrop } = KIT_DETAIL.fence;
  const spans = Math.max(1, Math.round(length / FENCE.postEvery));
  const geometry = new THREE.PlaneGeometry(length, height, spans * spanSegments, 2);
  const position = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  for (let index = 0; index < position.count; index += 1) {
    const [x, y] = [position.getX(index), position.getY(index)];
    const inSpan = Math.sin(Math.PI * (((x + length / 2) / (length / spans)) % 1));
    const low = 1 - (y + height / 2) / height;
    position.setXYZ(index, x, y - bottomDrop * inSpan * low, -sag * inSpan * (0.35 + 0.65 * low));
    uv.setXY(index, (x + length / 2), y + height / 2);
  }
  geometry.computeVertexNormals();
  return geometry.translate(0, base + height / 2, 0);
}

export function fence(item) {
  if (!Object.hasOwn(FENCE_LOOK, item.color)) throw new Error(`圍網顏色 ${item.color.toString(16)} 沒有對應的外觀（FENCE_LOOK）`);
  const look = FENCE_LOOK[item.color];
  const { rail, cloth, curbWidth } = FENCE_LOOK;
  const { ties, tie, footing, cap, tension, sides } = KIT_DETAIL.fence;
  const [length, base, height, steel] = [item.length, look.curb, item.height, look.steel ?? "steel"];
  const xs = spread(Math.max(2, Math.round(length / FENCE.postEvery) + 1), length);
  return [
    piece(wireKey(look.wire), saggingNet(length, height, base)),
    ...(look.windscreen > 0 ? [box(paintKey(look.cloth), [length, look.windscreen, cloth], [0, base, cloth])] : []),
    ...(base > 0 ? [box("concrete", [length, base, curbWidth], [0, 0, 0])] : []),
    ...xs.flatMap((x) => [
      post(steel, FENCE.post, base + height, [x, 0, 0], sides),
      ...fine([
        ...(base > 0 ? [] : [post("concrete", footing[0], footing[1], [x, 0, 0], sides)]),
        post(steel, cap[0], cap[1], [x, base + height, 0], sides, cap[0] * 0.6),
        ...ties.filter((y) => y < height).map((y) => box("hurdleBlack", tie, [x, base + y, -FENCE.post])),
      ]),
    ]),
    ...[base + height - rail, base + rail].map((y) => box(steel, [length, rail, rail], [0, y, 0])),
    beam(steel, [-length / 2, base + tension * 4, -tension], [length / 2, base + tension * 4, -tension], [tension, tension]),
  ];
}
