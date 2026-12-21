import { createRadio } from './music.js';

const monitor = document.querySelector('.monitor');
const channels = JSON.parse(monitor.dataset.channels);
const glass = monitor.querySelector('.glass');
const picture = glass.querySelector('img');
let channel = 0;
async function tune(step) {
  channel = (channel + step + channels.length) % channels.length;
  const next = channels[channel];
  const preload = new Image();
  preload.src = next.src;
  try { await preload.decode(); } catch { return; }
  if (next !== channels[channel]) return;
  Object.assign(picture,{src:next.src,alt:next.alt,width:next.width,height:next.height});
  glass.querySelector('span').textContent = next.title;
  glass.href = next.href;
  glass.classList.remove('switching');
  void picture.offsetWidth;
  glass.classList.add('switching');
}
monitor.querySelectorAll('button').forEach((button,i)=>{
  button.hidden = false;
  button.addEventListener('click',()=>tune(i?1:-1));
});
monitor.addEventListener('keydown', e=>{
  if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
    e.preventDefault(); tune(e.key==='ArrowRight'?1:-1);
  }
});

const cat = document.querySelector('#cat');
const replies = ['prrr…','mrrp!','five more minutes…','zzzz'];
let pets = 0, sleep;
cat.hidden = false;
cat.addEventListener('click',()=>{
  clearTimeout(sleep);
  cat.querySelector('.meow').textContent = replies[pets++ % replies.length];
  cat.classList.remove('purring');
  void cat.offsetWidth;
  cat.classList.add('purring');
  sleep = setTimeout(()=>cat.classList.remove('purring'),2200);
});

const panel = document.querySelector('.radio');
if (window.AudioContext && window.Worker) {
  const radio = createRadio();
  const play = panel.querySelector('.play');
  const volume = panel.querySelector('.volume-toggle');
  const slider = panel.querySelector('input');
  const controls = panel.querySelector('#volume-panel');
  const title = panel.querySelector('.track');
  const progress = panel.querySelector('.playhead');
  panel.hidden = false;
  radio.subscribe(state=>{
    if (title.textContent !== state.title) title.textContent = state.title;
    panel.classList.toggle('playing',state.playing);
    play.setAttribute('aria-label', state.playing ? 'pause radio' : 'play radio');
    progress.style.transform = 'scaleX('+state.time/state.duration+')';
    panel.querySelector('output').value = Math.round(state.volume*100)+'%';
  });
  play.addEventListener('click',()=>panel.classList.contains('playing') ? radio.pause() : radio.play());
  panel.querySelector('.prev').addEventListener('click',radio.previous);
  panel.querySelector('.next').addEventListener('click',radio.next);
  slider.addEventListener('input',()=>radio.setVolume(slider.valueAsNumber/100));
  function adjust(open) {
    volume.setAttribute('aria-expanded',String(open));
    controls.hidden = !open;
    if(open) slider.focus();
  }
  volume.addEventListener('click',()=>adjust(controls.hidden));
  panel.addEventListener('keydown',e=>{
    if (e.key === 'Escape' && !controls.hidden) { adjust(false); volume.focus(); }
  });
  document.addEventListener('pointerdown',e=>{ if (!panel.contains(e.target)) adjust(false); });
  panel.addEventListener('focusout',e=>{ if (!panel.contains(e.relatedTarget)) adjust(false); });
}
