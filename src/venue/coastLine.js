const ORIGIN = Object.freeze([231.4, -157.2]);
const ALONG = Object.freeze([0.679, -0.734]);
const INWARD = Object.freeze([-0.734, -0.679]);

const round = (value) => Math.round(value * 100) / 100;

export const coastPoint = (s, o) => Object.freeze([round(ORIGIN[0] + ALONG[0] * s + INWARD[0] * o), round(ORIGIN[1] + ALONG[1] * s + INWARD[1] * o)]);
