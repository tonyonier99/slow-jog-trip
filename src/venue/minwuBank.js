import { metricGrid } from "../city/landmarkParts.js";
import { hash } from "../city/planMath.js";
import { BANK, acrossAt, stationsOf } from "./minwuBankConfig.js";
import { minwuPoint } from "./minwuStreetConfig.js";
import { paintMesh } from "./schoolPaint.js";

const SKIN = Object.freeze({ palette: Object.freeze({ dryBank: 0xf0bd7c }), texture: "grass_004", meters: 2.4, roughness: 1, gain: 1.6 });

const taperAt = (s) => Math.min(1, (s - BANK.s[0]) / 3, (BANK.s[1] - s) / 3);

export function minwuBankMesh(textures) {
  const points = BANK.rows.map((share, row) => stationsOf(BANK.every).map((s, col) => {
    const [x, z] = minwuPoint(s, acrossAt(s, share));
    const lump = row === 0 ? 0 : (hash(row * 97 + col, BANK.salt) - 0.5) * 2 * BANK.lump;
    return [x, row === 0 ? BANK.rise[0] : (BANK.rise[row] + lump) * taperAt(s), z];
  }));
  return paintMesh([metricGrid("dryBank", points, [0, 1, 0])], textures, SKIN);
}
