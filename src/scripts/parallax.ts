const hero = document.querySelector<HTMLElement>('.hero')!;
const dunes = hero.querySelector<HTMLElement>('.dunes')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

let visible = false;
let frame = 0;
let last = 0;
let targetX = 0, targetY = 0;
let x = 0, y = 0;

function requestFrame() {
  if (!frame && visible && !document.hidden && !reduced.matches) {
    frame = requestAnimationFrame(render);
  }
}

function render(now: number) {
  frame = 0;
  const dt = Math.min((now - last) / 1000, .05);
  last = now;

  // Match Snowhite's easing at any refresh rate. Scroll follows the page directly.
  const ease = 1 - Math.exp(-5 * dt);
  x += (targetX - x) * ease;
  y += (targetY - y) * ease;
  if (Math.abs(targetX - x) < .0005) x = targetX;
  if (Math.abs(targetY - y) < .0005) y = targetY;

  const dx = Math.min(hero.clientWidth * .006, 12) * x;
  const dy = Math.min(hero.clientHeight * .006, 7) * y;
  const scroll = Math.max(0, window.scrollY);
  dunes.style.setProperty('--dx', `${dx}px`);
  dunes.style.setProperty('--dy', `${dy}px`);
  dunes.style.setProperty('--scroll', `${scroll}px`);
  if (x !== targetX || y !== targetY) requestFrame();
}

// Stop any residual easing at the grab point so the light stays under the pointer.
hero.addEventListener('pointerdown', () => {
  targetX = x;
  targetY = y;
});
hero.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || event.buttons || reduced.matches) return;
  targetX = 2 * event.clientX / hero.clientWidth - 1;
  targetY = 2 * (event.clientY + window.scrollY) / hero.clientHeight - 1;
  requestFrame();
});
hero.addEventListener('pointerleave', () => {
  targetX = targetY = 0;
  requestFrame();
});

function syncMotion() {
  if (!visible || document.hidden || reduced.matches) {
    cancelAnimationFrame(frame);
    frame = 0;
    targetX = targetY = x = y = 0;
  } else {
    requestFrame();
  }
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncMotion();
}).observe(hero);
new ResizeObserver(requestFrame).observe(hero);
window.addEventListener('scroll', requestFrame, { passive: true });
document.addEventListener('visibilitychange', syncMotion);
reduced.addEventListener('change', syncMotion);
