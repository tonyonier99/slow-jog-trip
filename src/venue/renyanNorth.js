import { box } from "../city/landmarkParts.js";
import { RENYAN } from "./campusLookConfig.js";
import { SKIN_KEYS as SKIN } from "./landmarkSkinConfig.js";
import { RENYAN_FRONT } from "./renyanFrontConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 175 條。
const N = RENYAN_FRONT.north;
const range = (count) => Array.from({ length: count }, (_, index) => index);

function bayCentres(reach) {
  const count = Math.max(1, Math.round((2 * reach) / N.bay));
  const pitch = (2 * reach) / count;
  return { pitch, centres: range(count).map((index) => -reach + (index + 0.5) * pitch) };
}

function glassBay(x, face) {
  const tall = N.head - N.sill;
  const back = face + N.glassBack;
  const out = face + N.proud;
  return [
    box(SKIN.curtain, [N.glass, tall, N.mullion], [x, N.sill, back]),
    box(N.frame, [N.mullion, tall, N.mullion * 2], [x, N.sill, back + N.mullion]),
    ...N.transoms.map((share) => box(N.frame, [N.glass, N.mullion, N.mullion * 2], [x, N.sill + share * tall, back + N.mullion])),
    ...louver(x, out),
  ];
}

function louver(x, out) {
  const { slats, depth, thick, rise, reach, material } = N.louver;
  return range(slats).map((index) => box(material, [N.glass, thick, depth], [x, N.head + index * rise, out + depth / 2 + (index * (reach - depth)) / Math.max(1, slats - 1)]));
}

function grilles(x, face, pitch) {
  const { perBay, width, height, from, bars, bar, recess, material } = N.grilles;
  const out = face + N.proud;
  return range(perBay).flatMap((slot) => {
    const cx = x + ((slot + 0.5) / perBay - 0.5) * (pitch * 0.8);
    return [
      box(recess, [width, height, N.mullion], [cx, from, out]),
      ...range(bars).map((index) => box(material, [bar, height, bar], [cx - width / 2 + ((index + 0.5) * width) / bars, from, out + N.mullion])),
      box(material, [width, bar, bar], [cx, from + height / 2, out + N.mullion]),
    ];
  });
}

export function renyanNorth(fit, zones) {
  const reach = zones.red[1];
  const face = fit.depth / 2 + RENYAN.proud;
  const top = RENYAN.base * RENYAN.floor;
  const { pitch, centres } = bayCentres(reach);
  const pier = pitch - N.glass;
  const piers = range(centres.length + 1).map((index) => box(N.granite, [index === 0 || index === centres.length ? pier / 2 : pier, top, N.proud], [-reach + index * pitch + (index === 0 ? pier / 4 : index === centres.length ? -pier / 4 : 0), 0, face + N.proud / 2]));
  return [
    ...piers,
    box(N.granite, [2 * reach, N.sill, N.proud], [0, 0, face + N.proud / 2]),
    box(N.granite, [2 * reach, top - N.head, N.proud], [0, N.head, face + N.proud / 2]),
    ...centres.flatMap((x) => [...glassBay(x, face), ...grilles(x, face, pitch)]),
  ];
}
