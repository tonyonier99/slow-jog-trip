import { insideRing, openRing, ringCenter } from "../planMath.js";

// 出處見 docs/data-sources.md#kamogawa-zones
const freeze = (ring) => Object.freeze(ring.map((point) => Object.freeze(point)));

export const ZONES = Object.freeze({
  pontocho: freeze([[-106, -232], [-30, -232], [-30, 272], [-106, 272]]),
  gionNorth: freeze([[100, -45], [470, -45], [470, 258], [100, 258]]),
  gionSouth: freeze([[205, 288], [400, 288], [400, 535], [290, 535], [290, 470], [205, 470]]),
});

export const centerOf = (source) => ringCenter(openRing(source.ring));

export function inZone(source, ...rings) {
  const [x, z] = centerOf(source);
  return rings.some((ring) => insideRing(x, z, ring));
}
