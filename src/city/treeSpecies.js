import { ACTIVE_CITY } from "./cityConfig.js";
import { hash } from "./planMath.js";

const SALT = 71;
const at = (x, z) => Object.freeze([x, z]);
const rule = (values) => Object.freeze({ share: 1, size: 1, squash: 1, ...values });

const SPECIES = Object.freeze({
  meilun: Object.freeze([
    rule({ at: at(119, -310), radius: 46, from: "canopy", to: "banyan", share: 0.7, size: 0.72, squash: 0.85 }),
    rule({ at: at(66, -250), radius: 22, from: "canopy", to: "banyan", share: 0.6, size: 0.72, squash: 0.85 }),
    rule({ at: at(-20.3, -89), radius: 5, from: "banyan", to: "spread", size: 1.25, squash: 0.95 }),
    rule({ at: at(-68.3, -37.6), radius: 1, from: "spread", to: "spread", size: 1.3, squash: 0.72 }),
  ]),
});

const RULES = SPECIES[ACTIVE_CITY] ?? Object.freeze([]);

export function respecied(item) {
  const found = RULES.find((entry) => item.look?.kit === entry.from && Math.hypot(item.x - entry.at[0], item.z - entry.at[1]) <= entry.radius);
  if (!found || hash(Math.round(item.x * 10 + item.z * 7), SALT) >= found.share) return item;
  return { ...item, scale: item.scale * found.size, squash: (item.squash ?? 1) * found.squash, look: { ...item.look, kit: found.to } };
}
