import { beam, box, posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { archFill, faceBox } from "./schoolFaces.js";
import { CORRIDOR, PERGOLA, PLAZA_LAMP } from "./coastPergolaConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 171 條「第三輪：藤架與廣場」。
const LOW = QUALITY.id === "low";

function frameOf({ from, to }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const dir = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const inside = [-dir[1], dir[0]];
  return { length, inside, yaw: Math.atan2(-dir[1], dir[0]), at: (along, offset, y) => [from[0] + dir[0] * along + inside[0] * offset, y, from[1] + dir[1] * along + inside[1] * offset] };
}

function marks(length, step) {
  const count = Math.max(1, Math.round(length / step));
  return Array.from({ length: count + 1 }, (_, index) => (length * index) / count);
}

export const pergolaPosts = (spec) => {
  const frame = frameOf(spec);
  return marks(frame.length, PERGOLA.postEvery).flatMap((along) => [0, PERGOLA.depth].map((offset) => frame.at(along, offset, 0)));
};

function woodPieces(frame, spots) {
  const { depth, height, post: thick, wood, rail, top, rafter } = PERGOLA;
  const run = (offset, y, size) => beam(wood, frame.at(-0.3, offset, y), frame.at(frame.length + 0.3, offset, y), size);
  const across = marks(frame.length, LOW ? rafter.every * 3 : rafter.every);
  return [
    ...spots.map((at) => posed(box(wood, [thick, height, thick], [0, 0, 0]), { yaw: frame.yaw, at })),
    ...[0, depth].flatMap((offset) => [run(offset, rail.y, rail.size), run(offset, height, top.size)]),
    ...across.map((along) => beam(wood, frame.at(along, -rafter.over, height + top.size[1]), frame.at(along, depth + rafter.over, height + top.size[1]), rafter.size)),
  ];
}

// 藤蔓用既有的葉叢卡片（leafCards.js），頂上一層、兩側往下垂。
export function pergolaVineRun({ from, to }) {
  const { depth, vines } = PERGOLA;
  const frame = frameOf({ from, to });
  const end = (along) => frame.at(along, depth / 2, 0);
  return { cards: vines.style, line: [end(0), end(frame.length)].map(([x, , z]) => [x, z]), box: vines.box };
}

// 流暢版沒有葉叢卡片，改一條綠色薄墊加垂邊。
function lowVines(frame) {
  const { depth, vines } = PERGOLA;
  const { lift, height, width } = vines.box;
  const run = (offset, y, size) => beam("vine", frame.at(0, offset, y), frame.at(frame.length, offset, y), size);
  return [run(depth / 2, lift + height / 2, [width, height]), run(-0.3, lift - 0.25, [0.12, 0.6])];
}

export function pergolaPieces(spec) {
  const frame = frameOf(spec);
  return [...woodPieces(frame, pergolaPosts(spec)), ...(LOW ? lowVines(frame) : [])];
}

export function plazaLampPieces([x, z]) {
  const { height, radius, foot, head, material } = PLAZA_LAMP;
  return [
    post(material, foot[0], foot[1], [x, 0, z], LOW ? 5 : 8, radius * 1.4),
    post(material, radius, height, [x, 0, z], LOW ? 4 : 6, radius * 0.8),
    post("lampGlass", head[0] * 0.45, head[1], [x, height, z], LOW ? 4 : 6, head[0] * 0.62),
    post(material, head[0] * 0.75, 0.12, [x, height + head[1], z], LOW ? 4 : 6, 0.03),
  ];
}

// 藤架後方的白色拱廊：前排拱、平頂、實心後牆。
export function corridorPieces(spec) {
  const frame = frameOf(spec);
  const { depth, height, bay, pier, thick, crown, segments, lowSegments, roof, back, material } = CORRIDOR;
  const face = { axis: "z", at: 0, sign: -1 };
  const posts = marks(frame.length, bay);
  const local = [
    ...posts.map((u) => faceBox(material, face, [u - pier / 2, u + pier / 2], [0, crown], [-thick, 0])),
    ...posts.slice(1).flatMap((u, index) => archFill(material, face, [posts[index] + pier / 2, u - pier / 2], crown, LOW ? lowSegments : segments, [-thick, 0])),
    faceBox(material, face, [-pier / 2, frame.length + pier / 2], [crown, height], [-thick, 0]),
    box(roof.material, [frame.length + roof.out * 2, roof.thick, depth + roof.out * 2], [frame.length / 2, height, depth / 2]),
    box(back.material, [frame.length, back.height, 0.2], [frame.length / 2, 0, depth]),
  ];
  return local.map((item) => posed(item, { yaw: frame.yaw, at: [spec.from[0], 0, spec.from[1]] }));
}

export const corridorSolid = ({ from, to }) => {
  const frame = frameOf({ from, to });
  return [[0, 0], [frame.length, 0], [frame.length, CORRIDOR.depth], [0, CORRIDOR.depth]].map(([along, offset]) => frame.at(along, offset, 0)).map(([x, , z]) => [x, z]);
};
