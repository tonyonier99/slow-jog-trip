import * as THREE from "three";
import { frameOf, pushBox, pushSolidBox } from "../detailBuffers.js";
import { HOUSE_DRESS as D } from "../qijiaochuanLook.js";
import { hash } from "../planMath.js";
import { pushSlope } from "./dadaocheng_shapes.js";
import { PALETTE, frontEdges, pick } from "./chishang_parts.js";

const AWNING = Object.freeze({ share: 0.7, top: 3.25, drop: 0.3, reach: 1.3, inset: 0.25, minFront: 4, arm: 0.05, armStep: 2.6, salts: Object.freeze({ show: 901, color: 902 }) });

function pushArms(buffers, frame, [from, to], { top, drop, reach, arm, armStep }) {
  const count = Math.max(2, Math.round((to - from) / armStep) + 1);
  for (let index = 0; index < count; index += 1) {
    const s = from + ((to - from - arm) * index) / (count - 1);
    pushBox(buffers, frame, [s, s + arm], [top - drop - arm, top - drop], [0, reach], PALETTE.steel);
  }
}

export function pushFrontAwning(buffers, building) {
  if (building.levels < 2 || hash(building.index, AWNING.salts.show) > AWNING.share) return;
  const [front] = frontEdges(building);
  if (front.length < AWNING.minFront) return;
  const frame = frameOf(front);
  const span = [AWNING.inset, front.length - AWNING.inset];
  const { top, drop, reach } = AWNING;
  pushSlope(buffers, frame, span, [0.02, top], [reach, top - drop], pick(PALETTE.tinRoofs, building.index, AWNING.salts.color));
  pushArms(buffers, frame, span, AWNING);
}

const tone = (list, index, salt) => new THREE.Color(list[Math.floor(hash(index, salt) * list.length)]);
const PLATE = new THREE.Color(D.plate.color);

function pushPots(buffers, frame, index, length) {
  const { pots, salts } = D;
  if (hash(index, salts.pots) > pots.share) return;
  const count = 1 + Math.floor(hash(index, salts.potCount) * pots.most);
  for (let pot = 0; pot < count; pot += 1) {
    const s = pots.from + pot * pots.gap;
    if (s + pots.size > length) return;
    const t = [pots.back, pots.back + pots.size];
    const crown = pots.crown[0] + hash(index * 5 + pot, salts.leaf) * (pots.crown[1] - pots.crown[0]);
    pushSolidBox(buffers, frame, [s, s + pots.size], [0, pots.size], t, tone(pots.pot, index * 3 + pot, salts.potColor));
    pushSolidBox(buffers, frame, [s - 0.04, s + pots.size + 0.04], [pots.size, pots.size + crown], [t[0] - 0.04, t[1] + 0.04], tone(pots.leaf, index * 7 + pot, salts.leaf));
  }
}

export function pushHouseDress(buffers, building) {
  const [front] = frontEdges(building);
  if (!front || front.length < D.mailbox.at + 1) return;
  const frame = frameOf(front);
  const { plate, mailbox, salts } = D;
  pushBox(buffers, frame, [plate.at, plate.at + plate.size[0]], [plate.lift, plate.lift + plate.size[1]], [0, plate.proud], PLATE);
  if (hash(building.index, salts.mail) < mailbox.share) {
    const [wide, tall, deep] = mailbox.size;
    pushSolidBox(buffers, frame, [mailbox.at, mailbox.at + wide], [mailbox.lift, mailbox.lift + tall], [0, deep], tone(mailbox.colors, building.index, salts.mailColor));
  }
  pushPots(buffers, frame, building.index, front.length);
}
