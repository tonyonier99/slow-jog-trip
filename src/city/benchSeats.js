import { ACTIVE_CITY } from "./cityConfig.js";
import { CAMPUS_GATES } from "../venue/campusGateConfig.js";
import { plainBenches } from "../venue/lotDetail.js";

export const benchSeats = (plan) => [
  ...plainBenches(plan),
  ...(CAMPUS_GATES[ACTIVE_CITY]?.sites ?? []).flatMap((site) => site.benches ?? []),
].map(({ at, yaw }) => Object.freeze({ x: at[0], z: at[1], yaw }));
