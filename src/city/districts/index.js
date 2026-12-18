import { ACTIVE_CITY, CITY } from "../cityConfig.js";
import asakusa from "./asakusa.js";
import chishang from "./chishang.js";
import dadaocheng from "./dadaocheng.js";
import kamogawa from "./kamogawa.js";
import meilunshan from "./meilunshan.js";
import qijiaochuan from "./qijiaochuan.js";
import strasbourg from "./strasbourg.js";
import yuigahama from "./yuigahama.js";

const STYLES = Object.freeze({ asakusa, chishang, dadaocheng, kamogawa, strasbourg, yuigahama, qijiaochuan, meilunshan });
const NONE = Object.freeze({ districts: Object.freeze([]), pushExtras: () => false });

export const STYLE = STYLES[ACTIVE_CITY] ?? NONE;

function distanceToSegment([x, z], [ax, az], [bx, bz]) {
  const [dx, dz] = [bx - ax, bz - az];
  const share = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - ax - dx * share, z - az - dz * share);
}

function matcher(plan, match) {
  if (match.all) return () => true;
  const segments = plan.roads
    .filter((road) => match.streets.includes(road.name))
    .flatMap((road) => road.line.slice(1).map((point, index) => [road.line[index], point]));
  return (center) => segments.some(([a, b]) => distanceToSegment(center, a, b) <= match.within);
}

export function districtFinder(plan) {
  const tests = STYLE.districts.map((district) => ({ district, test: matcher(plan, district.match) }));
  return (center, source) => tests.find(({ district, test }) => (!district.only || district.only(source)) && test(center))?.district ?? null;
}

export function roofOf(building) {
  if (building.roof?.pitch) return building.roof.pitch;
  const own = building.district?.pitchedRoof;
  if (own !== undefined) return own;
  return CITY.pitchedRoof && building.levels <= CITY.pitchedRoof.maxLevels ? CITY.pitchedRoof : null;
}

export const districtTextures = () => STYLE.districts.flatMap((district) => district.wallTextures ?? []);
