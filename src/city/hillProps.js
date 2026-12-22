// 規則見 docs/技術規範.md 第 9 節第 75、81、84、87 條：照街景補的牌子、反光鏡、電箱、號誌、坡頂小屋與雨量計、石椅、動物雕像、限高架、橫條木框看板。零件照材質併成四個網格（水泥、木頭、石材、漆面金屬），牌面一個；高度是絕對值（GROUND_FIXED）。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { groundAt } from "./groundHeight.js";
import { signAtlas } from "./hillSignFaces.js";
import { deerParts } from "./hillDeer.js";
import { withSurfaceGrime, withUpright } from "./hillWeather.js";
import { PROP_SKINS } from "./meilunshanWeather.js";
import { buildRowHouses, rowHouseStops } from "./rowHouses.js";

const yawOf = ([fx, fz]) => Math.atan2(fx, fz);
const as = (skin) => (geometry) => ({ skin, geometry });
const woody = (upright) => (geometry) => ({ skin: "wood", geometry: withUpright(geometry, upright) });

function painted(geometry, hex) {
  const plain = geometry.index ? geometry.toNonIndexed() : geometry;
  const color = new THREE.Color(hex);
  const count = plain.getAttribute("position").count;
  plain.setAttribute("color", new THREE.BufferAttribute(new Float32Array(count * 3).map((_, i) => [color.r, color.g, color.b][i % 3]), 3));
  plain.deleteAttribute("uv");
  return plain;
}

function placed(geometry, [x, z], y, facing) {
  return geometry.rotateY(yawOf(facing)).translate(x, y, z);
}

const offsetAlong = ([x, z], [fx, fz], distance) => [x + fx * distance, z + fz * distance];

function post(at, top, look, colors) {
  const base = groundAt(...at) - look.sink;
  return painted(new THREE.CylinderGeometry(look.radius, look.radius, top - base, look.sides).translate(at[0], (top + base) / 2, at[1]), colors.pole);
}

// 三角牌（triangle）用三邊的圓柱與圓，尖朝上，見 docs/技術規範.md 第 9 節第 137 條。
function signBack(sign, width, height, faces) {
  if (sign.triangle) return new THREE.CylinderGeometry(width / 2, width / 2, faces.thick, 3).rotateX(-Math.PI / 2);
  if (sign.round) return new THREE.CylinderGeometry(width / 2, width / 2, faces.thick, faces.roundSides).rotateX(Math.PI / 2);
  return new THREE.BoxGeometry(width, height, faces.thick);
}

function signShape(sign, width, height, faces) {
  if (sign.triangle) return new THREE.CircleGeometry(width / 2, 3, Math.PI / 2);
  return sign.round ? new THREE.CircleGeometry(width / 2, faces.roundSides) : new THREE.PlaneGeometry(width, height);
}

function signParts(sign, look, colors) {
  const [width, height] = sign.size;
  const ground = groundAt(...sign.at);
  const middle = ground + sign.bottom + height / 2;
  const back = signBack(sign, width, height, look.faces);
  const top = ground + (sign.postHeight ?? sign.bottom + height);
  const behind = offsetAlong(sign.at, sign.facing, -(look.faces.thick / 2 + look.post.radius));
  const [sx, sz] = [sign.facing[1], -sign.facing[0]];
  const feet = sign.posts === 2 ? [-1, 1].map((k) => [behind[0] + sx * k * width * 0.35, behind[1] + sz * k * width * 0.35]) : [behind];
  return [painted(placed(back, sign.at, middle, sign.facing), look.faces.back), ...feet.map((foot) => post(foot, top, look.post, colors))];
}

function signFace(sign, rect, look) {
  const [width, height] = sign.size;
  const face = signShape(sign, width, height, look.faces);
  const uv = face.getAttribute("uv");
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, rect[0] + uv.getX(i) * (rect[2] - rect[0]), rect[1] + uv.getY(i) * (rect[3] - rect[1]));
  const front = offsetAlong(sign.at, sign.facing, look.faces.thick / 2 + 0.004);
  return placed(face, front, groundAt(...sign.at) + sign.bottom + height / 2, sign.facing);
}

