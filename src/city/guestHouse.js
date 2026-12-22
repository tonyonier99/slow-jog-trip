// 規則見 docs/技術規範.md 第 9 節第 196 條「第一招待所」：白牆、褐色窗框、灰瓦四坡頂的平房（主屋東西向＋南側小翼）。
import { GUEST_COLORS as C, GUEST_HOUSE as G } from "./guestHouseConfig.js";
import { box, faceOf, hipRoof, windowOf, worldModel } from "./smallHallParts.js";

const LOOK = Object.freeze({ ...G.window, glass: C.glass, frame: C.frame });
const PROUD = 0.04;

const block = ({ x, z, eave }) => [
  box(x, [G.baseHeight, eave], z, C.wall),
  box([x[0] - PROUD, x[1] + PROUD], [0, G.baseHeight], [z[0] - PROUD, z[1] + PROUD], C.base),
];

const windows = (face, spans) => spans.map((span) => windowOf(face, span, G.window.y, LOOK));

function porch() {
  const face = faceOf("west", G.wing.x[0]);
  const { span, openings, y } = G.porch;
  return { boxes: [face.slab(span, [2.15, 2.3], [0, 0.5], C.edge)], quads: openings.map((opening) => face.pane(opening, y, PROUD + 0.01, C.porch)) };
}

function door() {
  const face = faceOf("north", G.main.z[0]);
  return { boxes: [box(G.step.x, [0, G.step.height], G.step.z, C.step)], quads: [face.pane(G.northDoor, [G.step.height, 2.2], PROUD + 0.01, C.frame)] };
}

// 北側草坪東邊的小棚屋（B30 左側，用途看不出來，推測）。
function shed() {
  const { x, z, height, roof, over, panel } = G.shed;
  return {
    boxes: [box(x, [0, height], z, C.base), box([x[0] - over, x[1] + over], [height, height + roof], [z[0] - over, z[1] + over], C.wall)],
    quads: [faceOf("north", z[0]).pane(panel, [0.6, 1.7], PROUD, C.wall)],
  };
}

export const GUEST_MODELS = Object.freeze([
  worldModel([-144.4, 125], [
    { boxes: [...block(G.main), ...block(G.wing)] },
    hipRoof(G.main, C),
    hipRoof(G.wing, C),
    ...windows(faceOf("west", G.main.x[0]), G.west),
    ...windows(faceOf("north", G.main.z[0]), G.north),
    ...windows(faceOf("east", G.main.x[1]), G.east),
    ...windows(faceOf("south", G.wing.z[1]), G.south),
    porch(),
    door(),
    shed(),
  ]),
]);
