// CITY.roadJunctions 的 patch：路口把疊在一起的幾條路面換成一整塊（形狀＝那幾條路在 radius 公尺內的聯集），路緣與磨損讀同一套 aAcross，不再看到一條路的路緣橫過另一條路面。規則見 docs/技術規範.md 第 9 節第 98 條；沒設定 patch 的地點不會呼叫。
import { segmentsOf } from "./planMath.js";

export function reading(road, [x, z]) {
  const segments = segmentsOf(road.line);
  return segments.reduce((best, [[ax, az], [bx, bz]], index) => {
    const [dx, dz] = [bx - ax, bz - az];
    const lengthSquared = dx * dx + dz * dz;
    if (lengthSquared === 0) return best;
    const raw = ((x - ax) * dx + (z - az) * dz) / lengthSquared;
    const t = Math.max(0, Math.min(1, raw));
    const [cx, cz] = [ax + dx * t, az + dz * t];
    const length = Math.sqrt(lengthSquared);
    const across = ((x - cx) * dz - (z - cz) * dx) / length;
    const distance = Math.hypot(x - cx, z - cz);
    const beyond = (index === 0 && raw < 0) || (index === segments.length - 1 && raw > 1);
    return distance < best.distance ? { distance, across, beyond } : best;
  }, { distance: Infinity, across: 0, beyond: false });
}

// 量到路面邊緣的點差一點點就算不在上面，抬高時要放寬（公尺）。
const COVER_SLACK = 0.12;

function sideAt(arms, point) {
  const scored = arms.map(({ road, half, lift }) => ({ half, lift, ...reading(road, point) })).map((item) => (item.beyond ? { ...item, distance: Infinity } : item));
  const inner = scored.reduce((best, item) => (item.half - item.distance > best.half - best.distance ? item : best));
  const covering = scored.filter((item) => item.distance <= item.half + COVER_SLACK).map(({ lift }) => lift);
  return { inside: inner.distance <= inner.half, side: [inner.across, inner.half], liftHere: Math.max(inner.lift, ...covering) };
}

function reachAlong(arms, [x, z], angle, spec) {
  let last = 0;
  for (let t = spec.step; t <= spec.reach; t += spec.step) {
    if (!sideAt(arms, [x + Math.cos(angle) * t, z + Math.sin(angle) * t]).inside) break;
    last = t;
  }
  return last;
}

const ringRadii = (arms, at, spec) => Array.from({ length: spec.sides }, (_, index) => reachAlong(arms, at, (index / spec.sides) * Math.PI * 2, spec));

// spec.follow：每個角落照蓋到它的路面最高的那條抬高，窄路那一段的邊線才不會被蓋住；見第 215 條「路口」。
function vertex(arms, [x, z], spec) {
  const { side, liftHere } = sideAt(arms, [x, z]);
  return { x, z, side, ...(spec.follow ? { lift: liftHere + spec.lift } : {}) };
}

function patchTriangles(arms, at, spec) {
  const radii = ringRadii(arms, at, spec);
  const rings = spec.rings.map((share) => radii.map((radius, index) => {
    const angle = (index / spec.sides) * Math.PI * 2;
    return vertex(arms, [at[0] + Math.cos(angle) * radius * share, at[1] + Math.sin(angle) * radius * share], spec);
  }));
  const centre = vertex(arms, at, spec);
  const fan = radii.flatMap((_, index) => [centre, rings[0][(index + 1) % spec.sides], rings[0][index]]);
  const bands = rings.slice(1).flatMap((outer, ring) => radii.flatMap((_, index) => {
    const next = (index + 1) % spec.sides;
    const inner = rings[ring];
    return [inner[index], inner[next], outer[next], inner[index], outer[next], outer[index]];
  }));
  return [...fan, ...bands];
}

function boxOf(line, pad) {
  const xs = line.map(([x]) => x);
  const zs = line.map(([, z]) => z);
  return [Math.min(...xs) - pad, Math.min(...zs) - pad, Math.max(...xs) + pad, Math.max(...zs) + pad];
}

const inBox = ([x, z], [x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1;

function meetings(lanes, { touch }) {
  const boxed = lanes.map((lane) => ({ ...lane, box: boxOf(lane.road.line, touch) }));
  return boxed.flatMap((lane, index) => lane.road.line.filter((point) => boxed.some((other, at) => at !== index && inBox(point, other.box) && reading(other.road, point).distance <= touch)));
}

// spec.auto：設定的路口以外，自動把兩條可行車道路共用（或相距 touch 公尺內）的節點當路口；規則見第 102 條。
function autoJunctions(lanes, junctions, auto) {
  const taken = junctions.map(({ at, radius }) => ({ at, radius }));
  return meetings(lanes, auto).reduce((found, point) => {
    const near = [...taken, ...found].some(({ at, radius }) => Math.hypot(point[0] - at[0], point[1] - at[1]) < Math.max(radius, auto.apart));
    return near ? found : [...found, { at: point, radius: auto.radius, shape: auto.shape }];
  }, []);
}

export function junctionPatches(roads, junctions, spec, strip) {
  const lanes = roads.filter(({ profile }) => profile.drivable).map(({ road, profile }) => ({ road, half: profile.carriage / 2, lift: profile.lift }));
  const all = spec.auto ? [...junctions, ...autoJunctions(lanes, junctions, spec.auto)] : junctions;
  all.forEach(({ at, radius, shape }) => {
    const arms = lanes.filter(({ road, half }) => reading(road, at).distance <= half + spec.near);
    if (arms.length < 2) return;
    const lift = Math.max(...arms.map((arm) => arm.lift)) + spec.lift;
    strip.triangles(patchTriangles(arms, at, { ...spec, ...shape, reach: radius }), lift);
  });
}
