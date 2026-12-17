const actions = new Map([
  ["KeyW", { step: 1 }],
  ["KeyS", { step: -1 }],
  ["KeyA", { turn: -1 }],
  ["KeyD", { turn: 1 }],
]);

export function bindKeys(onAction) {
  window.addEventListener("keydown", (event) => {
    const action = actions.get(event.code);
    if (!action || event.ctrlKey || event.metaKey || event.altKey) return;

    event.preventDefault();
    if (!event.repeat) onAction(action);
  });
}
