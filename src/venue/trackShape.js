const DEG = Math.PI / 180;
const HALF_TURN = Math.PI;

function frameOf([cx, cz], axisDeg) {
  const along = [Math.cos(axisDeg * DEG), Math.sin(axisDeg * DEG)];
  const inward = [along[1], -along[0]];
  const world = (u, w) => [cx + u * along[0] + w * inward[0], cz + u * along[1] + w * inward[1]];
  const local = (x, z) => [(x - cx) * along[0] + (z - cz) * along[1], (x - cx) * inward[0] + (z - cz) * inward[1]];
  const turned = (u, w) => [u * along[0] + w * inward[0], u * along[1] + w * inward[1]];
  return { world, local, turned };
}

const yawOf = ([dx, dz]) => Math.atan2(-dx, -dz);

function pieceAt(straight, radius, distance) {
  const lap = 2 * straight + 2 * HALF_TURN * radius;
  const along = ((distance % lap) + lap) % lap;
  const bend = HALF_TURN * radius;
  if (along < straight) return { part: "home", u: along - straight / 2, w: -radius, heading: [1, 0] };
  if (along < straight + bend) return bendPiece(straight / 2, radius, (along - straight) / radius, 1);
  if (along < 2 * straight + bend) return { part: "back", u: straight / 2 - (along - straight - bend), w: radius, heading: [-1, 0] };
  return bendPiece(-straight / 2, radius, (along - 2 * straight - bend) / radius, -1);
}

function bendPiece(centre, radius, angle, sign) {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  return { part: sign > 0 ? "far" : "near", u: centre + sign * radius * sin, w: -sign * radius * cos, heading: [sign * cos, sign * sin] };
}

function placeOf(straight, u, w) {
  const half = straight / 2;
  if (Math.abs(u) <= half) {
    const radius = Math.abs(w);
    return w < 0 ? { radius, along: u + half, heading: [1, 0] } : { radius, along: straight + HALF_TURN * radius + (half - u), heading: [-1, 0] };
  }
  const sign = u > 0 ? 1 : -1;
  const [du, radius] = [u - sign * half, Math.hypot(u - sign * half, w)];
  const angle = Math.atan2(sign * du, -sign * w);
  const before = sign > 0 ? straight : 2 * straight + HALF_TURN * radius;
  return { radius, along: before + radius * angle, heading: [sign * Math.cos(angle), sign * Math.sin(angle)] };
}

export function trackShape({ straight, radius, lanes, laneWidth, centre, axisDeg }) {
  const frame = frameOf(centre, axisDeg);
  const width = lanes * laneWidth;
  const lapOf = (offset) => 2 * straight + 2 * HALF_TURN * (radius + offset);

  function at(offset, distance, outward = 0) {
    const piece = pieceAt(straight, radius + offset, distance);
    const [x, z] = frame.world(piece.u + outward * piece.heading[1], piece.w - outward * piece.heading[0]);
    const heading = frame.turned(...piece.heading);
    return { x, z, heading, yaw: yawOf(heading), part: piece.part };
  }

  function rib(along, offset) {
    const { u, w, heading } = pieceAt(straight, radius, along);
    return frame.world(u + offset * heading[1], w - offset * heading[0]);
  }

  function locate(x, z) {
    const [u, w] = frame.local(x, z);
    const place = placeOf(straight, u, w);
    const heading = frame.turned(...place.heading);
    const offset = place.radius - radius;
    return { offset, along: place.along, heading, yaw: yawOf(heading), onTrack: offset >= 0 && offset <= width, lane: Math.min(lanes, Math.max(1, Math.floor(offset / laneWidth) + 1)) };
  }

  function ring(offset, stepMeters) {
    const lap = lapOf(offset);
    const count = Math.ceil(lap / stepMeters);
    return Array.from({ length: count }, (_, index) => {
      const { x, z } = at(offset, (index * lap) / count);
      return [x, z];
    });
  }

  const stations = (stepMeters) => {
    const marks = [0, straight, straight + HALF_TURN * radius, 2 * straight + HALF_TURN * radius, lapOf(0)];
    return marks.slice(1).flatMap((end, index) => {
      const start = marks[index];
      const count = Math.max(1, Math.ceil((end - start) / stepMeters));
      return Array.from({ length: count }, (_, step) => start + ((end - start) * step) / count);
    });
  };

  return Object.freeze({ straight, radius, lanes, laneWidth, width, centre, axisDeg, lapOf, at, rib, locate, ring, stations, world: frame.world, local: frame.local, turned: frame.turned });
}
