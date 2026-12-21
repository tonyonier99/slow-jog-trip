// 規則見 docs/技術規範.md 第 9 節第 75、81、84、87 條：照街景補的牌子、反光鏡、電箱、號誌、坡頂小屋與雨量計、石椅、動物雕像、限高架、橫條木框看板。零件照材質併成四個網格（水泥、木頭、石材、漆面金屬），牌面一個；高度是絕對值（GROUND_FIXED）。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { groundAt } from "./groundHeight.js";
import { signAtlas } from "./hillSignFaces.js";
import { deerParts } from "./hillDeer.js";
import { withSurfaceGrime, withUpright } from "./hillWeather.js";
import { PROP_SKINS } from "./meilunshanWeather.js";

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

function mirrorParts(mirror, look, colors) {
  const { rim, depth, arm, sides } = look.mirror;
  const top = groundAt(...mirror.at) + mirror.height;
  const pieces = [post(mirror.at, top + mirror.radius, look.post, colors)];
  mirror.faces.forEach((facing) => {
    const centre = offsetAlong(mirror.at, facing, arm);
    pieces.push(painted(placed(new THREE.BoxGeometry(look.post.radius, look.post.radius, arm), offsetAlong(mirror.at, facing, arm / 2), top, facing), colors.pole));
    pieces.push(painted(placed(new THREE.CylinderGeometry(mirror.radius + rim, mirror.radius + rim, depth, sides).rotateX(Math.PI / 2), centre, top, facing), colors.mirrorRim));
    pieces.push(painted(placed(new THREE.CircleGeometry(mirror.radius, sides).translate(0, 0, depth / 2 + 0.004), centre, top, facing), colors.mirror));
  });
  return pieces;
}

function boxAt(item, size, color, lift = 0) {
  return painted(placed(new THREE.BoxGeometry(...size), item.at, groundAt(...item.at) + lift + size[1] / 2, item.yaw ?? [0, 1]), color);
}

function hutParts(hut, colors) {
  const [width, height, depth] = hut.size;
  const ground = groundAt(...hut.at);
  const roof = new THREE.BoxGeometry(width + hut.overhang * 2, 0.12, depth + hut.overhang * 2).rotateX(Math.atan2(hut.roof, depth));
  return [boxAt({ at: hut.at, yaw: hut.yaw }, [width, height + 0.3, depth], colors.hutWall, -0.3), painted(placed(roof, hut.at, ground + height + hut.roof / 2, hut.yaw), colors.hutRoof)];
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

function rockAt(rock) {
  const shape = new THREE.IcosahedronGeometry(0.5, 1).scale(...rock.size).rotateY(rock.turn);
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
function bollardParts(row, colors) {
  return Array.from({ length: row.count }, (_, k) => {
    const t = row.count > 1 ? k / (row.count - 1) : 0;
    const [x, z] = [row.from[0] + (row.to[0] - row.from[0]) * t, row.from[1] + (row.to[1] - row.from[1]) * t];
    const ground = groundAt(x, z);
    const stem = painted(new THREE.CylinderGeometry(row.radius, row.radius, row.height, row.sides).translate(x, ground + row.height / 2, z), colors.bollard);
    const bands = row.bands.map(([at, tall]) => painted(new THREE.CylinderGeometry(row.radius * row.bandOut, row.radius * row.bandOut, tall, row.sides).translate(x, ground + at, z), colors.bollardBand));
    return [stem, ...bands];
  }).flat();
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

function wallSliceParts(slice, wall, colors) {
  const top = yardTop(slice, wall.perch);
  const { parapet, baluster, cap } = wall;
  const rail = top + parapet.height;
  const at = offsetAlong(slice.at, slice.facing, wall.inset);
  const box = (size, y, color, spot = at) => painted(placed(new THREE.BoxGeometry(...size), spot, y, slice.facing), color);
  const count = Math.max(1, Math.round(slice.length / baluster.every));
  const round = (spot) => painted(new THREE.CylinderGeometry(baluster.size / 2, baluster.size / 2, baluster.height, baluster.sides).translate(spot[0], rail + baluster.height / 2, spot[1]), colors.wallParapet);
  const square = (spot) => box([baluster.size, baluster.height, baluster.size], rail + baluster.height / 2, colors.wallParapet, spot);
  const posts = Array.from({ length: count }, (_, k) => (baluster.sides ? round : square)(offsetAlong(at, slice.along, ((k + 0.5) / count - 0.5) * slice.length)));
  return [
    as("parapet")(box([slice.length + 0.01, parapet.height, parapet.thick], top + parapet.height / 2, colors.wallParapet)),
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
    ...props.benches.map((bench) => as("stone")(boxAt(bench, bench.size, colors.bench))),
    ...props.signals.flatMap((signal) => signalParts(signal, look, colors)).map(as("metal")),
    ...(props.rocks ?? []).map((rock) => as("stone")(rockAt(rock))),
    ...(props.statues ?? []).flatMap((statue) => deerParts(statue, groundAt(...statue.at), painted, placed)).map(as("concrete")),
    ...(props.gantries ?? []).flatMap((gantry) => gantryParts(gantry, colors)),
    ...(props.slatBoards ?? []).flatMap((board) => slatParts(board, colors)),
    ...(props.bollards ?? []).flatMap((row) => bollardParts(row, colors)).map(as("metal")),
    ...(props.gardenLamps ?? []).flatMap(gardenLampParts).map(as("metal")),
    ...(props.stoneWalls ?? []).flatMap((wall) => stoneWallParts(wall, colors)),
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
  return group;
}

export function propStops(props) {
  if (!props) return [];
  const spots = [...props.huts.map((hut) => ({ at: hut.at, radius: Math.max(...hut.size) / 2 })), ...props.gauges.map((gauge) => ({ at: gauge.at, radius: props.obstacle })), ...props.boxes.map((box) => ({ at: box.at, radius: props.obstacle })), ...(props.statues ?? []).map((statue) => ({ at: statue.at, radius: statue.stop ?? props.obstacle * 2 })), ...(props.rocks ?? []).map((rock) => ({ at: rock.at, radius: Math.max(rock.size[0], rock.size[2]) / 2 })), ...(props.gantries ?? []).flatMap((gantry) => gantry.posts.map((at) => ({ at, radius: gantry.post }))), ...(props.stoneWalls ?? []).flatMap(wallStops), ...(props.gardenLamps ?? []).map((lamp) => ({ at: lamp.at, radius: props.obstacle })), ...(props.stops ?? [])];
  return spots.map(({ at, radius }) => ({ x: at[0], z: at[1], radius }));
}
