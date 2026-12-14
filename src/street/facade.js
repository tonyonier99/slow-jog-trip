import { addLaundry } from "./extras.js";
import { box } from "./mesh.js";
import { addShopRoom } from "./shopRoom.js";
import { shopSign, textPanel } from "./signs.js";
import { SIGN_COLORS, STREET } from "./streetConfig.js";

const WALL_THICKNESS = STREET.wallThickness;
const FRAME = 0.05;
const GLASS = Object.freeze({ thickness: 0.02, inset: 0.2, frameInset: 0.16, frameDepth: 0.07 });
const SHOP = Object.freeze({ openingHeight: 2.5, pier: 0.45, doorWidth: 1.0, kickHeight: 0.4, inset: 0.14 });
const SIGN_BAND = Object.freeze({ height: 0.7, depth: 0.1, perCharacter: 0.5, padding: 0.8, lift: 0.1 });
const AWNING = Object.freeze({ depth: 1.05, thickness: 0.035, pitch: 0.3, chance: 0.45, overhang: 0.15 });
const CURTAIN = Object.freeze({ chance: 0.6, inset: 0.25, thickness: 0.02, shares: Object.freeze([0.45, 0.7, 1]) });
const LATTICE = Object.freeze({ width: 1.9, height: 2.05, slatSpacing: 0.11, slatWidth: 0.035, slatDepth: 0.04 });
const NOREN = Object.freeze({ width: 1.7, height: 0.55, y: 1.95, depth: 0.02 });
const WINDOW = Object.freeze({ width: 1.3, height: 1.25, sill: 0.9, spacing: 2.3, sillDepth: 0.16, sillThickness: 0.06 });
const BALCONY = Object.freeze({ height: 1.0, depth: 0.8, slab: 0.12, rail: 0.04, barSpacing: 0.13, chance: 0.4 });
const AC_UNIT = Object.freeze({ size: [0.8, 0.55, 0.3], chance: 0.45, bracket: 0.04 });
const NOREN_COLORS = Object.freeze({ background: "#1f2f52", text: "#f4f1ea" });

const wallBand = (group, material, [width, height], [x, y]) =>
  group.add(box(material, [width, height, WALL_THICKNESS], [x, y + height / 2, -WALL_THICKNESS / 2]));

function recessedPane(group, glass, frame, [width, height], [x, y]) {
  group.add(box(glass, [width, height, GLASS.thickness], [x, y + height / 2, -GLASS.inset]));
  const z = -GLASS.frameInset;
  const d = GLASS.frameDepth;
  group.add(box(frame, [width, FRAME, d], [x, y + height - FRAME / 2, z]));
  group.add(box(frame, [width, FRAME, d], [x, y + FRAME / 2, z]));
  group.add(box(frame, [FRAME, height, d], [x - width / 2 + FRAME / 2, y + height / 2, z]));
  group.add(box(frame, [FRAME, height, d], [x + width / 2 - FRAME / 2, y + height / 2, z]));
}

function piersBetween(group, material, openings, width, [y, height]) {
  const edges = [-width / 2, ...openings.flatMap(([x, w]) => [x - w / 2, x + w / 2]), width / 2];
  for (let i = 0; i < edges.length; i += 2) {
    const pierWidth = edges[i + 1] - edges[i];
    if (pierWidth > 0) wallBand(group, material, [pierWidth, height], [(edges[i] + edges[i + 1]) / 2, y]);
  }
}

function signBand(group, spec, random) {
  const available = spec.width - SHOP.pier;
  const characters = Math.max(spec.shop.title.length, spec.shop.tagline.length * 0.6);
  const width = Math.min(available, characters * SIGN_BAND.perCharacter + SIGN_BAND.padding);
  const material = shopSign(spec.shop, width, SIGN_BAND.height, random.pick(SIGN_COLORS), spec.locale.font);
  const y = SHOP.openingHeight + SIGN_BAND.lift + SIGN_BAND.height / 2;
  group.add(box(material, [width, SIGN_BAND.height, SIGN_BAND.depth], [0, y, SIGN_BAND.depth / 2]));
}

