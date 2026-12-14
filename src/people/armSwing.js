const DEG = Math.PI / 180;
const TAU = 2 * Math.PI;

export const SWING = Object.freeze({ fromDeg: -30, toDeg: 50, bendDeg: 18, outward: 0.14, curl: 0.3 });

function swungSide(sign, degrees) {
  const aim = (deg) => [sign * SWING.outward, -Math.cos(deg * DEG), Math.sin(deg * DEG)];
  const reach = (degrees + SWING.bendDeg) * DEG;
  const fore = aim(degrees + SWING.bendDeg);
  return { upper: aim(degrees), fore, palm: { y: fore, z: [0, Math.sin(reach), Math.cos(reach)] } };
}

export const swingDegrees = (seconds, periodSeconds) => (SWING.fromDeg + SWING.toDeg) / 2 - ((SWING.toDeg - SWING.fromDeg) / 2) * Math.cos((TAU * seconds) / periodSeconds);

export const swingingArms = (periodSeconds) => (seconds) => {
  const degrees = swingDegrees(seconds, periodSeconds);
  return { left: swungSide(1, degrees), right: swungSide(-1, degrees) };
};
