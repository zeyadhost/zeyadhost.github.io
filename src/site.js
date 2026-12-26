import { onPage } from './on-page';

// A local destination preview. Never request a third-party favicon or page.
onPage('.destination', (preview, signal) => {
  const triggers = document.querySelectorAll('a.inline-link:not([data-discord]), .actions a, .tools a, .meta a, .archive a[href^="https:"], .collection a, .badges a');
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
    if (!link.closest('.tools')) {
      const mark = document.createElement('i');
      const style = getComputedStyle(link);
      for (const name of ['--image', '--icon', '--icon-color']) {
        mark.style.setProperty(name, style.getPropertyValue(name));
      }
      preview.prepend(mark);
    }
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
    }, { signal });
    link.addEventListener('pointerleave', hide, { signal });
    link.addEventListener('focus', () => { if (link.matches(':focus-visible')) show(link); }, { signal });
    link.addEventListener('blur', hide, { signal });
    link.addEventListener('click', hide, { signal });
  }
  window.addEventListener('scroll', hide, { passive:true, signal });
  window.addEventListener('resize', hide, { signal });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); }, { signal });
  signal.addEventListener('abort', hide);
});