function shopOpening(group, spec, mats) {
  const openingWidth = spec.width - SHOP.pier * 2;
  piersBetween(group, spec.wall, [[0, openingWidth]], spec.width, [0, SHOP.openingHeight]);
  wallBand(group, spec.wall, [spec.width, STREET.groundFloorHeight - SHOP.openingHeight], [0, SHOP.openingHeight]);
  group.add(box(mats.concrete, [openingWidth, 0.06, WALL_THICKNESS], [0, 0.03, -WALL_THICKNESS / 2]));
  return openingWidth;
}

function shutterFront(group, spec, mats, random) {
  const openingWidth = shopOpening(group, spec, mats);
  group.add(box(random.pick(mats.shutters), [openingWidth, SHOP.openingHeight, 0.04], [0, SHOP.openingHeight / 2, -SHOP.inset]));
  group.add(box(mats.frame, [openingWidth, 0.22, 0.2], [0, SHOP.openingHeight - 0.11, -SHOP.inset + 0.08]));
  signBand(group, spec, random);
}

function glassFront(group, spec, mats, random) {
  const openingWidth = shopOpening(group, spec, mats);
  const paneWidth = (openingWidth - SHOP.doorWidth) / 2;
  const glassHeight = SHOP.openingHeight - SHOP.kickHeight;
  const glass = mats.glass;
  addShopRoom(group, spec, mats, random);
  if (random.chance(AWNING.chance)) {
    const awning = box(random.pick(mats.awnings), [openingWidth + AWNING.overhang * 2, AWNING.thickness, AWNING.depth], [0, SHOP.openingHeight - 0.12, AWNING.depth / 2]);
    awning.rotation.x = AWNING.pitch;
    group.add(awning);
  }
  [-1, 1].forEach((side) => {
    const x = side * (SHOP.doorWidth / 2 + paneWidth / 2);
    group.add(box(spec.wall, [paneWidth, SHOP.kickHeight, WALL_THICKNESS / 2], [x, SHOP.kickHeight / 2, -WALL_THICKNESS / 2]));
    recessedPane(group, glass, mats.darkFrame, [paneWidth, glassHeight], [x, SHOP.kickHeight]);
  });
  recessedPane(group, mats.glass, mats.frame, [SHOP.doorWidth, SHOP.openingHeight], [0, 0]);
  group.add(box(mats.frame, [0.03, 0.35, 0.05], [SHOP.doorWidth / 2 - 0.12, 1.05, -GLASS.frameInset + 0.05]));
  signBand(group, spec, random);
}

function traditionalFront(group, spec, mats) {
  const openingWidth = shopOpening(group, { ...spec, wall: mats.planks }, mats);
  const sideWidth = (openingWidth - LATTICE.width) / 2;
  [-1, 1].forEach((side) =>
    group.add(box(mats.planks, [sideWidth, SHOP.openingHeight, 0.06], [side * (LATTICE.width / 2 + sideWidth / 2), SHOP.openingHeight / 2, -SHOP.inset])),
  );
  group.add(box(mats.planks, [LATTICE.width, SHOP.openingHeight - LATTICE.height, 0.06], [0, (SHOP.openingHeight + LATTICE.height) / 2, -SHOP.inset]));
  group.add(box(mats.paper, [LATTICE.width, LATTICE.height, GLASS.thickness], [0, LATTICE.height / 2, -GLASS.inset]));
  const slats = Math.floor(LATTICE.width / LATTICE.slatSpacing);
  for (let i = 0; i <= slats; i += 1) {
    const x = -LATTICE.width / 2 + i * LATTICE.slatSpacing;
    group.add(box(mats.darkFrame, [LATTICE.slatWidth, LATTICE.height, LATTICE.slatDepth], [x, LATTICE.height / 2, -SHOP.inset]));
  }
  const noren = textPanel([spec.shop.short], NOREN.width, NOREN.height, NOREN_COLORS, spec.locale.font);
  group.add(box(noren, [NOREN.width, NOREN.height, NOREN.depth], [0, NOREN.y + NOREN.height / 2, -0.03]));
}

export function addGroundFloor(group, spec, mats, random) {
  if (spec.style === "traditional") traditionalFront(group, spec, mats);
  else if (spec.style === "shutter") shutterFront(group, spec, mats, random);
  else glassFront(group, spec, mats, random);
}

