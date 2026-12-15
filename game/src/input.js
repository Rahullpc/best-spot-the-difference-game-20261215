// Mouse + full keyboard play. Coordinates are mapped into the 1280x720 stage.
export function attachInput(canvas, H) {
  const toStage = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
  };
  canvas.addEventListener('pointermove', (e) => H.move(toStage(e)));
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); H.click(toStage(e)); });
  canvas.addEventListener('pointerleave', () => H.leave());
  window.addEventListener('keydown', (e) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'];
    if (keys.includes(e.key)) e.preventDefault();
    H.key(e.key, e.repeat);
  });
}
