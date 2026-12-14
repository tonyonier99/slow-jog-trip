import { NET } from "./netConfig.js";

export function createLocalTransport(room) {
  const channel = new BroadcastChannel(`${NET.channel}:${room}`);
  return {
    send: (text) => channel.postMessage(text),
    listen(handler) {
      channel.onmessage = (event) => handler(event.data);
    },
  };
}
