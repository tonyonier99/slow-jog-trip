// 規則見 docs/技術規範.md 第 9 節第 188 條：建築館（北段西端、西面、中庭側懸挑走廊、穿堂、文華路側門架；數字在 archLangConfig.js）。
import { ARCH_LANG, ARCH_LANG_COLORS as C } from "./archLangConfig.js";
import { block, box, crown, FACES, fin, frameBay, gather, glassPair, ledge, northEnd, pair, pane, post, quadsOf, spansOf, world } from "./archLangParts.js";
import { archYard } from "./archLangYard.js";

const { slab, wing, north, column, storey, gallery, gate, gateEnd, gateWalls, cooler, parapet, inset, recess } = ARCH_LANG;
const NEAR = pair(wing.x[0], 130);
const COURT_NEAR = pair(wing.x[1], 146);
const UPPER = Object.freeze([1, 2, 3]);
const same = ([a, b], [c, d]) => a === c && b === d;

function northFace() {
  const [first, second] = north.columns;
  return gather([northEnd(slab.x[0], 1), frameBay(FACES.north, [first, second], { panel: C.northPanel, share: cooler.northShare }), post(FACES.north, second, column.wide, C.northWhite), crown(FACES.north, [slab.x[0], slab.split], C.northBeam)]);
}

const WEST_COLUMNS = Object.freeze([119.35, 123.7, 128.1, 132.5, 136.9, 141.4]);
// 門架後那一格三層高是紅褐實牆（B32），只有頂層開窗；穿堂與它北邊一格一樓另外畫。
function westLevels(span, [red, entry]) {
  if (same(span, red)) return { levels: [storey.count - 1] };
  return same(span, entry) || same(span, wing.passage) ? { levels: UPPER } : {};
}

function westFace() {
  const face = FACES.west;
  const wingSpans = spansOf(wing.posts);
  const red = [wingSpans[0][0], wingSpans[0][1]];
  const bays = [...spansOf(WEST_COLUMNS), ...wingSpans].map((span) => frameBay(face, span, { panel: C.westPanel, ...westLevels(span, wingSpans) }));
  const plain = [
    ...fin(face, red, [0, storey.rise * 2 + storey.head], [-inset, 0.12], C.redWall),
    pane(face, wingSpans[1], [0, wing.ceiling], -recess, C.redWall),
    ...ledge(face, [wingSpans[1][0], wing.passage[1]], [wing.ceiling - 0.02, wing.ceiling + 0.45], [-recess, 0.1], C.westPanel),
  ];
  return gather([...bays, plain, [...WEST_COLUMNS, ...wing.posts.slice(1)].flatMap((s) => post(face, s, column.wide)), crown(face, [slab.z[0], wing.south])]);
}

function courtBay(face, [a, b], level) {
  const { slab: thick, brick } = gallery;
  const floor = level ? storey.rise * (level - 1) + storey.head : 0;
  const low = level ? floor + thick : 0;
  const high = level === storey.count - 1 ? storey.top : storey.rise * level + storey.head;
  const sill = low + (level ? gallery.upper : brick);
  const glass = glassPair(face, [a, b], [sill, high], 4, C.glass);
  const coarse = [
    pane(face, [a, b], [low, sill], 0, C.brick),
    ...glass.coarse,
    ...ledge(face, [a, b], [sill - 0.06, sill + 0.04], [-recess, 0.08], C.white),
    pane(face, [a, b], [high - 0.72, high - 0.64], -recess + 0.04, C.frame),
  ];
  return { coarse, fine: glass.fine };
}

// 樓板邊：白色粗帶，上面隔一道縫是同寬的實心欄杆；屋頂那道跟女兒牆合成一條。
function galleryBand(level) {
  const { out, slab: thick, gap, rail, thick: railThick } = gallery;
  const face = FACES.court;
  const span = [slab.z[1], wing.south];
  const y = storey.rise * level + storey.head;
  if (level === storey.count - 1) return block(face, span, [storey.top, parapet.y[1]], [-inset, out], C.slab);
  return [...block(face, span, [y, y + thick], [-inset, out], C.slab), ...block(face, span, [y + thick + gap, y + thick + gap + rail], [out - railThick, out], C.slab), pane({ ...face, sign: -1 }, span, [y + thick + gap, y + thick + gap + rail], -(out - railThick), C.whiteShade)];
}

function courtFace() {
  const face = FACES.court;
  const spans = spansOf(wing.posts);
  const levels = [0, ...UPPER];
  const bays = spans.flatMap((span, index) => levels.filter((level) => level || index > 2 || index === 0).map((level) => courtBay(face, span, level)));
  const porch = [pane(face, spans[1], [0, wing.ceiling], -recess, C.dark), ...ledge(face, spans[1], [0.9, 0.98], [-recess, 0], C.darkFrame)];
  const posts = wing.posts.flatMap((s) => fin(face, [s - gallery.column / 2, s + gallery.column / 2], [0, storey.top], [-inset, 0.3], C.white));
  return gather([...bays, porch, posts, levels.flatMap(galleryBand)]);
}

function gateBoxes() {
  const { x, z: [z0, z1], post: size, height, beam, roof } = gate;
  return [
    box(x, pair(0, height - beam), pair(z0, z0 + size), C.gate),
    box(x, pair(0, height - beam), pair(z1 - size, z1), C.gate),
    box(x, pair(height - beam, height), pair(z0, z1), C.gate),
    box(roof.x, roof.y, roof.z, C.gateRoof),
    ...gateWalls.flatMap(({ x: wx, z: wz, high }) => [box(wx, pair(0, high), wz, C.gateWall), box(pair(wx[0] - 0.04, wx[1] + 0.04), pair(high, high + 0.06), wz, C.concrete)]),
    box(gateEnd.x, pair(0, gateEnd.high), gateEnd.z, C.gate),
  ];
}

const passageBox = () => box(pair(wing.x[0] + inset, wing.x[1] - inset), pair(wing.ceiling, storey.top), wing.passage, C.whiteShade);

const COURT = courtFace();
const OUTER = gather([northFace(), westFace()]);
export const ARCH_MODELS = Object.freeze([world(NEAR, { quads: OUTER.coarse, boxes: [passageBox(), ...gateBoxes()] }), world(COURT_NEAR, quadsOf(COURT.coarse))]);
export const ARCH_FINE = Object.freeze([world(NEAR, { quads: [...OUTER.fine, ...COURT.fine], boxes: archYard() })]);
