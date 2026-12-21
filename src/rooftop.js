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
