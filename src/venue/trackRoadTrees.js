import { coastRoadPoint } from "./coastLine.js";

const FANS = [[-357.8, 7.3, 0.7], [-347, 7.3, 0.7], [-327.3, 7.3, 0.32], [-320.5, 7.3, 0.32], [-238.1, 7.3, 0.7], [-220.9, 7.3, 0.72]];
const COCONUTS = [[-309.7, 7.3, 1.1], [-299.65, 7.3, 1.2], [-288.1, 7.3, 1.05], [-278.5, 7.3, 1.2], [-269, 7.3, 1.1], [-259, 7.3, 1.15], [-249, 7.3, 1.05], [-229.15, 7.3, 1.1], [-210.5, 7.3, 1.1], [-192, 7.3, 1.1]];

const trackSpot = (axisDeg) => {
  const axis = (axisDeg * Math.PI) / 180;
  const [ux, uz] = [Math.cos(axis), Math.sin(axis)];
  return ([s, d, scale]) => {
    const [x, z] = coastRoadPoint(s, d);
    return Object.freeze([x * ux + z * uz, x * uz - z * ux, scale]);
  };
};

export const trackRoadTrees = (axisDeg) => ({ palms: Object.freeze(FANS.map(trackSpot(axisDeg))), coconuts: Object.freeze(COCONUTS.map(trackSpot(axisDeg))) });