// look.mirror.bulge：凸面鏡鏡面改成往外鼓的球面（弧度，見 docs/技術規範.md 第 9 節第 153 條）；沒設照舊平圓片。
function mirrorFace(radius, look) {
  const { bulge, sides, depth } = look.mirror;
  if (!bulge) return new THREE.CircleGeometry(radius, sides).translate(0, 0, depth / 2 + 0.004);
  const sphere = radius / Math.sin(bulge);
  return new THREE.SphereGeometry(sphere, sides, 4, 0, Math.PI * 2, 0, bulge).rotateX(Math.PI / 2).translate(0, 0, depth / 2 + 0.004 - sphere * Math.cos(bulge));
}

function mirrorParts(mirror, look, colors) {
  const { rim, depth, arm, sides } = look.mirror;
  const top = groundAt(...mirror.at) + mirror.height;
  const pieces = [post(mirror.at, top + mirror.radius, look.post, colors)];
  mirror.faces.forEach((facing) => {
    const centre = offsetAlong(mirror.at, facing, arm);
    pieces.push(painted(placed(new THREE.BoxGeometry(look.post.radius, look.post.radius, arm), offsetAlong(mirror.at, facing, arm / 2), top, facing), colors.pole));
    pieces.push(painted(placed(new THREE.CylinderGeometry(mirror.radius + rim, mirror.radius + rim, depth, sides).rotateX(Math.PI / 2), centre, top, facing), colors.mirrorRim));
    pieces.push(painted(placed(mirrorFace(mirror.radius, look), centre, top, facing), colors.mirror));
  });
  return pieces;
}

function boxAt(item, size, color, lift = 0) {
  return painted(placed(new THREE.BoxGeometry(...size), item.at, groundAt(...item.at) + lift + size[1] / 2, item.yaw ?? [0, 1]), color);
}

// hut.door：小屋正面（朝 yaw）一扇門板（見 docs/技術規範.md 第 9 節第 153 條）；沒設照舊素牆。
function hutDoor(hut, ground) {
  const { width, height, depth, color } = hut.door;
  const front = offsetAlong(hut.at, hut.yaw, hut.size[2] / 2 + depth / 2);
  return painted(placed(new THREE.BoxGeometry(width, height, depth), front, ground + height / 2, hut.yaw), color);
}

function hutParts(hut, colors) {
  const [width, height, depth] = hut.size;
  const ground = groundAt(...hut.at);
  const roof = new THREE.BoxGeometry(width + hut.overhang * 2, 0.12, depth + hut.overhang * 2).rotateX(Math.atan2(hut.roof, depth));
  const door = hut.door ? [hutDoor(hut, ground)] : [];
  return [boxAt({ at: hut.at, yaw: hut.yaw }, [width, height + 0.3, depth], colors.hutWall, -0.3), painted(placed(roof, hut.at, ground + height + hut.roof / 2, hut.yaw), colors.hutRoof), ...door];
}

// bench.slab：石椅改成椅面板＋兩塊椅腳（見 docs/技術規範.md 第 9 節第 153 條）；沒設照舊整塊方石。
function stoneBench(bench, colors) {
  if (!bench.slab) return [boxAt(bench, bench.size, colors.bench)];
  const [width, height, length] = bench.size;
  const { top, leg, inset } = bench.slab;
  const ground = groundAt(...bench.at);
  const facing = bench.yaw ?? [0, 1];
  const seat = painted(placed(new THREE.BoxGeometry(width, top, length), bench.at, ground + height - top / 2, facing), colors.bench);
  const legs = [-1, 1].map((k) => painted(placed(new THREE.BoxGeometry(width, height - top, leg), offsetAlong(bench.at, facing, k * (length / 2 - inset)), ground + (height - top) / 2, facing), colors.bench));
  return [seat, ...legs];
}

function gaugeParts(gauge, colors) {
  const [radius, tall] = gauge.drum;
  const top = groundAt(...gauge.at) + gauge.post[1];
  return [as("concrete")(boxAt(gauge, gauge.post, colors.gaugePost)), as("metal")(painted(new THREE.CylinderGeometry(radius, radius, tall, 16).translate(gauge.at[0], top + tall / 2, gauge.at[1]), colors.gauge))];
}

