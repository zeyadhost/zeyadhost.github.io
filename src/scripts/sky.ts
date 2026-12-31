import { getTimes } from 'suncalc';

const hero = document.querySelector<HTMLElement>('.hero')!;
const frame = hero.querySelector<HTMLElement>('.landscape')!;
const dunes = hero.querySelector<HTMLElement>('.dunes')!;
const distance = hero.querySelector<HTMLElement>('.distance')!;
const sun = hero.querySelector<HTMLButtonElement>('.sun')!;
const clockArea = hero.querySelector<HTMLElement>('.location')!;
const title = hero.querySelector<HTMLElement>('.identity')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

type Sky = { x: number; y: number; height: number; dark: number };
const original: Sky = { x: .3316, y: .4923, height: .14, dark: 0 };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (t: number, min = 0, max = 1) => Math.max(min, Math.min(t, max));
function smooth(from: number, to: number, value: number) {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

// Heights sampled along the distant peaks, in the 1280 × 851 reference photo.
const peaks = [315, 346, 377, 410, 446, 466, 459, 441, 443, 451, 472, 474, 468, 448, 472, 478, 501];
function ridge(x: number) {
  const i = x * (peaks.length - 1);
  const back = mix(peaks[Math.floor(i)], peaks[Math.ceil(i)], i % 1) / 851;
  const near = .37 + .62 * x - (reduced.matches ? 0 : .038);
  return Math.min(near, back);
}

// Measure the crop once on resize. The light lives in photo coordinates, even during parallax.
function measure() {
  const rect = dunes.getBoundingClientRect();
  const crop = frame.getBoundingClientRect();
  return {
    left: (crop.left - rect.left) / rect.width,
    width: crop.width / rect.width,
    ceiling: (clockArea.getBoundingClientRect().bottom + 10 - rect.top) / rect.height + .04,
    floor: (title.getBoundingClientRect().top - rect.top) / rect.height - .066,
  };
}
let view = measure();
function arc(x: number) {
  const low = Math.min(ridge(x), view.floor) - .008;
  const high = Math.min(view.ceiling, low - .04);
  return { low, high, peak: Math.max(high, low - .247) };
}

// SunCalc takes UTC instants. These are Qena's coordinates, regardless of the visitor's time zone.
const times = (stamp: number) => getTimes(new Date(stamp), 26.16418, 32.72671);
function localSky(now: number): Sky {
  const today = times(now);
  const rise = today.sunrise!.getTime();
  const set = today.sunset!.getTime();
  const day = 86_400_000;
  let start = rise, end = set;
  if (now < rise) {
    start = times(now - day).sunset!.getTime();
    end = rise;
  } else if (now > set) {
    start = set;
    end = times(now + day).sunrise!.getTime();
  }
  const night = now < rise || now > set;
  const progress = (now - start) / (end - start);
  const dark = night ? clamp(Math.min(now - start, end - now) / 3_600_000) : 0;
  const x = view.left + view.width * mix(.31, .76, night ? progress : 1 - progress);
  const { low, peak } = arc(x);
  const height = Math.sin(Math.PI * progress);
  const y = mix(low, peak, night ? .55 * height + .24 * dark : height);
  return { x, y, height: night ? 0 : height, dark };
}

let current = original;
let live = original;
let returning = 0;
let timer = 0;
let drag: { id: number; x: number; y: number; start: Sky; rect: DOMRect; travel: number } | undefined;

function paint(scene: Sky) {
  current = scene;
  const { x, y, height, dark } = scene;
  const day = smooth(.14, .86, height);
  const twilight = smooth(0, .57, dark);
  const style = dunes.style;
  style.setProperty('--x', x * 100 + 'cqw');
  style.setProperty('--y', y * 100 + 'cqh');
  hero.style.setProperty('--day', String(day));
  const dawn = smooth(.48, .74, (x - view.left) / view.width);
  style.setProperty('--dawn', String(dawn * (1 - day)));
  style.setProperty('--twilight', String(twilight));
  style.setProperty('--night', String(smooth(.27, 1, dark)));
  const label = dark > .6 ? 'Move the moon' : 'Move the sun';
  if (sun.ariaLabel !== label) sun.ariaLabel = label;
}

function stopPreview() {
  cancelAnimationFrame(returning);
  clearTimeout(timer);
  timer = returning = 0;
}

function moveTo(target: Sky) {
  const start = current;
  const began = performance.now();
  function step(now: number) {
    const t = reduced.matches ? 1 : smooth(0, 1100, now - began);
    paint({
      x: mix(start.x, target.x, t), y: mix(start.y, target.y, t),
      height: mix(start.height, target.height, t), dark: mix(start.dark, target.dark, t),
    });
    returning = t === 1 ? 0 : requestAnimationFrame(step);
  }
  stopPreview();
  step(began);
}

function resumeLater() {
  clearTimeout(timer);
  timer = window.setTimeout(() => moveTo(live), 5000);
}

function preview(x: number, y: number, darkness: number) {
  x = clamp(x, view.left + .05, view.left + view.width - .05);
  const { low, high, peak } = arc(x);
  // Pulling past the ridge previews dusk without losing the handle behind the sand.
  const dark = Math.max(darkness, clamp((y - low) / .16));
  const height = clamp((low - y) / (low - peak));
  paint({ x, y: clamp(y, high, low - dark * .035), height, dark });
}

sun.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || drag) return;
  stopPreview();
  sun.setPointerCapture(event.pointerId);
  drag = {
    id: event.pointerId, x: event.clientX, y: event.clientY, start: current,
    rect: distance.getBoundingClientRect(), travel: 0,
  };
});
sun.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  drag.travel = Math.max(drag.travel, Math.hypot(dx, dy));
  if (drag.travel < 3) return;
  const { rect } = drag;
  const fade = smooth(0, rect.height * .16, drag.travel);
  preview(drag.start.x + dx / rect.width, drag.start.y + dy / rect.height, drag.start.dark * (1 - fade));
});
sun.addEventListener('lostpointercapture', event => {
  if (drag?.id !== event.pointerId) return;
  if (drag.travel >= 3) resumeLater();
  drag = undefined;
});
sun.addEventListener('click', event => {
  if (event.detail && timer) return;
  moveTo(original);
  resumeLater();
});
sun.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    moveTo(live);
    return;
  }
  const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
  const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
  if (!dx && !dy) return;
  event.preventDefault();
  stopPreview();
  const rect = distance.getBoundingClientRect();
  // After reaching the ridge, keep stepping through twilight while the disc stays in reach.
  const dark = current.dark > 0 ? clamp(current.dark + dy * .2) : 0;
  preview(current.x + dx * 24 / rect.width, current.y + dy * 24 / rect.height, dark);
  resumeLater();
});

export function syncSky(now: Date) {
  // Resizing or releasing the disc should return to the same minute shown on the clock.
  live = localSky(Math.floor(now.getTime() / 60_000) * 60_000);
  if (!drag && !returning && !timer) paint(live);
}

sun.disabled = false;
sun.title = 'Drag to move · Click for sunset';
new ResizeObserver(() => {
  view = measure();
  syncSky(new Date());
}).observe(frame);
reduced.addEventListener('change', () => syncSky(new Date()));
