import { beam, box, posed } from "../city/landmarkParts.js";
import { RENYAN } from "./renyanTowerConfig.js";
import { SKIN_KEYS as SKIN } from "./landmarkSkinConfig.js";
import { SIDES, gable, gableRoof, pane, range, slab, spots, triangle } from "./renyanKit.js";

// 規則見 docs/技術規範.md 第 9 節第 175 條「第三輪：端塔」：兩側低、中間高的階梯山牆，正面中央一道紅磚凹槽。
const E = RENYAN.ends;

function massing(wide, deep) {
  const { ledge, eave, shoulder, niche: n } = E;
  const cheek = (wide - n.width) / 2;
  const upper = wide - 2 * shoulder;
  return [
    box(SKIN.cream, [wide, ledge, deep - n.deep], [0, 0, -n.deep - (deep - n.deep) / 2]),
    ...SIDES.map((side) => box(SKIN.cream, [cheek, ledge, n.deep], [side * (n.width + cheek) / 2, 0, -n.deep / 2])),
    box(SKIN.cream, [n.width, ledge - n.top, n.deep], [0, n.top, -n.deep / 2]),
    box(SKIN.cream, [upper, eave - ledge, deep], [0, ledge, -deep / 2]),
  ];
}

function roofs(wide, deep) {
  const { ledge, eave, ridge, shoulder, lean, roof } = E;
  const upper = wide - 2 * shoulder;
  const long = deep + roof.out;
  const mid = (roof.out - deep) / 2;
  const leanTo = SIDES.map((side) => beam(roof.material, [side * (wide / 2 + roof.out), ledge - (lean / shoulder) * roof.out + roof.thick / 2, mid], [side * (upper / 2), ledge + lean + roof.thick / 2, mid], [long, roof.thick]));
  const cheeks = SIDES.map((side) => triangle(SKIN.cream, [[side * wide / 2, ledge], [side * upper / 2, ledge + lean], [side * upper / 2, ledge]], 0));
  return [...leanTo, ...cheeks, gable(SKIN.cream, upper, [eave, ridge], [0, 0]), ...gableRoof(roof, upper, [eave, ridge], [0, 0, -deep])];
}

function niche() {
  const { niche: { width, deep, top, strip, stripOut, window: win }, slits } = E;
  const storeys = range(0, Math.floor(top / RENYAN.floor));
  const long = slits.to - slits.from;
  return [
    slab(SKIN.brick, [width, top, 0.05], [0, 0], -deep),
    ...SIDES.map((side) => box(SKIN.brick, [0.05, top, deep], [side * (width / 2 - 0.02), 0, -deep / 2])),
    slab(SKIN.cream, [strip, top, stripOut], [0, 0], -deep + 0.05),
    ...storeys.flatMap((k) => SIDES.map((side) => pane([win.width, win.height], [side * win.at, k * RENYAN.floor + win.sill], -deep + 0.08))),
    ...SIDES.flatMap((side) => [0, 1].map((half) => pane([slits.width, (long - slits.bar) / 2], [side * (slits.gap + slits.width) / 2, slits.from + (half * (long + slits.bar)) / 2], 0.03))),
  ];
}

export const endFront = (wide, deep) => [...massing(wide, deep), ...roofs(wide, deep), ...niche()];

function smallWindows() {
  const { small: s, ledge } = E;
  const storeys = range(s.from, Math.floor((ledge - s.sill) / RENYAN.floor));
  const row = (y, out) => s.columns.map((x) => pane([s.width, s.height], [x, y], out));
  return { low: storeys.flatMap((k) => row(k * RENYAN.floor + s.sill, 0.03)), high: s.upper.flatMap((y) => row(y, 0.03)) };
}

export function endNorth() {
  const { low, high } = smallWindows();
  return [...low, ...high.map((item) => posed(item, { at: [0, 0, -E.shoulder] }))];
}

export function endSouth(wide, side) {
  const { band: b } = E;
  const inner = -side * (wide - b.width) / 2;
  const outer = side * b.width / 2;
  const { high } = smallWindows();
  return [
    slab(SKIN.podium, [b.width, E.ledge, b.out], [inner, 0]),
    ...spots(b.slots, wide - b.width - 0.8).map((x) => pane([b.slot, b.to - b.from], [outer + x, b.from], 0.03, SKIN.curtain)),
    ...high.map((item) => posed(item, { at: [0, 0, -E.shoulder] })),
  ];
}
