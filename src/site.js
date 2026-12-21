const root = document.documentElement;
const clock = document.querySelector('.clock time');
const format = new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit'});
const tick = () => { clock.textContent = format.format(new Date()); };
tick();
setInterval(tick, 10000);

function remember(key, value) {
  root.dataset[key] = value;
  try { localStorage.setItem(key, value); } catch {}
}

const lights = document.querySelector('#lights');
lights.hidden = false;
lights.setAttribute('aria-pressed', String(root.dataset.sky==='night'));
lights.addEventListener('click', () => {
  const night = root.dataset.sky !== 'night';
  // Hold the old scene in place until the other illustration can actually paint.
  const overlay = document.querySelector('.midnight');
  if (overlay && !document.querySelector('.art.painted')) {
    document.querySelector(night ? '.sunset' : '.midnight').classList.add('painted');
    overlay.style.opacity = night ? '0' : '1';
    const scene = new Image();
    const name = night ? 'midnight' : 'rooftop';
    scene.src = '/' + name + (matchMedia('(max-width:47rem)').matches ? '-mobile.webp' : '.webp');
    scene.decode().catch(() => {
      // Keep the current artwork on a failed request, and allow the next click to retry.
      remember('sky',night?'dusk':'night');
      lights.setAttribute('aria-pressed',String(!night));
      document.querySelector('.art.painted').classList.remove('painted');
    }).finally(() => overlay.style.removeProperty('opacity'));
  }
  remember('sky',night?'night':'dusk');
  lights.setAttribute('aria-pressed',String(night));
});

const control = document.querySelector('button[data-motion]');
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
function motion() {
  const still = root.dataset.motion === 'still';
  control.hidden = motionQuery.matches;
  control.textContent = still?'resume motion':'pause motion';
  if (motionQuery.matches || still) {
    document.querySelectorAll('[data-arrive]').forEach(el=>el.classList.remove('arriving'));
  }
}
control.addEventListener('click',()=>{remember('motion',root.dataset.motion==='still'?'on':'still'); motion();});
motionQuery.addEventListener('change', motion);
motion();
if ('IntersectionObserver' in window && !motionQuery.matches && root.dataset.motion !== 'still') {
  // The observer's first batch already tells us what's on screen. Don't force layout at startup.
  let initial = true;
  const watch = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
      if (!initial && entry.isIntersecting) entry.target.classList.add('arriving');
      watch.unobserve(entry.target);
    }
    initial = false;
  },{rootMargin:'0px 0px 8% 0px'});
  document.querySelectorAll('[data-arrive]').forEach(el=>watch.observe(el));
}
const open = document.querySelector('#find-page');
const dialog = document.querySelector('#lookup');
const field = dialog.querySelector('input');
const items = [...dialog.querySelectorAll('li')];
function filter() {
  for (const item of items) item.hidden = !item.textContent.toLowerCase().includes(field.value.trim().toLowerCase());
  dialog.querySelector('p').hidden = items.some(item=>!item.hidden);
  dialog.querySelector('ul').scrollTop = 0;
}
function show() {
  dialog.showModal();
  field.value = '';
  filter();
  field.focus();
}
open.hidden = false;
open.addEventListener('click',show);
field.addEventListener('input',filter);
dialog.addEventListener('click', e=>{
  if (e.target.closest('a') || e.target===dialog && (e.clientX<dialog.getBoundingClientRect().left || e.clientX>dialog.getBoundingClientRect().right || e.clientY<dialog.getBoundingClientRect().top || e.clientY>dialog.getBoundingClientRect().bottom)) dialog.close();
});
document.addEventListener('keydown', e=>{
  if ((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k') {
    e.preventDefault();
    if (!document.querySelector('dialog[open]:not(#lookup)')) dialog.open ? dialog.close() : show();
    return;
  }
  if (!dialog.open) return;
  const links = items.filter(item=>!item.hidden).map(item=>item.firstElementChild);
  const i = links.indexOf(document.activeElement);
  if (e.key==='Enter' && document.activeElement===field) links[0]?.click();
  if (e.key!=='ArrowDown' && e.key!=='ArrowUp') return;
  e.preventDefault();
  const next = e.key==='ArrowDown'?i+1:i-1;
  (next<0 || next>=links.length ? field : links[next]).focus();
});
