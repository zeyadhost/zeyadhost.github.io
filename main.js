const birth = { year: 2013, month: 0, day: 10 };
const today = new Date();
const currentYear = today.getFullYear();
const birthday = new Date(currentYear, birth.month, birth.day);
const age = currentYear - birth.year - Number(today < birthday);

for (const counter of document.querySelectorAll('[data-age-since]')) {
  const since = Number(counter.dataset.ageSince);
  counter.textContent = Math.abs(age - since);
}

const preview = document.createElement('div');
preview.className = 'repo-preview';
preview.hidden = true;
preview.setAttribute('aria-hidden', 'true');

const previewImage = document.createElement('img');
previewImage.alt = '';
const previewCaption = document.createElement('div');
previewCaption.className = 'repo-preview-caption';
const previewTitle = document.createElement('strong');
const previewHost = document.createElement('span');
previewHost.textContent = 'github.com';
previewCaption.append(previewTitle, previewHost);
preview.append(previewImage, previewCaption);

let previewTimer;
let previewAnchor;

function hidePreview() {
  clearTimeout(previewTimer);
  preview.hidden = true;
  previewAnchor = null;
}

function showPreview(link) {
  previewAnchor = link;
  previewTitle.textContent = new URL(link.href).pathname.replace(/^\/|\/$/g, '');
  previewImage.src = link.dataset.repoPreview;

  if (!preview.isConnected) document.body.append(preview);
  preview.hidden = false;

  const anchor = link.getBoundingClientRect();
  const gap = 10;
  const width = document.documentElement.clientWidth;
  const left = Math.max(gap, Math.min(anchor.left, width - preview.offsetWidth - gap));
  const below = anchor.bottom + gap;
  const top = below + preview.offsetHeight + gap <= window.innerHeight
    ? below
    : Math.max(gap, anchor.top - preview.offsetHeight - gap);
  preview.style.left = `${left}px`;
  preview.style.top = `${top}px`;
}

function schedulePreview(link, delay) {
  hidePreview();
  previewAnchor = link;
  previewTimer = setTimeout(() => showPreview(link), delay);
}

function scheduleHide(link) {
  if (link !== previewAnchor) return;
  clearTimeout(previewTimer);
  previewTimer = setTimeout(hidePreview, 150);
}

for (const link of document.querySelectorAll('a[data-repo-preview]')) {
  link.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') schedulePreview(link, 440);
  });
  link.addEventListener('pointerleave', () => scheduleHide(link));
  link.addEventListener('focus', () => {
    if (link.matches(':focus-visible')) schedulePreview(link, 180);
  });
  link.addEventListener('blur', () => scheduleHide(link));
}

preview.addEventListener('pointerenter', () => clearTimeout(previewTimer));
preview.addEventListener('pointerleave', () => scheduleHide(previewAnchor));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') hidePreview();
});
window.addEventListener('scroll', () => {
  if (!preview.hidden) hidePreview();
}, { passive: true });
window.addEventListener('resize', hidePreview);

const homeNav = [...document.querySelectorAll('.site-nav a[href^="#"]')].map(link => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
})).filter(item => item.section);

