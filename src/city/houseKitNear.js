// 規則見 docs/技術規範.md 第 9 節第 210 條（近看的牆面與鋪面）：零件網格的粉刷、水泥、磁磚格近看換成跟牆面材質同一套分割與顆粒。
import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { FINISH_HEAD, finishBody } from "./campusFinishes.js";
import { KIT_LOOK } from "./houseKitConfig.js";
import { glazed } from "./nearSurface.js";
import { METAL_HEAD, metalKit } from "./metalScan.js";
import { NEAR } from "./nearSurfaceConfig.js";

const f = (value) => Number(value).toFixed(5);
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const { minerals, tiled } = KIT_LOOK;
const isTile = (rects, name) => `distance(vKitTile.xy, vec2(${rects[name].map(f).join(", ")})) < 0.001`;
const anyOf = (rects, names) => names.map((name) => isTile(rects, name)).join(" || ");

// CITY.hallModelLifts 的磁磚分割只拿格子大小，顏色照零件原本的。
const fromLift = ({ tones, tile }) => Object.freeze({ kind: "tile", colors: tones, streak: 0, ...tile });
const finishes = Object.freeze([...(CITY.campusFinishes ?? []).filter(({ kind }) => kind !== "plain"), ...(CITY.hallModelLifts ?? []).filter(({ tile }) => tile && !tile.bold).map(fromLift)]);

const tileLook = (rects, tiles) => (name) => {
  const { color, grout, size, joint, offset, tone } = tiled[name];
  return `if (${isTile(rects, name)}) {
    vec2 kitAt = vMapUv * ${f(tiles[name].meters)};
    nearUv = kitAt;
    nearShare = 1.0;
    diffuseColor.rgb = finTiles(${v3(color)} * vColor.rgb, kitAt, vec2(${size.map(f).join(", ")}), ${f(joint)}, ${f(grout)}, ${f(tone)}, ${f(offset)});
    ${glazed(size, joint, offset, "kitAt")}
  }`;
};

export const KIT_NEAR_HEAD = NEAR.on ? `${FINISH_HEAD}\n${METAL_HEAD}` : "";

export function kitNearBody(tiles) {
  const rects = Object.fromEntries(Object.entries(tiles).map(([name, { rect }]) => [name, rect.slice(0, 2)]));
  return `
float kitFlat = 0.0;
bool kitMineral = ${anyOf(rects, minerals)};
${finishBody(finishes, { gate: "kitMineral", at: "nearWorld()", way: "nearFacing(vNormal)" })}
nearShare = kitMineral ? 1.0 : 0.0;
${Object.keys(tiled).map(tileLook(rects, tiles)).join("\n")}${metalKit((name) => isTile(rects, name), tiles)}
kitFlat = kitMineral ? max(${f(1 - NEAR.coarse)}, nearSheenShare) : nearSheenShare;
`;
}
