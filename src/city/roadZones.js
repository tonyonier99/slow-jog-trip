import { CITY } from "./cityConfig.js";

const f = (value) => value.toFixed(4);
const pair = (values) => `vec2(${values.map(f).join(", ")})`;

const block = ({ at, along, side, reach, across, fade }, act) => `
  {
    vec2 zoneAt = wp - ${pair(at)};
    float s = dot(zoneAt, ${pair(along)});
    float t = dot(zoneAt, ${pair(side)});
    float zone = smoothstep(${f(reach[0])}, ${f(reach[0] + fade)}, s) * (1.0 - smoothstep(${f(reach[1] - fade)}, ${f(reach[1])}, s)) * step(${f(across[0])}, t) * step(t, ${f(across[1])});
    ${act}
  }`;
const each = (act) => (CITY.roadZones ?? []).map((zone) => block(zone, act(zone))).join("");

const calmed = ({ tone }) => `near *= 1.0 - zone;
    diffuseColor.rgb *= mix(vec3(1.0), vec3(${tone.map(f).join(", ")}), zone);`;
export const ZONE_TONE = each(calmed);
const SHRINK = 4;
const NO_PATCH = `size -= ${f(SHRINK)} * step(0.5, zone);`;
export const zoneWear = (scanned) => each((zone) => (scanned ? NO_PATCH : `${NO_PATCH}\n    ${calmed(zone)}`));
