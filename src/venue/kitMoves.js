import { KIT_MOVES } from "./detailConfig.js";

export function movedKit(venueId, kit) {
  const moves = KIT_MOVES[venueId] ?? {};
  return kit.map((item) => (Object.hasOwn(moves, item.kind) ? { ...item, ...moves[item.kind] } : item));
}
