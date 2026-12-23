import { beam, box, post, posed } from "../city/landmarkParts.js";
import { EAST_KIOSK } from "./eastRingConfig.js";

// 見 docs/技術規範.md 第 9 節第 204 條「警衛亭」：八角攢尖頂。
const FULL_TURN = Math.PI * 2;
const { sides } = EAST_KIOSK;
const HALF_SIDE = Math.PI / sides;
const cornerAngle = (index) => (index / sides) * FULL_TURN + HALF_SIDE;
const cornerAt = (index, radius) => [Math.sin(cornerAngle(index)) * radius, Math.cos(cornerAngle(index)) * radius];
const everySide = (build) => Array.from({ length: sides }, (_, index) => build(index)).flat();
const drum = (look, radius, height, y, top = radius) => posed(post(look, radius, height, [0, y, 0], sides, top), { yaw: HALF_SIDE });

function windowPieces(floor) {
  const { body, base, glass, sill, mullion } = EAST_KIOSK;
  const low = floor + base;
  const apothem = body * Math.cos(HALF_SIDE);
  return everySide((index) => {
    const [a, b] = [cornerAt(index, body), cornerAt(index + 1, body)];
    const rail = (y) => beam("eastKioskFrame", [a[0], y, a[1]], [b[0], y, b[1]], [sill, sill]);
    const corner = box("eastKioskFrame", [mullion.corner, glass, mullion.corner], [a[0], low, a[1]]);
    const thirds = [-1, 1].map((side) => posed(box("eastKioskFrame", [mullion.middle, glass, mullion.middle], [side * (body * Math.sin(HALF_SIDE)) / 3, low, apothem]), { yaw: (index / sides) * FULL_TURN + FULL_TURN / sides }));
    return [rail(low + sill / 2), rail(low + glass - sill / 2), corner, ...thirds];
  });
}

function roofPieces(eaves) {
  const { roof, hip, finial } = EAST_KIOSK;
  const foot = eaves + roof.fascia;
  const peak = foot + roof.rise;
  const hips = everySide((index) => {
    const [x, z] = cornerAt(index, roof.radius);
    return [beam("eastKioskHip", [x, foot + hip / 2, z], [0, peak, 0], [hip, hip])];
  });
  return [
    drum("eastKioskFrame", roof.radius * 0.97, roof.fascia, eaves),
    drum("eastKioskRoof", roof.radius, roof.rise, foot, hip / 2),
    ...hips,
    post("eastKioskHip", finial.radius, finial.height, [0, peak - hip, 0], sides),
  ];
}

export function kioskPieces() {
  const { at: [x, z], body, plinth, base, glass, band } = EAST_KIOSK;
  const floor = plinth.height;
  const pieces = [
    drum("eastKerb", plinth.radius, plinth.height, 0),
    drum("eastKioskBase", body, base, floor),
    drum("wallGlass", body - EAST_KIOSK.sill, glass, floor + base),
    ...windowPieces(floor),
    drum("eastKioskWall", body, band, floor + base + glass),
    ...roofPieces(floor + base + glass + band),
  ];
  return pieces.map((item) => posed(item, { at: [x, 0, z] }));
}

export function kioskSolids() {
  const { at: [x, z], plinth } = EAST_KIOSK;
  return [everySide((index) => [cornerAt(index, plinth.radius)]).map(([dx, dz]) => [x + dx, z + dz])];
}
