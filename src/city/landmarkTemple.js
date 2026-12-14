import { MINNAN_SHAPES as SHAPES } from "./landmarkMinnanConfig.js";
import { gableWallAt, gableWalls, lanternRow, minnanRoof, minnanRoofHeight } from "./landmarkMinnan.js";
import { box, lathe, post } from "./landmarkParts.js";
import { steps } from "./landmarkRoof.js";
import { fazhu } from "./landmarkTempleTower.js";
import { plaque } from "./landmarkTimber.js";

const C = SHAPES.chenghuang;
const BOTH = Object.freeze([-1, 1]);

function layout({ width: w, depth: d }) {
  const [a, b] = [w / 2, d / 2];
  const frontDepth = d * C.frontHall.share;
  const rearDepth = d - frontDepth + C.rearHall.overlap;
  const front = { half: [a, frontDepth / 2], base: C.frontHall.base, rise: C.frontHall.rise, at: b - frontDepth / 2 };
  const rear = { half: [a, rearDepth / 2], base: C.rearHall.base, rise: C.rearHall.rise, at: -b + rearDepth / 2 };
  const wallX = gableWallAt(a);
  const beamZ = b - C.porch.eave;
  return {
    a, b, front, rear, wallX, beamZ,
    inner: wallX - C.wall.thick,
    wallZ: beamZ - C.porch.depth,
    soffit: minnanRoofHeight(front, 0, C.porch.eave) - C.porch.ceiling,
    seam: b - frontDepth,
  };
}

function door({ x, size: [w, h] }, z) {
  const { frame, proud, leaf, gap } = C.door;
  const wide = w / 2 - gap / 2;
  return [
    box("granite", [w + frame * 2, h + frame, proud], [x, C.platform, z + proud / 2]),
    ...BOTH.map((side) => box("doorRed", [wide, h, leaf], [x + side * (wide / 2 + gap / 2), C.platform, z + proud + leaf / 2])),
  ];
}

function barredWindow(x, z) {
  const { sill, size, bars, bar, frame, proud } = C.windows;
  const y = C.platform + sill;
  return [
    box("granite", [size + frame * 2, size + frame * 2, proud], [x, y - frame, z + proud / 2]),
    box("dark", [size, size, proud], [x, y, z + proud / 2 + bar]),
    ...steps(bars + 1, -size / 2, size / 2).slice(1, -1).map((offset) => post("glaze", bar, size, [x + offset, y, z + proud + bar * 2], 8)),
  ];
}

function frontWall(plan) {
  const z = plan.wallZ;
  return [
    box("redBrick", [plan.inner * 2, plan.soffit - C.platform, C.frontWall], [0, C.platform, z - C.frontWall / 2]),
    box("granite", [plan.inner * 2, C.dado.height, C.frontWall + C.dado.proud * 2], [0, C.platform, z - C.frontWall / 2]),
    ...C.doors.flatMap((spec) => door(spec, z)),
    ...C.windows.at.flatMap((x) => barredWindow(x, z)),
  ];
}

function column(x, z, top) {
  const { radius, base: [baseWide, baseTall], capital: [capWide, capTall], sides } = C.columns;
  const foot = C.platform + baseTall;
  return [
    box("granite", [baseWide, baseTall, baseWide], [x, C.platform, z]),
    post("granite", radius, top - capTall - foot, [x, foot, z], sides),
    box("granite", [capWide, capTall, capWide], [x, top - capTall, z]),
  ];
}

function porch(plan) {
  const { beam: [beamTall, beamDeep], beamTop, frieze: [friezeTall, friezeDeep], ceiling } = C.porch;
  const z = plan.beamZ;
  const under = beamTop - beamTall;
  const rows = C.lanterns;
  const span = plan.inner * rows.span;
  return [
    ...C.columns.at.flatMap((x) => column(x, z, under)),
    box("lacquer", [plan.inner * 2, beamTall, beamDeep], [0, under, z]),
    box("gold", [plan.inner * 2, friezeTall, friezeDeep], [0, under - friezeTall, z]),
    box("doorRed", [plan.inner * 2, plan.soffit - beamTop, friezeDeep], [0, beamTop, z]),
    ...plaque(C.plaque, [0, (beamTop + plan.soffit) / 2, z + friezeDeep / 2 + C.plaque.proud]),
    box("lacquer", [plan.inner * 2, ceiling, z - plan.wallZ], [0, plan.soffit, (z + plan.wallZ) / 2]),
    ...lanternRow(rows.count, [-span, span], [rows.top, z + rows.forward], rows.radius, rows.height),
  ];
}

function shell(plan, [w, d]) {
  const { thick, pier: [pierWide, pierDeep] } = C.wall;
  const { link } = C.rearHall;
  const back = -plan.b + thick;
  const rearSoffit = minnanRoofHeight(plan.rear, 0, thick) - C.porch.ceiling;
  return [
    box("granite", [w, C.platform, d], [0, 0, 0]),
    ...gableWalls(plan.front, C.platform, [plan.seam, plan.beamZ], thick),
    ...gableWalls(plan.rear, C.platform, [back, plan.seam + C.rearHall.overlap - thick], thick),
    ...BOTH.map((side) => box("granite", [pierWide, C.porch.beamTop - C.platform, pierDeep], [side * (plan.wallX - thick / 2), C.platform, plan.beamZ])),
    box("redBrick", [plan.wallX * 2, rearSoffit - C.platform, thick], [0, C.platform, back + thick / 2]),
    box("redBrick", [plan.wallX * 2, plan.rear.base - plan.front.base + thick * 2, link], [0, plan.front.base - thick, plan.seam]),
  ];
}

function censer(plan) {
  const { fromFront, bowl, legs, leg: [radius, tall, reach] } = C.censer;
  const z = plan.b - fromFront;
  const feet = steps(legs).slice(1).map((turn) => post("bronze", radius, tall, [Math.sin(turn * 2 * Math.PI) * reach, C.platform, z + Math.cos(turn * 2 * Math.PI) * reach], 8));
  return [lathe("bronze", bowl, [0, C.platform, z]), ...feet];
}

function chenghuang(fit) {
  const plan = layout(fit);
  const eave = C.porch.eave;
  const rearEave = C.wall.thick;
  return [
    ...shell(plan, [fit.width, fit.depth]),
    ...frontWall(plan),
    ...porch(plan),
    ...censer(plan),
    ...minnanRoof({ ...plan.front, body: [plan.inner, plan.front.half[1] - eave], soffit: plan.soffit, dragons: true }),
    ...minnanRoof({ ...plan.rear, body: [plan.wallX, plan.rear.half[1] - rearEave], soffit: minnanRoofHeight(plan.rear, 0, rearEave) - C.porch.ceiling, dragons: false }),
  ];
}

const STYLES = Object.freeze({ chenghuang, fazhu });

export const temple = (fit, spec) => STYLES[spec.style](fit);
