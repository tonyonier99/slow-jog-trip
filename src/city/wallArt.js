import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { paintShore, shorePart } from "./wallShore.js";

const TURN = Math.PI * 2;
const css = (hex, alpha = 1) => `rgba(${(hex >> 16) & 255}, ${(hex >> 8) & 255}, ${hex & 255}, ${alpha})`;

function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function frame(rect, period, wallHeight) {
  const perH = rect.height;
  const perX = rect.width;
  return { toX: (x) => rect.left + x * perX, toY: (h) => rect.top + (1 - h) * perH, perH, perX, ratio: (perH / perX) * (period / wallHeight) };
}

function waveBand(context, f, wave, step) {
  const y = (x) => f.toY(wave.level + wave.swing * Math.sin(TURN * (x / wave.length + (wave.phase ?? 0))));
  context.beginPath();
  context.moveTo(f.toX(0), y(0));
  for (let x = step; x <= 1 + step; x += step) context.lineTo(f.toX(x), y(x));
  return () => {
    context.lineTo(f.toX(1 + step), f.toY(0));
    context.lineTo(f.toX(0), f.toY(0));
    context.closePath();
  };
}

function paintWaves(context, f, waves, step) {
  waves.forEach((wave) => {
    const close = waveBand(context, f, wave, step);
    context.strokeStyle = css(wave.edge);
    context.lineWidth = wave.edgeWidth * f.perH;
    context.stroke();
    close();
    context.fillStyle = css(wave.fill);
    context.fill();
  });
}

function paintCurls(context, f, curls, wave) {
  context.strokeStyle = css(curls.color);
  context.lineWidth = curls.width * f.perH;
  context.lineCap = "round";
  for (let x = curls.every / 2; x < 1; x += curls.every) {
    const h = curls.at + wave.swing * Math.sin(TURN * (x / wave.length + wave.phase));
    context.beginPath();
    context.ellipse(f.toX(x), f.toY(h), curls.radius * f.perH / f.ratio, curls.radius * f.perH, 0, Math.PI * 0.9, Math.PI * 2.4);
    context.stroke();
  }
}

function paintBlotches(context, f, blotch, random) {
  for (let k = 0; k < blotch.count; k += 1) {
    const size = (blotch.size[0] + random() * (blotch.size[1] - blotch.size[0])) * f.perH;
    context.fillStyle = css(blotch.shades[k % blotch.shades.length], blotch.alpha);
    context.beginPath();
    context.ellipse(f.toX(random()), f.toY(random()), (size * 2.2) / f.ratio, size, 0, 0, TURN);
    context.fill();
  }
}

function paintFigure(context, f, figure) {
  const unit = figure.height * f.perH;
  context.save();
  context.translate(f.toX(figure.x), f.toY(figure.base));
  context.scale(unit / f.ratio, -unit);
  const path = (points, color) => {
    context.beginPath();
    context.moveTo(...points[0]);
    for (let k = 1; k + 2 < points.length; k += 3) context.bezierCurveTo(...points[k], ...points[k + 1], ...points[k + 2]);
    context.closePath();
    context.fillStyle = css(color);
    context.fill();
  };
  const lean = figure.lean;
  path([[-0.22, 0], [-0.18, 0.35], [-0.12 + lean, 0.62], [-0.06 + lean, 0.8], [0.0 + lean, 0.86], [0.09 + lean, 0.82], [0.1 + lean, 0.62], [0.18, 0.3], [0.3, 0.05], [0.3, 0], [0.1, -0.02], [-0.1, -0.02], [-0.22, 0]], figure.robe);
  path([[-0.14 + lean * 0.7, 0.56], [0.1, 0.6], [0.4, 0.5], [0.55, 0.62], [0.42, 0.56], [0.12, 0.68], [-0.1 + lean * 0.7, 0.66]], figure.sash);
  path([[-0.06 + lean, 0.84], [-0.28 + lean, 0.8], [-0.36 + lean, 0.55], [-0.22 + lean, 0.42], [-0.18 + lean, 0.62], [-0.12 + lean, 0.8], [0.0 + lean, 0.95]], figure.hair);
  context.beginPath();
  context.ellipse(0.02 + lean, 0.9, 0.065, 0.075, 0, 0, TURN);
  context.fillStyle = css(figure.skin);
  context.fill();
  context.restore();
}

