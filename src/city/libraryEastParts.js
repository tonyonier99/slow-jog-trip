import { LIB_EAST } from "./libraryEastConfig.js";

export const pair = (a, b) => Object.freeze([a, b]);
export const box = (span, y, out, color) => ({ kind: "panel", near: LIB_EAST.near, span, y, out, color, fixed: true });
export const quads = (items) => ({ kind: "quads", near: LIB_EAST.near, span: pair(0, 0), quads: items, fixed: true });
export const flatQuads = (items) => ({ ...quads(items), flat: true });
export const colsFor = ([s0, s1], every) => Math.max(1, Math.round((s1 - s0) / every));
