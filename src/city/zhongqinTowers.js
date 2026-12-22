// 規則見 docs/技術規範.md 第 9 節第 187 條：忠勤樓西側樓梯塔、兩座高塔、南端兩座七層角塔；數字在 zhongqinConfig.js。
import { ZQ, ZQ_COLORS } from "./zhongqinConfig.js";
import { box, cross, darkWindow, faceOf, group, lid, officeWindow, onFace, pair, pane, parapet, wallWith } from "./zhongqinParts.js";

const C = ZQ_COLORS;
const PROUD = 0.03;
const slit = (face, span, y) => ({ quads: [pane(face, span, y, PROUD, C.dark[0])], fine: [pane(face, [span[0], span[0] + 0.08], y, PROUD * 2, C.frame), pane(face, [span[1] - 0.08, span[1]], y, PROUD * 2, C.frame)] });
const row = (top, high) => pair(top - high, top);

export function stairTower() {
  const { outer, proud, cap, link, westSlit, northSlit, southSlit, slitTops, slitHigh, eye } = ZQ.stair;
  const [west, front, north, south] = [faceOf("x", outer.x[0], -1), faceOf("x", proud.x[0], -1), faceOf("z", proud.z[0], -1), faceOf("z", proud.z[1], 1)];
  const recess = faceOf("x", link.x[0], -1);
  const shaft = faceOf("z", outer.z[0], -1);
  const rows = slitTops.map((top) => row(top, slitHigh));
  return group(
    {
      boxes: [
        box(outer.x, [0, ZQ.roof], outer.z, C.wall),
        box(proud.x, [0, ZQ.roof], proud.z, C.wall),
        box(cap.x, cap.y, cap.z, C.wall),
        box(link.x, [0, ZQ.roof], link.z, C.reveal),
        box([outer.x[0] + 0.3, link.x[0]], [link.balcony, link.balcony + 0.25], link.z, C.stain),
      ],
      quads: [pane(front, eye.z, eye.y, PROUD, C.dark[1]), pane(south, proud.x, [0, ZQ.roof], 0.01, C.warm), pane(faceOf("z", cap.z[1], 1), cap.x, cap.y, 0.01, C.warm)],
      fine: [pane(front, [eye.z[0], eye.z[1]], [eye.y[1] - 0.8, eye.y[1] - 0.72], PROUD * 2, C.frame), pane(front, [eye.z[0] + 0.7, eye.z[0] + 0.78], eye.y, PROUD * 2, C.frame)],
    },
    ...rows.map((y) => slit(west, westSlit, y)),
    ...rows.map((y) => slit(north, northSlit, y)),
    ...rows.map((y) => slit(south, southSlit, y)),
    ...rows.map((y) => slit(recess, pair(link.z[0] + 0.25, link.z[1] - 0.25), y)),
    ...rows.map((y) => slit(shaft, pair(-255.6, -254.9), [y[0] + 0.7, y[1]])),
  );
}

function highTower({ x, z, roof, house }, bays = []) {
  const south = faceOf("z", z[1], 1);
  const { reveal } = ZQ;
  const mass = { boxes: [box(x, [0, roof], [z[0], z[1] - reveal], C.wall), box(house.x, [roof, house.top], house.z, C.wall), ...parapet(x, z, roof, 0.5)], quads: [pane(south, x, [roof, roof + 0.5], 0.01, C.warm), pane(faceOf("z", house.z[1], 1), house.x, [roof, house.top], 0.01, C.warm), pane(faceOf("x", x[1], 1), z, [0, roof], 0.01, C.warm), pane(faceOf("x", house.x[1], 1), house.z, [roof, house.top], 0.01, C.warm)] };
  const openings = cross(bays, ZQ_TALL(), { window: officeWindow });
  return group(mass, wallWith(south, x, [0, roof], openings, { depth: reveal, color: C.warm }));
}
const ZQ_TALL = () => [27.2, 31.2, 35.3].map((top) => row(top, 2.4));

export const highTowers = () => group(highTower(ZQ.towerWest), highTower(ZQ.towerEast, ZQ.towerEast.bays));

