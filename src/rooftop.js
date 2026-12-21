const fallback = document.querySelector('.monitor');
const channels = JSON.parse(fallback.dataset.channels);
const monitor = document.createElement('button');
const tv = document.querySelector('#project-tv');
const scene = tv.querySelector('.zoom-scene');
const openProject = tv.querySelector('a');
let channel = 0;

function tune(step) {
  channel = (channel + step + channels.length) % channels.length;
  const next = channels[channel];
  const {src,alt,width,height} = next;
  for (const screen of [monitor,scene]) {
    const image = screen.querySelector('img');
    Object.assign(image,{src,alt,width,height});
    image.removeAttribute('srcset');
    screen.querySelector('b').textContent = next.title;
    screen.querySelector('small').textContent = (channel+1)+' / '+channels.length;
  }
  openProject.href = next.href;
  scene.classList.remove('switching');
  void scene.offsetWidth;
  scene.classList.add('switching');
}

// Match the two panes of glass, even when the mobile layout crops the skyline.
let zoom, fade, closing = false;
function moveCamera(out) {
  if (out && closing) return;
  closing = out;
  if (out && zoom?.playState === 'running') {
    zoom.reverse();
    fade.reverse();
    zoom.onfinish = ()=>tv.close();
    return;
  }
  zoom?.cancel();
  fade?.cancel();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion==='still') {
    if (out) tv.close();
    return;
  }
  const start = monitor.getBoundingClientRect();
  const end = scene.getBoundingClientRect();
  const x = start.x - end.x + (start.width - end.width)/2;
  const y = start.y - end.y + (start.height - end.height)/2;
  const duration = out ? 290 : 500;
  const direction = out ? 'reverse' : 'normal';
  const transform = `translate(${x}px,${y}px) scale(${start.width/end.width})`;
  zoom = scene.animate([{transform},{transform:'none'}],{
    duration,direction,easing:'cubic-bezier(.22,.78,.23,1)'
  });
  fade = tv.animate([{opacity:0},{opacity:1,offset:.6},{opacity:1}],{duration,direction});
  if (out) zoom.onfinish = ()=>tv.close();
}

if (typeof tv.showModal === 'function') {
  // Without a working dialog the original anchor still leads to the project.
  monitor.className = fallback.className;
  monitor.append(...fallback.childNodes);
  fallback.replaceWith(monitor);
  monitor.setAttribute('aria-haspopup','dialog');
  monitor.setAttribute('aria-labelledby','monitor-title');
  monitor.setAttribute('aria-description','zoom in');
  monitor.addEventListener('click',()=>{
    monitor.focus({preventScroll:true});
    const capture = scene.querySelector('template');
    if (capture) capture.replaceWith(capture.content);
    tv.showModal();
    moveCamera(false);
  });
}
tv.querySelector('.zoom-out').onclick = ()=>moveCamera(true);
tv.onclick = e=>{ if (e.target===tv) moveCamera(true); };
tv.oncancel = e=>{ e.preventDefault(); moveCamera(true); };
tv.querySelector('.back').onclick = ()=>tune(-1);
tv.querySelector('.forward').onclick = ()=>tune(1);
tv.onkeydown = e=>{
  if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
    e.preventDefault();
    tune(e.key==='ArrowRight'?1:-1);
  }
};
let swipe;
scene.onpointerdown = e=>{
  if (!e.isPrimary) return;
  scene.setPointerCapture(e.pointerId);
  swipe = e;
};
scene.onpointerup = e=>{
  if (e.pointerId!==swipe?.pointerId) return;
  const dx = e.clientX - swipe.clientX;
  if (Math.abs(dx)>Math.max(36,Math.abs(e.clientY - swipe.clientY))) tune(dx<0?1:-1);
};
scene.onlostpointercapture = ()=>{swipe=null;};

const cat = document.querySelector('#cat');
const replies = ['prrr…','mrrp!','five more minutes…','zzzz'];
let pets = 0, sleep;
cat.hidden = false;
cat.addEventListener('click',()=>{
  clearTimeout(sleep);
  cat.querySelector('.meow').textContent = replies[pets++ % replies.length];
  cat.classList.remove('purring');
  void cat.offsetWidth;
  cat.classList.toggle('loved',pets%3===0);
  cat.classList.add('purring');
  sleep = setTimeout(()=>cat.classList.remove('purring'),2200);
});
