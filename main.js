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

function showPreview(link, point) {
  previewAnchor = link;
  previewTitle.textContent = new URL(link.href).pathname.replace(/^\/|\/$/g, '');
  previewImage.src = link.dataset.repoPreview;

  if (!preview.isConnected) document.body.append(preview);
  preview.hidden = false;

  const anchor = point && link.classList.contains('card-source')
    ? { left: point.clientX, top: point.clientY, bottom: point.clientY }
    : link.getBoundingClientRect();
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

function schedulePreview(link, point) {
  hidePreview();
  previewAnchor = link;
  previewTimer = setTimeout(() => showPreview(link, point), point ? 440 : 180);
}

function scheduleHide(link) {
  if (link !== previewAnchor) return;
  clearTimeout(previewTimer);
  previewTimer = setTimeout(hidePreview, 150);
}

for (const link of document.querySelectorAll('a[data-repo-preview]')) {
  link.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') schedulePreview(link, event);
  });
  link.addEventListener('pointerleave', () => scheduleHide(link));
  link.addEventListener('focus', () => {
    if (link.matches(':focus-visible')) schedulePreview(link);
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
