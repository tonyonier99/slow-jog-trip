let open = null;
const opened = new Promise((resolve) => { open = resolve; });

export const afterScene = () => opened;
export const openAfterScene = () => open();
