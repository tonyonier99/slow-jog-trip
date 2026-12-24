export function armedButton(button, label, onConfirm) {
  button.type = "button";
  button.textContent = label;
  button.classList.remove("armed");
  button.onclick = () => {
    if (!button.classList.contains("armed")) {
      button.classList.add("armed");
      button.textContent = "確定刪除";
      return;
    }
    button.disabled = true;
    Promise.resolve(onConfirm()).finally(() => { button.disabled = false; });
  };
  return button;
}
