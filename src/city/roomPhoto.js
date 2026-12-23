// 窗與店面裡的實拍房間：盒狀房間求交點，再到半全景圖集取色。見 docs/技術規範.md 第 9 節第 207 條。
import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { FACADE_LOOK } from "./facadeLookConfig.js";

const { photo: P } = FACADE_LOOK;
const f = (value) => value.toFixed(4);

export const ROOM_CELLS = Object.freeze({ homes: Object.freeze(Array.from({ length: P.homes.count }, (_, cell) => cell)), shops: Object.freeze(P.shops.picks.map((cell) => P.homes.count + cell)) });

export const ROOM_RAY_HEAD = "varying vec3 vRoomRay;";

export const ROOM_RAY_BODY = `
{
  vec3 roomNormal = normalize(mat3(modelMatrix) * objectNormal);
  vec3 roomAcross = vec3(roomNormal.z, 0.0, -roomNormal.x);
  vec3 roomSight = (modelMatrix * vec4(transformed, 1.0)).xyz - cameraPosition;
  vRoomRay = vec3(dot(roomSight, roomAcross), roomSight.y, -dot(roomSight, roomNormal));
}`;

const sheetOf = ({ columns, lines, band, pixels }) => `RoomSheet(${f(columns)}, ${f(lines)}, ${f(band[0])}, ${f(band[1])}, ${f(pixels)})`;

export const ROOM_PHOTO = `
uniform sampler2D uRooms;
varying vec3 vRoomRay;
const float ROOM_SHOPS[${ROOM_CELLS.shops.length}] = float[${ROOM_CELLS.shops.length}](${ROOM_CELLS.shops.map(f).join(", ")});
struct RoomSheet { float columns; float lines; float top; float base; float pixels; };
vec3 roomExit(vec3 origin, vec3 ray, vec3 lo, vec3 hi) {
  vec3 safe = mix(vec3(0.0001), ray, step(0.0001, abs(ray)));
  vec3 reach = (mix(lo, hi, step(0.0, safe)) - origin) / safe;
  return origin + safe * min(min(reach.x, reach.y), reach.z);
}
vec3 roomSample(vec3 look, float cell, float turned, float grain, float least) {
  look.x *= turned;
  bool shop = cell > ${f(P.homes.count - 0.5)};
  RoomSheet sheet = ${sheetOf(P.homes)};
  if (shop) sheet = ${sheetOf(P.shops)};
  float spot = shop ? cell - ${f(P.homes.count)} : cell;
  float across = clamp(atan(look.x, max(look.z, 0.0)) / 3.14159 + 0.5, 0.005, 0.995);
  float rise = degrees(atan(look.y, length(look.xz)));
  float upward = clamp((rise - ${f(P.pitch[0])}) / ${f(P.pitch[1] - P.pitch[0])}, 0.005, 0.995);
  vec2 size = vec2(1.0 / sheet.columns, (sheet.top - sheet.base) / sheet.lines);
  vec2 corner = vec2(mod(spot, sheet.columns) * size.x, sheet.top - (floor(spot / sheet.columns) + 1.0) * size.y);
  float lod = clamp(log2(max(grain * sheet.pixels / 3.14159, 1.0)), least, ${f(P.blurriest)});
  return textureLod(uRooms, corner + vec2(across, upward) * size, lod).rgb;
}
vec3 roomPhoto(vec3 from, vec3 lo, vec3 hi, float cell, float turned) {
  vec3 hit = roomExit(from, vRoomRay, lo, hi);
  vec3 centre = vec3(0.5 * (lo.x + hi.x), lo.y + ${f(P.eye)}, hi.z * ${f(P.centre)});
  float spread = length(fwidth(normalize(vRoomRay))) * 0.6 * (length(vRoomRay) + distance(hit, from));
  float wall = min(min(hit.x - lo.x, hi.x - hit.x), hi.z - hit.z);
  float inner = smoothstep(0.0, ${f(P.ground.edge)}, wall);
  bool low = hit.y < lo.y + 0.01;
  float least = low ? ${f(P.ground.lod)} * inner : hit.y > hi.y - 0.01 ? ${f(P.ground.ceiling)} * inner : 0.0;
  vec3 seen = roomSample(hit - centre, cell, turned, spread / max(length(hit - centre), 0.4), least);
  if (low) {
    vec3 up = vec3(vRoomRay.x, -vRoomRay.y, vRoomRay.z);
    vec3 back = roomExit(hit + vec3(0.0, 0.01, 0.0), up, lo, hi);
    vec3 shine = roomSample(back - centre, cell, turned, 0.0, ${f(P.ground.mirrorLod)});
    vec2 joint = abs(fract(hit.xz / ${f(P.ground.tile)}) - 0.5) * ${f(P.ground.tile)};
    float line = smoothstep(${f(P.ground.tile / 2 - P.ground.joint)} - spread, ${f(P.ground.tile / 2)}, max(joint.x, joint.y));
    seen = mix(seen, shine, ${f(P.ground.mirror)} * inner) * mix(1.0, ${f(P.ground.jointShade)}, line * inner / (1.0 + spread * 60.0));
  }
  return seen;
}
`;

const { campus: C } = P;
const BLIND_TONE = `vec3(${new THREE.Color(C.blindTone).toArray().map(f).join(", ")})`;

// 校舍玻璃：沒有開間資料的玻璃，用沿牆公尺數與高度切成一間一間；blind 是拉下來的窗簾。見第 207 條「校舍玻璃」。
export const ROOM_PANE = `
struct RoomPane { vec3 seen; float blind; float awake; float seed; };
float roomHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
RoomPane roomPane(vec2 at, vec3 face) {
  vec2 size = vec2(${f(C.wide)}, ${f(CITY.levelHeight)});
  vec2 id = floor(at / size);
  float seed = roomHash(id + floor(face.xz * 3.0 + 0.5) * 17.0);
  vec3 from = vec3(at - id * size, 0.0);
  float drop = step(roomHash(vec2(seed, 3.0)), ${f(C.blind)}) * mix(${f(C.drop[0])}, ${f(C.drop[1])}, roomHash(vec2(seed, 5.0)));
  float blind = step(size.y * (1.0 - drop), from.y);
  float cell = floor(roomHash(vec2(seed, 7.0)) * ${f(P.homes.count)});
  vec3 seen = roomPhoto(from, vec3(0.0), vec3(size, ${f(C.depth)}), cell, seed < 0.5 ? -1.0 : 1.0) * ${f(C.see)} * (1.0 - blind);
  return RoomPane(seen, blind, step(roomHash(vec2(seed, 9.0)), ${f(C.awake)}), seed);
}
vec3 roomBlind(vec3 tone, float blind, float rise) { return mix(tone, ${BLIND_TONE} * (0.55 + 0.1 * sin(rise * 90.0)), blind); }
float roomMirror(float blind) { return ${f(C.mirror)} * (1.0 - 0.8 * blind); }
`;
