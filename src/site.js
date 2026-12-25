// A local destination preview. Never request a third-party favicon or page.
const preview = document.querySelector('.destination');
const triggers = document.querySelectorAll('a.inline-link, .actions a, .tools a, .meta a, .archive a[href^="https:"], .collection a, .badges a');
let timer;

function hide() {
  clearTimeout(timer);
  preview.hidden = true;
}

function show(link) {
  hide();
  const host = link.origin === location.origin ? preview.dataset.host : link.hostname;
  const label = link.closest('.tools') ? link.getAttribute('aria-label') : host.replace(/^www\./, '');
  preview.textContent = label;
  const mark = document.createElement('i');
  const style = getComputedStyle(link);
  const image = style.getPropertyValue('--image');
  if (image) {
    mark.className = 'photo';
    mark.style.setProperty('--image', image);
  }
  for (const name of ['--icon','--icon-color']) {
    mark.style.setProperty(name, style.getPropertyValue(name));
  }
  if (!link.closest('.tools')) preview.prepend(mark);
  preview.hidden = false;
  const r = link.getBoundingClientRect();
  const {offsetWidth: w, offsetHeight: h} = preview;
  const x = Math.max(10, Math.min(r.x + (r.width - w) / 2, document.documentElement.clientWidth - w - 10));
  preview.style.left = x + 'px';
  preview.style.top = (r.top > h + 12 ? r.top - h - 6 : r.bottom + 6) + 'px';
}

for (const link of triggers) {
  link.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') timer = setTimeout(() => show(link), 180);
  });
  link.addEventListener('pointerleave', hide);
  link.addEventListener('focus', () => { if (link.matches(':focus-visible')) show(link); });
  link.addEventListener('blur', hide);
  link.addEventListener('click', hide);
}
window.addEventListener('scroll', hide, { passive:true });
window.addEventListener('resize', hide);
document.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