function signalParts(signal, look, colors) {
  const top = groundAt(...signal.pole) + signal.height;
  const [w, h, d] = signal.head;
  const head = offsetAlong(signal.pole, signal.facing, d / 2 + look.post.radius * 2);
  const lamps = [colors.lampOff, colors.lampOff, colors.lampGreen].map((color, k) => painted(placed(new THREE.CylinderGeometry(signal.lamp, signal.lamp, 0.04, 12).rotateX(Math.PI / 2).translate(0, h / 3 - (k * h) / 3, d / 2), head, top, signal.facing), color));
  return [painted(placed(new THREE.BoxGeometry(w, h, d), head, top, signal.facing), colors.signal), ...lamps];
}

// 庭園燈：細桿＋燈罩＋頂蓋，見 docs/技術規範.md 第 9 節第 137 條。
function gardenLampParts(lamp) {
  const [x, z] = lamp.at;
  const ground = groundAt(x, z);
  const { head } = lamp;
  const column = (radius, tall, y, color) => painted(new THREE.CylinderGeometry(radius, radius, tall, lamp.sides).translate(x, y, z), color);
  const poleTall = lamp.height - head.height - head.capHeight + lamp.sink;
  return [
    column(lamp.radius, poleTall, ground - lamp.sink + poleTall / 2, lamp.colors.pole),
    column(head.radius, head.height, ground + lamp.height - head.capHeight - head.height / 2, lamp.colors.head),
    column(head.cap, head.capHeight, ground + lamp.height - head.capHeight / 2, lamp.colors.pole),
  ];
}

// rock.detail：石頭表面細分次數（沒設定照舊 1）；rock.bend：長條石雕兩端往上翹的高度（公尺，沒設定不彎）。見 docs/技術規範.md 第 9 節第 140 條。
function bent(geometry, size, bend) {
  if (!bend) return geometry;
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i += 1) position.setY(i, position.getY(i) + bend * ((2 * position.getX(i)) / size[0]) ** 2);
  geometry.computeVertexNormals();
  return geometry;
}

function rockAt(rock) {
  const shape = bent(new THREE.IcosahedronGeometry(0.5, rock.detail ?? 1).scale(...rock.size), rock.size, rock.bend).rotateY(rock.turn);
  return painted(shape.translate(rock.at[0], groundAt(...rock.at) + rock.size[1] / 2 - rock.sink, rock.at[1]), rock.color);
}

function gantryParts(gantry, colors) {
  const [a, b] = gantry.posts;
  const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / span, (b[1] - a[1]) / span];
  const facing = [along[1], -along[0]];
  const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const top = Math.max(groundAt(...a), groundAt(...b)) + gantry.height;
  const posts = [a, b].map((at) => {
    const base = groundAt(...at) - gantry.sink;
    return painted(placed(new THREE.BoxGeometry(gantry.post, top - base, gantry.post), at, (top + base) / 2, facing), colors.wood);
  });
  const beam = painted(placed(new THREE.BoxGeometry(span + gantry.post * 2, gantry.beam, gantry.beam), middle, top - gantry.beam / 2, facing), colors.wood);
  return [...posts.map(woody(true)), woody(false)(beam)];
}

function slatParts(board, colors) {
  const [width, height] = board.size;
  const bottom = groundAt(...board.at) + board.bottom;
  const slat = height / board.slats;
  const slats = Array.from({ length: board.slats }, (_, k) => painted(placed(new THREE.BoxGeometry(width, slat * board.fill, board.depth), board.at, bottom + slat * (k + 0.5), board.facing), k % 2 ? colors.slatLight : colors.slatDark));
  const [sx, sz] = [board.facing[1], -board.facing[0]];
  const legs = [-1, 1].map((k) => {
    const at = [board.at[0] + sx * k * (width / 2 + board.post / 2), board.at[1] + sz * k * (width / 2 + board.post / 2)];
    const base = groundAt(...at) - board.sink;
    return painted(placed(new THREE.BoxGeometry(board.post, bottom + height - base + board.post, board.post), at, (bottom + height + board.post + base) / 2, board.facing), colors.wood);
  });
  return [...slats.map(woody(false)), ...legs.map(woody(true))];
}

