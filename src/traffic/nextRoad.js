import { KINDS, STAGE } from "./trafficConfig.js";
import { passesBy } from "./routeMath.js";

export function pickNext(car, net, usable, player, roll, avoid = null) {
  const lane = net.lanes[car.route.lane];
  const width = KINDS[car.kind].needs;
  const open = (id) => id !== avoid && usable(id, width);
  const outs = lane.outs.filter(open).map((id) => net.lanes[id]);
  const end = lane.points.at(-1);
  if (outs.length === 0) return Math.hypot(end[0] - player.x, end[1] - player.z) < STAGE.out && lane.twin !== null && open(lane.twin) ? net.lanes[lane.twin] : null;
  const last = lane.dirs.at(-1);
  const weights = outs.map((out) => {
    const straight = 1.2 + last[0] * out.dirs[0][0] + last[1] * out.dirs[0][1];
    const [ex, ez] = out.points.at(-1);
    const dead = !out.useful && Math.hypot(ex - player.x, ez - player.z) < STAGE.out ? 0.02 : 1;
    const homeward = Math.hypot(ex - player.x, ez - player.z) < Math.hypot(end[0] - player.x, end[1] - player.z) + 20 ? 1.8 : 1;
    const close = passesBy(out.points, player, STAGE.close.within) ? STAGE.close.turn : 1;
    return straight * dead * homeward * close * (out.road.class === "lane" ? 1 : 1.6);
  });
  let left = roll * weights.reduce((sum, value) => sum + value, 0);
  return outs[weights.findIndex((value) => (left -= value) <= 0)] ?? outs.at(-1);
}