if (homeNav.length) {
  let active = homeNav.find(item => item.link.hasAttribute('aria-current'));
  let navFrame = 0;

  function updateNav() {
    navFrame = 0;
    const readingLine = Math.min(window.innerHeight * .25, 160);
    const atEnd = window.scrollY > 0 && document.documentElement.scrollHeight - window.innerHeight - window.scrollY <= 2;
    const current = atEnd
      ? homeNav.at(-1)
      : homeNav.findLast(item => item.section.getBoundingClientRect().top <= readingLine) || homeNav[0];
    if (current === active) return;
    active?.link.removeAttribute('aria-current');
    current.link.setAttribute('aria-current', 'location');
    active = current;
  }

  function scheduleNavUpdate() {
    if (!navFrame) navFrame = requestAnimationFrame(updateNav);
  }

  for (const event of ['scroll', 'resize', 'pageshow']) {
    window.addEventListener(event, scheduleNavUpdate, { passive: true });
  }
  scheduleNavUpdate();
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let scrollFrame = 0;
let scrollDestination = 0;
let scrollPosition = 0;
let lastAppliedScroll = 0;
let lastScrollTime = 0;

function stopWheelScroll() {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
}

function animateWheelScroll(now) {
  if (Math.abs(window.scrollY - lastAppliedScroll) > 1) {
    stopWheelScroll();
    return;
  }

  const elapsed = Math.max(0, Math.min(now - lastScrollTime, 50));
  lastScrollTime = now;
  scrollPosition += (scrollDestination - scrollPosition) * (1 - Math.exp(-elapsed / 85));
  const settling = Math.abs(scrollDestination - scrollPosition) < 1;
  window.scrollTo({ top: settling ? scrollDestination : scrollPosition, behavior: 'instant' });
  lastAppliedScroll = window.scrollY;
  scrollFrame = settling ? 0 : requestAnimationFrame(animateWheelScroll);
}

function hasNestedScroll(event) {
  return event.composedPath().some(element => (
    element instanceof HTMLElement
    && element !== document.scrollingElement
    && element !== document.body
    && (
      element.matches('input, select, textarea, [contenteditable]')
      || (element.scrollHeight > element.clientHeight && /^(auto|scroll|overlay)$/.test(getComputedStyle(element).overflowY))
    )
  ));
}

window.addEventListener('wheel', event => {
  if (reducedMotion.matches || event.defaultPrevented || !event.cancelable || !event.deltaY
    || event.deltaX || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || hasNestedScroll(event)) return;

  const y = window.scrollY;
  const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
    : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
  const delta = event.deltaY * unit;
  const sameDirection = Math.sign(scrollDestination - y) === Math.sign(delta);
  const continuing = scrollFrame && Math.abs(y - lastAppliedScroll) <= 1 && sameDirection;
  const start = continuing ? scrollDestination : y;
  const page = document.scrollingElement;
  const limit = page.scrollHeight - page.clientHeight;
  const destination = Math.max(0, Math.min(start + delta, limit));
  if (!continuing && destination === y) return;

  event.preventDefault();
  scrollDestination = destination;
  if (!continuing) {
    stopWheelScroll();
    scrollPosition = lastAppliedScroll = y;
    lastScrollTime = performance.now();
    scrollFrame = requestAnimationFrame(animateWheelScroll);
  }
}, { passive: false });

for (const event of ['keydown', 'pointerdown', 'touchstart', 'hashchange']) {
  window.addEventListener(event, stopWheelScroll, { passive: true });
}
reducedMotion.addEventListener('change', stopWheelScroll);

const soundToggle = document.querySelector('.sound-footer button');
const Audio = window.AudioContext || window.webkitAudioContext;
if (soundToggle && Audio) {
  const key = 'portfolio-ui-sound';
  let enabled = false;
  let loading = false;
  try { enabled = localStorage.getItem(key) === 'on'; } catch {}
  soundToggle.setAttribute('aria-pressed', String(enabled));
  soundToggle.parentElement.hidden = false;

  async function loadSound(event) {
    const toggled = event.target === soundToggle;
    if (loading || (!enabled && !toggled)) return;
    if (enabled && toggled) {
      enabled = false;
      try { localStorage.setItem(key, 'off'); } catch {}
      soundToggle.setAttribute('aria-pressed', 'false');
      return;
    }
    loading = true;
    try {
      const context = new Audio();
      await context.resume();
      const { setupSound } = await import('./sound.js');
      document.removeEventListener('click', loadSound);
      setupSound(context, soundToggle, key);
    } catch {
      loading = false;
    }
  }

  document.addEventListener('click', loadSound);
}
