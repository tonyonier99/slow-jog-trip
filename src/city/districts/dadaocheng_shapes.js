import { pushPanel } from "../detailBuffers.js";

const SHAPE = Object.freeze({ arcSegments: 6, ringLift: 0.012, darkenUnder: 0.6 });

export const at = (frame, s, y, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];

export const facing = (frame, sign = 1) => [frame.out[0] * sign, 0, frame.out[1] * sign];

const arcPoint = ([cs, cy], [rs, ry], angle) => [cs + rs * Math.cos(angle), cy + ry * Math.sin(angle)];

export function pushArch(buffers, frame, arch, colors) {
  const normal = facing(frame);
  const steps = arch.segments ?? SHAPE.arcSegments;
  const [from, to] = arch.span ?? [Math.PI, 0];
  const outer = [arch.radius[0] + arch.band, arch.radius[1] + arch.band];
  const place = ([s, y], lift) => at(frame, s, y, arch.t + lift);
  for (let step = 0; step < steps; step += 1) {
    const [a0, a1] = [from + ((to - from) * step) / steps, from + ((to - from) * (step + 1)) / steps];
    const [i0, i1] = [arcPoint(arch.center, arch.radius, a0), arcPoint(arch.center, arch.radius, a1)];
    if (colors.ring) {
      const [o0, o1] = [arcPoint(arch.center, outer, a0), arcPoint(arch.center, outer, a1)];
      pushPanel(buffers, [place(i0, SHAPE.ringLift), place(o0, SHAPE.ringLift), place(o1, SHAPE.ringLift), place(i1, SHAPE.ringLift)], normal, colors.ring);
    }
    if (colors.fill) pushPanel(buffers, [place(arch.center, 0), place(i0, 0), place(i1, 0), place(arch.center, 0)], normal, colors.fill);
  }
}

function topNormal(frame, [s0, y0], [s1, y1]) {
  const [ds, dy] = [s1 - s0, y1 - y0];
  const length = Math.hypot(ds, dy) || 1;
  return [(-dy / length) * frame.along[0], ds / length, (-dy / length) * frame.along[1]];
}

export function pushProfile(buffers, frame, profile, colors) {
  const { points, base, front, back, band } = profile;
  const lip = front + band.out;
  points.slice(1).forEach((end, index) => {
    const start = points[index];
    const [[s0, y0], [s1, y1]] = [start, end];
    pushPanel(buffers, [at(frame, s0, base, front), at(frame, s1, base, front), at(frame, s1, y1, front), at(frame, s0, y0, front)], facing(frame), colors.body);
    pushPanel(buffers, [at(frame, s0, base, back), at(frame, s1, base, back), at(frame, s1, y1, back), at(frame, s0, y0, back)], facing(frame, -1), colors.body);
    pushPanel(buffers, [at(frame, s0, y0, back), at(frame, s1, y1, back), at(frame, s1, y1, lip), at(frame, s0, y0, lip)], topNormal(frame, start, end), colors.trim);
    pushPanel(buffers, [at(frame, s0, y0 - band.height, lip), at(frame, s1, y1 - band.height, lip), at(frame, s1, y1, lip), at(frame, s0, y0, lip)], facing(frame), colors.trim);
  });
}

export function pushSlope(buffers, frame, [s0, s1], [tHigh, yHigh], [tLow, yLow], color) {
  const [dt, dy] = [tLow - tHigh, yLow - yHigh];
  const length = Math.hypot(dt, dy) || 1;
  const [nt, ny] = dt >= 0 ? [-dy / length, dt / length] : [dy / length, -dt / length];
  const normal = [frame.out[0] * nt, ny, frame.out[1] * nt];
  const corners = [at(frame, s0, yHigh, tHigh), at(frame, s1, yHigh, tHigh), at(frame, s1, yLow, tLow), at(frame, s0, yLow, tLow)];
  pushPanel(buffers, corners, normal, color);
  pushPanel(buffers, corners, normal.map((value) => -value), color.clone().multiplyScalar(SHAPE.darkenUnder));
}

export function pushGableEnd(buffers, frame, s, [tLow, tHigh], [yLow, yHigh], color) {
  const normal = [frame.along[0], 0, frame.along[1]];
  const corners = [at(frame, s, yLow, tLow), at(frame, s, yLow, tHigh), at(frame, s, yHigh, tHigh), at(frame, s, yLow, tLow)];
  pushPanel(buffers, corners, normal, color);
  pushPanel(buffers, corners, normal.map((value) => -value), color);
}

export function pushPrism(buffers, [cx, cz], radius, [y0, y1], color, sides) {
  const point = (angle) => [cx + radius * Math.cos(angle), cz + radius * Math.sin(angle)];
  for (let side = 0; side < sides; side += 1) {
    const [a0, a1] = [(side / sides) * Math.PI * 2, ((side + 1) / sides) * Math.PI * 2];
    const middle = (a0 + a1) / 2;
    const [p, q] = [point(a0), point(a1)];
    pushPanel(buffers, [[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], [Math.cos(middle), 0, Math.sin(middle)], color);
    pushPanel(buffers, [[cx, y1, cz], [p[0], y1, p[1]], [q[0], y1, q[1]], [cx, y1, cz]], [0, 1, 0], color);
  }
}

export function pushFace(buffers, frame, [s0, s1], [y0, y1], t, color, sign = 1) {
  pushPanel(buffers, [at(frame, s0, y0, t), at(frame, s1, y0, t), at(frame, s1, y1, t), at(frame, s0, y1, t)], facing(frame, sign), color);
}

export function pushSideFace(buffers, frame, s, [t0, t1], [y0, y1], color, sign) {
  const normal = [frame.along[0] * sign, 0, frame.along[1] * sign];
  pushPanel(buffers, [at(frame, s, y0, t0), at(frame, s, y0, t1), at(frame, s, y1, t1), at(frame, s, y1, t0)], normal, color);
}

export function pushTop(buffers, frame, [s0, s1], y, [t0, t1], color) {
  pushPanel(buffers, [at(frame, s0, y, t0), at(frame, s1, y, t0), at(frame, s1, y, t1), at(frame, s0, y, t1)], [0, 1, 0], color);
}

export function pushSpandrel(buffers, frame, arch, color) {
  const steps = arch.segments ?? SHAPE.arcSegments;
  const [cs, cy] = arch.center;
  const point = (step) => {
    const angle = Math.PI - (Math.PI * step) / steps;
    return [cs + arch.radius[0] * Math.cos(angle), cy + arch.radius[1] * Math.sin(angle)];
  };
  for (let step = 0; step < steps; step += 1) {
    const [[s0, y0], [s1, y1]] = [point(step), point(step + 1)];
    [1, -1].forEach((sign) => {
      const t = arch.t - (sign < 0 ? arch.thick : 0);
      pushPanel(buffers, [at(frame, s0, y0, t), at(frame, s1, y1, t), at(frame, s1, arch.top, t), at(frame, s0, arch.top, t)], facing(frame, sign), color);
    });
  }
}
