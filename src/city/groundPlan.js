// 規則見 docs/技術規範.md 第 9 節第 72、92 條：哪些地方的地面要整平（建築、水面）、哪些要做成擋土牆上的平台、橋面怎麼接。不引入 three。
import { GROUND } from "./groundConfig.js";
import { ROADS } from "./cityConfig.js";
import { insideRing, openRing } from "./planMath.js";
import { insetNear } from "./groundField.js";

const roadWidth = (road) => road.width ?? ROADS[road.class]?.width ?? ROADS.path.width;

export function groundFeatures(plan, config) {
  const { waterApron, waterBlend } = GROUND.pads;
  const water = plan.areas.filter((area) => area.kind === "water").map(({ ring }) => ({ ring, level: "low", apron: waterApron, blend: waterBlend }));
  const causeways = plan.roads.filter((road) => road.deck).map((road) => ({ line: road.line, half: roadWidth(road) / 2 + GROUND.pads.apron }));
  const grades = config.grade ? plan.roads.filter((road) => !road.deck && !road.steps && config.grade.limit.includes(road.class)).map((road) => ({ line: road.line, half: roadWidth(road) / 2, kind: road.class })) : [];
  const swells = config.swells ? { list: config.swells, roads: plan.roads.map((road) => ({ line: road.line, half: roadWidth(road) / 2 })), buildings: plan.buildings.map(({ ring }) => ring) } : null;
  // config.pads：額外整平的地（例如坡上停車格）；沒設照舊。見 docs/技術規範.md 第 9 節第 150 條。
  return { pads: [...water, ...(config.pads ?? [])], ledges: config.ledges ?? [], causeways, grades, grade: config.grade ?? null, swells };
}

export const stairWidth = (road) => roadWidth(road);

function inwardAt(ring, [ax, az], [bx, bz]) {
  const length = Math.hypot(bx - ax, bz - az) || 1;
  const normal = [-(bz - az) / length, (bx - ax) / length];
  const probe = [(ax + bx) / 2 + normal[0] * 0.5, (az + bz) / 2 + normal[1] * 0.5];
  return insideRing(probe[0], probe[1], ring) ? normal : [-normal[0], -normal[1]];
}

const STYLE_CODES = Object.freeze({ wave: 0, tip: 1, stone: 2, mural: 3, plain: 4, deep: 5, rubble: 6, masonry: 7, named: 8, painted: 9 });

function edgeSamples(a, b, inward, heightAt, ends) {
  const { minDrop, step, outside, highProbe } = GROUND.terraceWall;
  const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
  return Array.from({ length: count + 1 }, (_, k) => {
    const [x, z] = [a[0] + ((b[0] - a[0]) * k) / count, a[1] + ((b[1] - a[1]) * k) / count];
    // ledge.ends[].inset：窄端頭牆內不墊高的那條帶與量高處跟著縮：見 docs/技術規範.md 第 9 節第 144 條。
    const inset = insetNear(ends, x, z);
    const probe = inset + highProbe * (inset / GROUND.terraceWall.inset);
    const high = heightAt(x + inward[0] * probe, z + inward[1] * probe);
    const low = heightAt(x - inward[0] * outside, z - inward[1] * outside);
    return { x, z, high, low, walled: Math.abs(high - low) > minDrop };
  });
}

// faces 裡寫 "none" 的邊不立牆（兩塊墊高地相接的那條邊、或路面比墊高地還高的那側；見 docs/技術規範.md 第 9 節第 111 條）。
const NO_WALL = "none";

// 見 docs/技術規範.md 第 9 節第 158 條（railless）。
export function ledgeEdges(ledges, heightAt) {
  return ledges.flatMap(({ ring, faces = [], rail = false, railless = [], coping = true, ends }) => {
    const open = openRing(ring);
    return open.flatMap((a, index) => {
      if (faces[index] === NO_WALL) return [];
      const b = open[(index + 1) % open.length];
      const inward = inwardAt(open, a, b);
      const railed = rail && !railless.includes(faces[index]);
      return [{ inward, rail: railed, coping, style: STYLE_CODES[faces[index] ?? "plain"], samples: edgeSamples(a, b, inward, heightAt, ends) }];
    });
  });
}

export function wallObstacles(edges, radius) {
  return edges.flatMap(({ samples }) => samples.filter((sample) => sample.walled).map(({ x, z }) => ({ x, z, radius })));
}