// 路口中線的橘色車阻（C28），見 docs/技術規範.md 第 9 節第 116 條。
// row.via：見 docs/技術規範.md 第 9 節第 167 條。
const bollardSpot = (row, t) => {
  const via = row.via ?? [(row.from[0] + row.to[0]) / 2, (row.from[1] + row.to[1]) / 2];
  const mix = (i) => (1 - t) * (1 - t) * row.from[i] + 2 * (1 - t) * t * via[i] + t * t * row.to[i];
  return [mix(0), mix(1)];
};

function bollardParts(row, colors) {
  return Array.from({ length: row.count }, (_, k) => {
    const t = row.count > 1 ? k / (row.count - 1) : 0;
    const [x, z] = bollardSpot(row, t);
    const ground = groundAt(x, z);
    const stem = painted(new THREE.CylinderGeometry(row.radius, row.radius, row.height, row.sides).translate(x, ground + row.height / 2, z), colors.bollard);
    const bands = row.bands.map(([at, tall]) => painted(new THREE.CylinderGeometry(row.radius * row.bandOut, row.radius * row.bandOut, tall, row.sides).translate(x, ground + at, z), colors.bollardBand));
    return [stem, ...bands];
  }).flat();
}

// 第 140 條：木造涼亭（C19、C20：長條雙坡頂、細木柱、裡面一張石桌）、條狀公園長椅（E8）、輪胎座黃色立柱（C17、C18）、深色金屬欄杆（C13）。
const sideOf = ([fx, fz]) => [fz, -fx];
const along = (at, facing, u, v) => [at[0] + sideOf(facing)[0] * u + facing[0] * v, at[1] + sideOf(facing)[1] * u + facing[1] * v];

// 第 153 條（見 docs/技術規範.md 第 9 節）：pav.tableTop 石桌改桌面＋桌腳、pav.stools 石凳、pav.footings 柱腳水泥墩、pav.ties 兩端與中間橫樑、pav.roofSkin 屋面材質；沒設照舊。
function pavilionTable(pav, colors) {
  const yawed = { at: pav.at, yaw: pav.facing };
  if (!pav.tableTop) return [boxAt(yawed, pav.table, colors.bench)];
  const [width, height, depth] = pav.table;
  const { top, leg } = pav.tableTop;
  return [boxAt(yawed, [width, top, depth], colors.bench, height - top), boxAt(yawed, [leg[0], height - top, leg[1]], colors.bench)];
}

function pavilionStools(pav, colors) {
  const S = pav.stools;
  if (!S) return [];
  const away = pav.table[2] / 2 + S.gap;
  return S.at.flatMap((u) => [-1, 1].map((v) => {
    const [x, z] = along(pav.at, pav.facing, u, v * away);
    return painted(new THREE.CylinderGeometry(S.radius, S.radius, S.height, S.sides).translate(x, groundAt(x, z) + S.height / 2, z), colors.bench);
  }));
}

function pavilionFrame(pav, spots, ground, colors) {
  const [length, depth] = pav.size;
  const beam = (size, spot) => painted(placed(new THREE.BoxGeometry(...size), spot, ground + pav.height - pav.beam / 2, pav.facing), colors.wood);
  const beams = [-1, 1].map((side) => beam([length, pav.beam, pav.beam], along(pav.at, pav.facing, 0, (side * depth) / 2)));
  const ties = (pav.ties ?? []).map((u) => beam([pav.beam, pav.beam, depth], along(pav.at, pav.facing, u * length, 0)));
  const F = pav.footings;
  const feet = F ? spots.map((spot) => painted(placed(new THREE.BoxGeometry(F.size, F.height + pav.sink, F.size), spot, groundAt(...spot) + (F.height - pav.sink) / 2, pav.facing), colors.bench)) : [];
  return { wood: [...beams, ...ties], feet };
}