const spanOf = ({ from, dir }, [a, b]) => (dir > 0 ? pair(from + a, from + b) : pair(from - b, from - a));

function cornerSouth(spot) {
  const K = ZQ.corner;
  const at = (u) => spanOf(spot, u);
  const south = faceOf("z", spot.z[1], 1);
  const { reveal } = ZQ;
  const openings = [{ span: at(K.opening), y: row(K.windowTop, K.windowHigh) }, ...K.balconyTops.map((top) => ({ span: at(K.opening), y: row(top, K.balconyHigh), window: () => ({ quads: [], fine: [] }) }))];
  const back = K.balconyTops.map((top) => pane(south, at(K.opening), row(top, K.balconyHigh), -K.deep + 0.02, C.deep));
  const panels = K.balconyTops.map((top) => onFace(south, at(K.opening), [top - K.balconyHigh - 0.05, top - K.balconyHigh + 0.55], [-0.2, -0.1], C.soffit));
  const side = K.side.tops.map((top) => ({ span: at(K.side.u), y: row(top, K.side.high) }));
  const inner = [{ span: at(K.slot.u), y: K.slot.y }, { span: at(K.slim.u), y: K.slim.y }, ...side];
  return group(
    { quads: back, boxes: [...panels, onFace(south, at(K.pier), [K.soffit, K.high], [0, 0.22], C.warm)] },
    wallWith(south, at(K.bay), [K.soffit, K.low], openings, { depth: K.deep, color: C.warm, window: (face, item) => officeWindow(face, item, reveal) }),
    wallWith(south, at(K.inner), [K.soffit, K.high], inner, { depth: reveal, color: C.warm, window: darkWindow }),
  );
}

function cornerOuter(spot) {
  const K = ZQ.corner;
  const face = faceOf("x", spot.from, -spot.dir);
  const z = ([a, b]) => pair(spot.z[0] + a, Math.min(spot.z[0] + b, spot.z[1] - 0.4));
  return group(
    { quads: [pane(face, spot.z, [K.soffit, K.low], 0, C.wall)] },
    officeWindow(face, { span: z(K.band.s), y: K.band.y }, -PROUD),
    ...K.notches.tops.map((top) => slit(face, z(K.notches.s), row(top, K.notches.high))),
    ...K.slits.tops.map((top) => slit(face, z(K.slits.s), row(top, K.slits.high))),
  );
}

function cornerTower(spot) {
  const K = ZQ.corner;
  const at = (u) => spanOf(spot, u);
  const [z0, z1] = spot.z;
  const [bay, inner] = [at(K.bay), at(K.inner)];
  const foot = spot.open ? K.soffit : 0;
  const width = [Math.min(bay[0], inner[0]), Math.max(bay[1], inner[1])];
  const skin = [bay[0] + (spot.dir > 0 ? 0.02 : 0), bay[1] - (spot.dir > 0 ? 0 : 0.02)];
  const posts = spot.open ? [0, 0.42, 0.93].map((share) => spanOf(spot, [share * (9.9 - K.column), share * (9.9 - K.column) + K.column])) : [];
  return group({
    boxes: [
      box(skin, [foot, K.low], [z0, z1 - K.deep], C.wall),
      box(inner, [foot, K.high], [z0, z1 - ZQ.reveal], C.wall),
      ...parapet(bay, [z0, z1], K.low, 0.45),
      ...parapet(inner, [z0, z1], K.high, 0.45),
      box(at(K.tank.u), K.tank.y, [z0 + K.tank.s[0], z0 + K.tank.s[1]], C.wall),
      ...posts.map((x) => box(x, [0, K.soffit], [z1 - K.column, z1], C.column)),
      ...posts.slice(0, 1).map((x) => box(x, [0, K.soffit], [z0 + 0.1, z0 + 0.1 + K.column], C.column)),
    ],
    quads: spot.open ? [lid(width, K.soffit - 0.01, spot.z, C.under, -1)] : [],
  }, cornerSouth(spot), cornerOuter(spot));
}

export const cornerTowers = () => group(...ZQ.corners.map(cornerTower));
