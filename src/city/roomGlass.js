// 單純的玻璃材質（場地建物的窗、門）也看得到實拍房間。見 docs/技術規範.md 第 9 節第 207、210 條。
import { extendShader, injectAfter } from "../shaderInject.js";
import { FACADE_LOOK } from "./facadeLookConfig.js";
import { FACADE_NIGHT } from "./facadeNight.js";
import { ROOM_PANE, ROOM_PHOTO, ROOM_RAY_BODY, ROOM_RAY_HEAD } from "./roomPhoto.js";

const f = (value) => value.toFixed(4);
const { url, day, night, campus, front, venue } = FACADE_LOOK.photo;

const HEAD = `
uniform float uNight;
vec3 glassSeen = vec3(0.0);
float glassBlind = 0.0;
float glassUpright = 0.0;
${ROOM_PHOTO}
${ROOM_PANE}`;

const COLOUR = `{
  vec3 glassWay = normalize(vNormal) * mat3(viewMatrix);
  vec3 glassAt = (-vViewPosition - viewMatrix[3].xyz) * mat3(viewMatrix);
  RoomPane pane = roomPane(vec2(dot(glassAt.xz, normalize(vec2(glassWay.z, -glassWay.x) + vec2(0.00001))), glassAt.y), glassWay);
  glassUpright = step(abs(glassWay.y), 0.5);
  glassSeen = pane.seen * mix(${f(day)}, pane.awake * ${f(night)}, uNight) * glassUpright;
  glassBlind = pane.blind * glassUpright;
  diffuseColor.rgb = roomBlind(diffuseColor.rgb * ${f(campus.level)}, glassBlind * ${f(venue.blind)}, glassAt.y);
}`;

const ROUGH = `roughnessFactor = mix(roughnessFactor, ${f(front.rough)} + 0.6 * glassBlind, glassUpright);`;
const METAL = `metalnessFactor = mix(metalnessFactor, roomMirror(glassBlind) * ${f(venue.mirror)}, glassUpright);`;
const GLOW = "totalEmissiveRadiance += glassSeen;";

export function withRoomPane(material, textures) {
  const rooms = textures.single(url);
  return extendShader(material, "room-glass", (shader) => {
    shader.uniforms.uRooms = { value: rooms };
    shader.uniforms.uNight = FACADE_NIGHT;
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", ROOM_RAY_HEAD), "#include <begin_vertex>", ROOM_RAY_BODY);
    const parts = [["#include <clipping_planes_pars_fragment>", HEAD], ["#include <color_fragment>", COLOUR], ["#include <roughnessmap_fragment>", ROUGH], ["#include <metalnessmap_fragment>", METAL], ["#include <emissivemap_fragment>", GLOW]];
    shader.fragmentShader = parts.reduce((source, [anchor, code]) => injectAfter(source, anchor, code), shader.fragmentShader);
  });
}