// pav.shed：單斜鐵皮頂（前高後低）、正面兩道橫木、深色背板、後排長椅；見 docs/技術規範.md 第 9 節第 174 條「第四輪」；沒設照舊雙坡。
function shedParts(pav, ground, colors) {
  const [length, depth] = pav.size;
  const { back, rails, panel, bench } = pav.shed;
  const reach = depth + pav.eave * 2;
  const at = (size, u, v, y, color) => painted(placed(new THREE.BoxGeometry(...size), along(pav.at, pav.facing, u, v), ground + y, pav.facing), color);
  const roof = painted(placed(new THREE.BoxGeometry(length + pav.eave * 2, pav.roof, Math.hypot(reach, back)).rotateX(-Math.atan2(back, reach)), pav.at, ground + pav.height + pav.roof / 2, pav.facing), colors.hutRoof);
  const front = rails.map((drop) => at([length, pav.beam * 0.8, pav.beam * 0.6], 0, depth / 2 + pav.post / 2, pav.height - drop, colors.wood));
  const board = at([length, panel, 0.05], 0, -depth / 2, panel / 2, colors.shedDark);
  const seat = [at([length * 0.92, 0.06, bench[0]], 0, -depth / 2 + bench[0], bench[1], colors.wood), at([length * 0.92, 0.3, 0.05], 0, -depth / 2 + 0.14, bench[1] + 0.35, colors.wood)];
  return { roofs: [roof], extra: [...front, board, ...seat] };
}

function pavilionParts(pav, colors) {
  const [length, depth] = pav.size;
  const ground = groundAt(...pav.at);
  const bays = Math.max(1, Math.round(length / pav.bay));
  const spots = [-1, 1].flatMap((side) => Array.from({ length: bays + 1 }, (_, k) => along(pav.at, pav.facing, -length / 2 + (k * length) / bays, (side * depth) / 2)));
  const posts = spots.map((spot) => painted(placed(new THREE.BoxGeometry(pav.post, pav.height + pav.sink, pav.post), spot, groundAt(...spot) + (pav.height - pav.sink) / 2, pav.facing), colors.wood));
  const slope = Math.atan2(pav.rise, depth / 2 + pav.eave);
  const slab = (side) => painted(placed(new THREE.BoxGeometry(length + pav.eave * 2, pav.roof, depth / 2 + pav.eave).rotateX(side * slope).translate(0, 0, (side * (depth / 2 + pav.eave)) / 2), pav.at, ground + pav.height + pav.rise / 2, pav.facing), colors.hutRoof);
  const frame = pavilionFrame(pav, spots, ground, colors);
  const shed = pav.shed ? shedParts(pav, ground, colors) : { roofs: [-1, 1].map(slab), extra: [] };
  const { roofs } = shed;
  const roofed = pav.roofSkin ? roofs.map(as(pav.roofSkin)) : roofs.map(woody(false));
  const stone = pavilionTable(pav, colors).map(as("stone"));
  return [...[...posts, ...frame.wood, ...shed.extra].map(woody(true)), ...roofed, ...stone, ...[...pavilionStools(pav, colors), ...frame.feet].map(as("concrete"))];
}

function benchParts(bench, colors) {
  const ground = groundAt(...bench.at);
  const { length, seat, depth, slats, slat, back } = bench;
  const seats = Array.from({ length: slats }, (_, k) => painted(placed(new THREE.BoxGeometry(length, slat, depth / slats - 0.02), along(bench.at, bench.facing, 0, depth / 2 - (depth / slats) * (k + 0.5)), ground + seat, bench.facing), colors.bench));
  const backs = Array.from({ length: back.slats }, (_, k) => painted(placed(new THREE.BoxGeometry(length, back.height / back.slats - 0.03, slat).rotateX(-back.tilt), along(bench.at, bench.facing, 0, -depth / 2 - k * back.lean), ground + seat + back.from + (back.height / back.slats) * (k + 0.5), bench.facing), colors.bench));
  const legs = [-1, 1].map((side) => painted(placed(new THREE.BoxGeometry(bench.leg, seat + back.from + back.height, depth), along(bench.at, bench.facing, (side * (length - bench.leg)) / 2, 0), ground + (seat + back.from + back.height) / 2, bench.facing), colors.benchFrame));
  return [...seats, ...backs, ...legs];
}

// post.block：見 docs/技術規範.md 第 9 節第 170 條；沒設照舊輪胎座。
function postFoot(post, ground, colors) {
  if (post.block) return painted(new THREE.BoxGeometry(...post.block).translate(post.at[0], ground + post.block[1] / 2, post.at[1]), colors.lotPost);
  return painted(new THREE.TorusGeometry(post.tire, post.tube, 6, 14).rotateX(Math.PI / 2).translate(post.at[0], ground + post.tube, post.at[1]), colors.tire);
}

