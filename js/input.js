const actions = new Map([
  ["forward", { step: 1 }],
  ["backward", { step: -1 }],
  ["left", { turn: -1 }],
  ["right", { turn: 1 }],
]);

const keys = new Map([
  ["KeyW", "forward"],
  ["KeyS", "backward"],
  ["KeyA", "left"],
  ["KeyD", "right"],
]);

export function bindInputs(touchControls, onAction) {
  window.addEventListener("keydown", (event) => {
    const action = actions.get(keys.get(event.code));
    if (!action || event.ctrlKey || event.metaKey || event.altKey) return;

    event.preventDefault();
    if (!event.repeat) onAction(action);
  });

  touchControls.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    const action = actions.get(button?.dataset.action);
    if (action) onAction(action);
  });
}
