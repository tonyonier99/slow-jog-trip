const SILENT = "bike";

export function heardFrom({ x, z, yaw }, cars) {
  const [rightX, rightZ] = [Math.cos(yaw), -Math.sin(yaw)];
  return cars.filter(({ kind }) => kind !== SILENT).map((car) => {
    const [dx, dz] = [car.x - x, car.z - z];
    const away = Math.hypot(dx, dz);
    return { kind: car.kind, away, side: away > 0 ? (dx * rightX + dz * rightZ) / away : 0, speed: Math.abs(car.v) };
  }).sort((a, b) => a.away - b.away);
}