const postReach = (post) => (post.block ? Math.max(post.block[0], post.block[2]) / 2 : post.tire + post.tube);

function tirePostParts(post, colors) {
  const ground = groundAt(...post.at);
  const pole = painted(new THREE.CylinderGeometry(post.radius, post.radius, post.height, 8).translate(post.at[0], ground + post.height / 2, post.at[1]), colors.lotPost);
  return [postFoot(post, ground, colors), pole];
}

// 見 docs/技術規範.md 第 9 節第 174 條。
function railCurb(rail) {
  if (!rail.curb) return [];
  const { height, thick, sink, piece, color } = rail.curb;
  return wallSlices({ from: rail.from, to: rail.to, piece }).map((slice) => {
    const ground = groundAt(...slice.at);
    return painted(placed(new THREE.BoxGeometry(thick, height + sink, slice.length + 0.01), slice.at, ground + (height - sink) / 2, slice.along), color);
  });
}

// rail.color：見 docs/技術規範.md 第 9 節第 170 條；沒設照舊 colors.railing。
function railingParts(rail, colors) {
  const tone = colors[rail.color ?? "railing"];
  const [a, b] = [rail.from, rail.to];
  const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const lift = rail.curb ? rail.curb.height : 0;
  const facing = [-(b[1] - a[1]) / span, (b[0] - a[0]) / span];
  const upright = (t, size) => painted(placed(new THREE.BoxGeometry(size, rail.height, size), at(t), groundAt(...at(t)) + lift + rail.height / 2, facing), tone);
  const bars = rail.bars.map((y) => painted(placed(new THREE.BoxGeometry(rail.bar, rail.bar, span), at(0.5), groundAt(...at(0.5)) + lift + y, [(b[0] - a[0]) / span, (b[1] - a[1]) / span]), tone));
  const count = (gap) => Math.max(1, Math.round(span / gap));
  return [...Array.from({ length: count(rail.post) + 1 }, (_, k) => upright(k / count(rail.post), rail.postSize)), ...Array.from({ length: count(rail.picket) }, (_, k) => upright((k + 0.5) / count(rail.picket), rail.bar)), ...bars];
}

// C28 左前民宅院子擋土牆頂的水泥矮牆與短柱欄杆，見 docs/技術規範.md 第 9 節第 126、132 條；facing 朝院子那側。baluster.sides 有設定時短柱是圓柱（第 135 條）。
function wallSlices(wall) {
  const [a, b] = [wall.from, wall.to];
  const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const count = Math.max(1, Math.round(span / wall.piece));
  const along = [(b[0] - a[0]) / span, (b[1] - a[1]) / span];
  return Array.from({ length: count }, (_, k) => ({ at: [a[0] + (b[0] - a[0]) * ((k + 0.5) / count), a[1] + (b[1] - a[1]) * ((k + 0.5) / count)], length: span / count, along, facing: [-along[1], along[0]], from: a, walked: (span * (k + 0.5)) / count, span }));
}

// 見 docs/技術規範.md 第 9 節第 132 條（矮牆高度取院子地面的位置）。
function yardTop(slice, perch) {
  const s = Math.min(Math.max(slice.walked, perch), slice.span - perch);
  return groundAt(...offsetAlong(offsetAlong(slice.from, slice.along, s), slice.facing, perch));
}

const blockHash = (a, b) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

function courseEdges(length, width, shifted) {
  const count = Math.max(1, Math.round(length / width));
  const step = length / count;
  const inner = Array.from({ length: shifted ? count : count - 1 }, (_, k) => (shifted ? (k + 0.5) * step : (k + 1) * step));
  return [0, ...inner, length];
}