function addBalcony(group, spec, floorY, mats) {
  const width = spec.width - 0.6;
  group.add(box(mats.concrete, [width, BALCONY.slab, BALCONY.depth], [0, floorY, BALCONY.depth / 2]));
  group.add(box(mats.darkFrame, [width, BALCONY.rail, BALCONY.rail], [0, floorY + BALCONY.height, BALCONY.depth]));
  const bars = Math.floor(width / BALCONY.barSpacing);
  for (let i = 0; i <= bars; i += 1) {
    const x = -width / 2 + (i * width) / bars;
    group.add(box(mats.darkFrame, [0.018, BALCONY.height, 0.018], [x, floorY + BALCONY.height / 2, BALCONY.depth]));
  }
  [-1, 1].forEach((side) =>
    group.add(box(mats.darkFrame, [BALCONY.rail, BALCONY.rail, BALCONY.depth], [(side * width) / 2, floorY + BALCONY.height, BALCONY.depth / 2])),
  );
}

function addAcUnit(group, mats, x, y, z) {
  group.add(box(mats.applianceWhite, AC_UNIT.size, [x, y, z]));
  group.add(box(mats.darkMetal, [AC_UNIT.size[0] * 0.5, AC_UNIT.size[1] * 0.75, 0.01], [x - 0.12, y, z + AC_UNIT.size[2] / 2]));
  group.add(box(mats.frame, [AC_UNIT.size[0], AC_UNIT.bracket, AC_UNIT.size[2]], [x, y - AC_UNIT.size[1] / 2 - AC_UNIT.bracket / 2, z]));
}

export function addUpperFloor(group, spec, floor, mats, random) {
  const floorY = STREET.groundFloorHeight + (floor - 1) * STREET.floorHeight;
  const sillY = floorY + WINDOW.sill;
  const headY = sillY + WINDOW.height;
  const count = Math.max(1, Math.floor((spec.width - 0.8) / WINDOW.spacing));
  const centers = Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * WINDOW.spacing);
  const frame = spec.style === "traditional" ? mats.darkFrame : mats.frame;
  const hasBalcony = spec.style !== "traditional" && random.chance(BALCONY.chance);

  wallBand(group, spec.wall, [spec.width, WINDOW.sill], [0, floorY]);
  wallBand(group, spec.wall, [spec.width, STREET.floorHeight - WINDOW.sill - WINDOW.height], [0, headY]);
  piersBetween(group, spec.wall, centers.map((x) => [x, WINDOW.width]), spec.width, [sillY, WINDOW.height]);
  if (hasBalcony) {
    addBalcony(group, spec, floorY, mats);
    addLaundry(group, mats, random, spec.width - 0.6, floorY, BALCONY.depth);
  }

  centers.forEach((x) => {
    recessedPane(group, mats.glass, frame, [WINDOW.width, WINDOW.height], [x, sillY]);
    if (random.chance(CURTAIN.chance)) {
      const width = WINDOW.width * random.pick(CURTAIN.shares);
      const offset = random.pick([-1, 1]) * (WINDOW.width - width) / 2;
      group.add(box(random.pick(mats.curtains), [width, WINDOW.height, CURTAIN.thickness], [x + offset, sillY + WINDOW.height / 2, -CURTAIN.inset]));
    }
    group.add(box(frame, [FRAME * 0.7, WINDOW.height, GLASS.frameDepth], [x, sillY + WINDOW.height / 2, -GLASS.frameInset]));
    group.add(box(mats.concrete, [WINDOW.width + 0.16, WINDOW.sillThickness, WALL_THICKNESS + WINDOW.sillDepth], [x, sillY - WINDOW.sillThickness / 2, (WINDOW.sillDepth - WALL_THICKNESS) / 2]));
    if (random.chance(AC_UNIT.chance)) {
      const y = hasBalcony ? floorY + BALCONY.slab / 2 + AC_UNIT.size[1] / 2 + AC_UNIT.bracket : sillY - AC_UNIT.size[1] / 2 - 0.15;
      const z = hasBalcony ? BALCONY.depth / 2 : AC_UNIT.size[2] / 2 + 0.03;
      addAcUnit(group, mats, x + (hasBalcony ? 0 : WINDOW.width / 2 + AC_UNIT.size[0] / 2 + 0.05), y, z);
    }
  });
}
