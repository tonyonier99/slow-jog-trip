let screen = null;

export const lower = (next) => {
  screen = next;
};
export const isDown = () => screen !== null;
export const goesOn = () => screen?.goesOn === true;

export function lift() {
  screen?.done();
  screen = null;
}

export function failOn(message) {
  screen?.failed(message);
  return screen !== null;
}