function paintBirds(context, f, birds) {
  context.lineCap = "round";
  context.lineJoin = "round";
  birds.flock.forEach((bird, index) => {
    const [x, y] = [f.toX(bird.x), f.toY(bird.h)];
    const [w, h] = [(bird.size * f.perH) / f.ratio, bird.size * f.perH];
    context.strokeStyle = css(birds.colors[index % birds.colors.length]);
    context.lineWidth = birds.width * f.perH;
    context.beginPath();
    context.moveTo(x - w * 2, y - h * 0.2);
    context.quadraticCurveTo(x - w, y - h * 1.1, x, y);
    context.quadraticCurveTo(x + w, y - h * 1.1, x + w * 2, y - h * 0.2);
    context.stroke();
  });
}

function paintMural(context, rect, look, random) {
  const f = frame(rect, look.period, look.wallHeight);
  const step = 1 / 512;
  context.fillStyle = css(look.ground);
  context.fillRect(rect.left, rect.top, rect.width, rect.height);
  paintBlotches(context, f, look.blotch, random);
  paintBirds(context, f, look.birds);
  look.figures.forEach((figure) => paintFigure(context, f, figure));
  paintWaves(context, f, look.waves, step);
  paintCurls(context, f, look.curls, look.waves[0]);
  context.fillStyle = css(look.topBand.color);
  context.fillRect(rect.left, f.toY(1), rect.width, f.toY(look.topBand.from) - f.toY(1));
}

function paintTrees(context, f, trees) {
  trees.at.forEach((x) => {
    context.fillStyle = css(trees.trunk);
    context.fillRect(f.toX(x) - (trees.trunkWidth * f.perH) / f.ratio / 2, f.toY(trees.top), (trees.trunkWidth * f.perH) / f.ratio, f.toY(0.1) - f.toY(trees.top));
    context.fillStyle = css(trees.color);
    context.beginPath();
    context.ellipse(f.toX(x), f.toY(trees.top), (trees.crown * f.perH) / f.ratio, trees.crown * f.perH, 0, 0, TURN);
    context.fill();
  });
}

function paintLetters(context, f, look) {
  const letters = [...look.text];
  const gap = (look.span[1] - look.span[0]) / letters.length;
  context.font = `${look.weight} ${Math.round(look.size * f.perH)}px ${look.font}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  letters.forEach((letter, index) => {
    const x = f.toX(look.span[0] + gap * (index + 0.5));
    context.fillStyle = css(look.plaque);
    context.fillRect(x - (gap * f.perX) * 0.42, f.toY(look.middle + look.size * 0.62), gap * f.perX * 0.84, look.size * 1.24 * f.perH);
    context.fillStyle = css(look.ink);
    context.fillText(letter, x, f.toY(look.middle));
  });
}

function paintNameplate(context, rect, look, length) {
  const f = frame(rect, length, look.wallHeight);
  context.fillStyle = css(look.ground);
  context.fillRect(rect.left, rect.top, rect.width, rect.height);
  const close = waveBand(context, f, { ...look.wave, phase: 0 }, 1 / 512);
  close();
  context.fillStyle = css(look.wave.fill);
  context.fill();
  paintTrees(context, f, look.trees);
  paintLetters(context, f, look);
}

export function wallArtTexture(art) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = art.pixels[QUALITY.id];
  const context = canvas.getContext("2d");
  const height = canvas.height / art.rows;
  const row = (index) => ({ left: 0, top: height * index, width: canvas.width, height });
  paintMural(context, row(0), art.mural, seeded(art.seed));
  paintNameplate(context, row(1), art.nameplate, art.nameLength);
  Array.from({ length: art.shore.parts }, (_, part) => paintShore(context, row(2 + part), shorePart(art.shore, part), seeded(art.seed + 1 + part)));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = art.anisotropy;
  return map;
}