// wall.blocks：見 docs/技術規範.md 第 9 節第 153 條；沒設照舊整條水泥矮牆。
function blockCourses(slice, wall, colors, { top, box, at }) {
  const B = wall.blocks;
  const courses = Math.max(1, Math.round(wall.parapet.height / B.size[1]));
  const rise = wall.parapet.height / courses;
  const core = box([slice.length + 0.01, wall.parapet.height, wall.parapet.thick - 2 * B.recess], top + wall.parapet.height / 2, B.mortar);
  const blocks = Array.from({ length: courses }, (_, row) => {
    const edges = courseEdges(slice.length, B.size[0], row % 2 === 1);
    return edges.slice(1).map((end, k) => {
      const [from, mid] = [edges[k], (edges[k] + end) / 2];
      const tone = B.tones[0] + (B.tones[1] - B.tones[0]) * blockHash(slice.walked + mid, row);
      const spot = offsetAlong(at, slice.along, mid - slice.length / 2);
      return box([end - from - B.joint, rise - B.joint, wall.parapet.thick], top + rise * (row + 0.5), new THREE.Color(colors.wallParapet).multiplyScalar(tone), spot);
    });
  });
  return [core, ...blocks.flat()];
}

function wallSliceParts(slice, wall, colors) {
  const top = yardTop(slice, wall.perch);
  const { parapet, baluster, cap } = wall;
  const rail = top + parapet.height;
  const at = offsetAlong(slice.at, slice.facing, wall.inset);
  const box = (size, y, color, spot = at) => painted(placed(new THREE.BoxGeometry(...size), spot, y, slice.facing), color);
  const count = Math.max(1, Math.round(slice.length / baluster.every));
  const round = (spot) => painted(new THREE.CylinderGeometry(baluster.size / 2, baluster.size / 2, baluster.height, baluster.sides).translate(spot[0], rail + baluster.height / 2, spot[1]), colors.wallParapet);
  const square = (spot) => box([baluster.size, baluster.height, baluster.depth ?? baluster.size], rail + baluster.height / 2, colors.wallParapet, spot);
  const posts = Array.from({ length: count }, (_, k) => (baluster.sides ? round : square)(offsetAlong(at, slice.along, ((k + 0.5) / count - 0.5) * slice.length)));
  const body = wall.blocks ? blockCourses(slice, wall, colors, { top, box, at }) : [box([slice.length + 0.01, parapet.height, parapet.thick], top + parapet.height / 2, colors.wallParapet)];
  return [
    ...body.map(as("parapet")),
    ...posts.map(as("parapet")),
    as("parapet")(box([slice.length + 0.01, cap.height, cap.thick], rail + baluster.height + cap.height / 2, colors.wallParapet)),
  ];
}

const stoneWallParts = (wall, colors) => wallSlices(wall).flatMap((slice) => wallSliceParts(slice, wall, colors));
const wallStops = (wall) => wallSlices({ ...wall, piece: wall.stop }).map((slice) => ({ at: slice.at, radius: wall.stop }));

function fixed(material) {
  material.defines = { GROUND_FIXED: "" };
  return material;
}

function propPieces(signs, props, look) {
  const { colors } = props;
  return [
    ...signs.flatMap((sign) => signParts(sign, look, colors)).map(as("metal")),
    ...props.mirrors.flatMap((mirror) => mirrorParts(mirror, look, colors)).map(as("metal")),
    ...props.boxes.map((item) => as("metal")(boxAt(item, item.size, colors[item.color]))),
    ...props.huts.flatMap((hut) => hutParts(hut, colors)).map(as("concrete")),
    ...props.gauges.flatMap((gauge) => gaugeParts(gauge, colors)),
    ...props.benches.flatMap((bench) => stoneBench(bench, colors)).map(as("stone")),
    ...props.signals.flatMap((signal) => signalParts(signal, look, colors)).map(as("metal")),
    ...(props.rocks ?? []).map((rock) => as("stone")(rockAt(rock))),
    ...(props.statues ?? []).flatMap((statue) => deerParts(statue, groundAt(...statue.at), painted, placed)).map(as("concrete")),
    ...(props.gantries ?? []).flatMap((gantry) => gantryParts(gantry, colors)),
    ...(props.slatBoards ?? []).flatMap((board) => slatParts(board, colors)),
    ...(props.bollards ?? []).flatMap((row) => bollardParts(row, colors)).map(as("metal")),
    ...(props.gardenLamps ?? []).flatMap(gardenLampParts).map(as("metal")),
    ...(props.stoneWalls ?? []).flatMap((wall) => stoneWallParts(wall, colors)),
    ...(props.pavilions ?? []).flatMap((pav) => pavilionParts(pav, colors)),
    ...(props.parkBenches ?? []).flatMap((bench) => benchParts(bench, colors)).map(as("metal")),
    ...(props.tirePosts ?? []).flatMap((post) => tirePostParts(post, colors)).map(as("metal")),
    ...(props.railings ?? []).flatMap((rail) => railingParts(rail, colors)).map(as("metal")),
    ...(props.railings ?? []).flatMap(railCurb).map(as("concrete")),
    // 見 docs/技術規範.md 第 9 節第 174 條「第四輪」。
    ...(props.stumps ?? []).map((stump) => as("concrete")(painted(new THREE.CylinderGeometry(stump.radius, stump.radius, stump.height, stump.sides).translate(stump.at[0], groundAt(...stump.at) + stump.height / 2, stump.at[1]), colors.stump))),
  ];
}

