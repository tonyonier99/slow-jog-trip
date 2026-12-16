import { CITY, MINIMAP } from "./cityConfig.js";

const RAD_TO_DEG = 180 / Math.PI;

function dotsIn(frame) {
  const dots = [];
  return (spots) => {
    while (dots.length < spots.length) {
      const dot = document.createElement("span");
      dot.className = "map-dot";
      frame.append(dot);
      dots.push(dot);
    }
    dots.forEach((dot, index) => {
      dot.hidden = index >= spots.length;
      if (!dot.hidden) dot.style.transform = `translate(${spots[index][0]}px, ${spots[index][1]}px)`;
    });
  };
}

export function createMinimap({ size: planSize, centre: [cx, cz] }) {
  const box = document.getElementById("minimap");
  const map = document.getElementById("minimap-map");
  const arrow = document.getElementById("minimap-arrow");
  const street = document.getElementById("minimap-street");
  const side = planSize * MINIMAP.pixelsPerMeter;
  map.src = CITY.mapUrl;
  map.style.width = `${side}px`;
  map.style.height = `${side}px`;
  document.getElementById("minimap-credit").textContent = CITY.attribution;
  box.hidden = false;
  const showDots = dotsIn(map.parentElement);
  return {
    update(player, streetName, others) {
      const x = (player.x - cx + planSize / 2) * MINIMAP.pixelsPerMeter;
      const y = (player.z - cz + planSize / 2) * MINIMAP.pixelsPerMeter;
      map.style.transform = `translate(${-x}px, ${-y}px)`;
      arrow.style.transform = `translate(-50%, -50%) rotate(${-player.yaw * RAD_TO_DEG}deg)`;
      street.textContent = streetName;
      showDots(others.map((other) => [(other.x - player.x) * MINIMAP.pixelsPerMeter, (other.z - player.z) * MINIMAP.pixelsPerMeter]));
    },
  };
}
