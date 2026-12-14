import { box } from "../city/landmarkParts.js";
import { DRESS } from "./standDressConfig.js";

export function doorway(x, face, { leaf, frame, width = DRESS.doorway.width, height = DRESS.doorway.height, level = 0 }) {
  const { jamb, proud, leafBack, leaf: thick } = DRESS.doorway;
  const z = face - proud / 2;
  return [
    box(leaf, [width, height, thick], [x, level, face + leafBack]),
    ...[-1, 1].map((side) => box(frame, [jamb, height + jamb, proud + leafBack], [x + side * (width / 2 + jamb / 2), level, z + leafBack / 2])),
    box(frame, [width + 2 * jamb, jamb, proud + leafBack], [x, level + height, z + leafBack / 2]),
  ];
}

export const onWall = (face) => face - DRESS.doorway.leafBack - DRESS.doorway.leaf;

export function downpipe(x, top, face, material) {
  const { size, standoff, shoe } = DRESS.pipe;
  const z = face - standoff - size / 2;
  return [box(material, [size, top, size], [x, 0, z]), box(material, [size, size, shoe], [x, 0, z - shoe / 2 + size / 2])];
}

export function openSpans(from, to, gaps) {
  const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
  const edges = sorted.reduce((spans, [start, end]) => {
    const last = spans[spans.length - 1];
    return [...spans.slice(0, -1), [last[0], Math.max(last[0], start)], [Math.min(to, Math.max(end, last[0])), to]];
  }, [[from, to]]);
  return edges.filter(([start, end]) => end - start > 0.01);
}
