const SKIPPED = "WEBGL_multi_draw";

export function drawOneByOne(renderer) {
  const context = renderer.getContext();
  const find = context.getExtension.bind(context);
  context.getExtension = (name) => (name === SKIPPED ? null : find(name));
  return renderer;
}