function skinMeshes(pieces, textures) {
  return Object.entries(PROP_SKINS).flatMap(([name, skin]) => {
    const mine = pieces.filter((piece) => piece.skin === name).map((piece) => piece.geometry);
    if (mine.length === 0) return [];
    const material = withSurfaceGrime(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: skin.roughness, metalness: skin.metalness }), skin, textures.set(skin.grain.texture).map);
    return [Object.assign(new THREE.Mesh(mergeGeometries(mine), fixed(material)), { castShadow: true, receiveShadow: true, name: `hill-props-${name}` })];
  });
}

export function buildHillProps(signs, props, faces, textures) {
  const group = new THREE.Group();
  group.name = "hill-props";
  if (!signs || !props) return group;
  const look = { ...props, faces };
  const atlas = signAtlas(signs, faces);
  const faceMesh = new THREE.Mesh(mergeGeometries(signs.map((sign, index) => signFace(sign, atlas.rects[index], look))), fixed(new THREE.MeshStandardMaterial({ map: atlas.map, roughness: faces.roughness })));
  Object.assign(faceMesh, { receiveShadow: true });
  group.add(...skinMeshes(propPieces(signs, props, look), textures), faceMesh);
  // 見 docs/技術規範.md 第 9 節第 167 條。
  if (props.rowHouses) group.add(buildRowHouses(props.rowHouses, textures, faces));
  return group;
}

export function propStops(props) {
  if (!props) return [];
  const extra = [
    ...(props.pavilions ?? []).flatMap((pav) => [-0.33, 0, 0.33].map((k) => ({ at: along(pav.at, pav.facing, k * pav.size[0], 0), radius: pav.size[1] / 2 }))),
    ...(props.parkBenches ?? []).map((bench) => ({ at: bench.at, radius: bench.length / 2 })),
    ...(props.tirePosts ?? []).map((post) => ({ at: post.at, radius: postReach(post) })),
    ...(props.stumps ?? []).map((stump) => ({ at: stump.at, radius: stump.radius })),
    ...(props.railings ?? []).flatMap((rail) => wallSlices({ from: rail.from, to: rail.to, piece: props.obstacle * 2 }).map((slice) => ({ at: slice.at, radius: props.obstacle }))),
    ...rowHouseStops(props.rowHouses),
  ];
  const spots = [...extra, ...props.huts.map((hut) => ({ at: hut.at, radius: Math.max(...hut.size) / 2 })), ...props.gauges.map((gauge) => ({ at: gauge.at, radius: props.obstacle })), ...props.boxes.map((box) => ({ at: box.at, radius: props.obstacle })), ...(props.statues ?? []).map((statue) => ({ at: statue.at, radius: statue.stop ?? props.obstacle * 2 })), ...(props.rocks ?? []).map((rock) => ({ at: rock.at, radius: Math.max(rock.size[0], rock.size[2]) / 2 })), ...(props.gantries ?? []).flatMap((gantry) => gantry.posts.map((at) => ({ at, radius: gantry.post }))), ...(props.stoneWalls ?? []).flatMap(wallStops), ...(props.gardenLamps ?? []).map((lamp) => ({ at: lamp.at, radius: props.obstacle })), ...(props.stops ?? [])];
  return spots.map(({ at, radius }) => ({ x: at[0], z: at[1], radius }));
}
