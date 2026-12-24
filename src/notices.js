const MOST_NOTICES = 3;

export function showNotice(message) {
  const list = document.getElementById("notices");
  if ([...list.children].some((item) => item.dataset.message === message)) return;
  const item = document.createElement("button");
  const text = document.createElement("span");
  const close = document.createElement("span");
  item.type = "button";
  item.className = "notice";
  item.dataset.message = message;
  text.textContent = message;
  close.className = "notice-close";
  close.textContent = "關閉";
  item.append(text, close);
  item.addEventListener("click", () => item.remove());
  list.append(item);
  while (list.children.length > MOST_NOTICES) list.firstElementChild.remove();
}
