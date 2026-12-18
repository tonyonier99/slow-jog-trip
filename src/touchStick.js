const clamp = (value) => Math.max(-1, Math.min(1, value));

export function createStick(base, deadZone) {
  const knob = base.querySelector(".knob");
  let tilt = Object.freeze({ x: 0, y: 0 });

  const show = (next) => {
    tilt = Object.freeze(next);
    const reach = base.clientWidth / 2 - knob.offsetWidth / 2;
    knob.style.transform = `translate(${tilt.x * reach}px, ${-tilt.y * reach}px)`;
  };
  const follow = (event) => {
    const box = base.getBoundingClientRect();
    const half = box.width / 2;
    const [x, y] = [(event.clientX - box.left - half) / half, (box.top + half - event.clientY) / half];
    const length = Math.hypot(x, y);
    show(length > 1 ? { x: x / length, y: y / length } : { x: clamp(x), y: clamp(y) });
  };
  const release = () => show({ x: 0, y: 0 });

  base.addEventListener("pointerdown", (event) => {
    base.setPointerCapture(event.pointerId);
    follow(event);
  });
  base.addEventListener("pointermove", (event) => {
    if (base.hasPointerCapture(event.pointerId)) follow(event);
  });
  base.addEventListener("pointerup", release);
  base.addEventListener("pointercancel", release);

  return () => (Math.hypot(tilt.x, tilt.y) < deadZone ? { x: 0, y: 0 } : tilt);
}
