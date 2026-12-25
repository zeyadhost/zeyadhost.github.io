const panel = document.querySelector('#sound-panel');
const toggle = document.querySelector('#audio-toggle');
const listen = panel.querySelector('#listen');
const effects = panel.querySelector('.effects');
const volume = panel.querySelector('input');
const tracks = [...panel.querySelectorAll('[data-track]')];
const error = panel.querySelector('[role=status]');
const music = new Audio();
music.preload = 'none';

function read(key, fallback) {
  try { return localStorage.getItem('sound.' + key) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('sound.' + key, value); } catch {}
}

// The same detached player survives route swaps. Save its position for hard reloads.
let index = 0;
let position = 0;
let paused = false;
let needsGesture = false;
function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem('track'));
    if (tracks[saved?.index] && Number.isFinite(saved.time)) {
      index = saved.index;
      position = saved.time;
    }
  } catch {}
  paused = read('paused') === 'true';
  tracks.forEach((track, i) => track.hidden = i !== index);
  volume.value = read('volume', '20');
  music.volume = Number(volume.value) / 100;
  effects.setAttribute('aria-checked', read('effects', 'true'));
}

function update() {
  const playing = !music.paused && !music.ended;
  listen.toggleAttribute('data-playing', playing);
  toggle.toggleAttribute('data-playing', playing && music.volume > 0);
  listen.setAttribute('aria-label', playing ? 'pause music' : 'play music');
}

// A failed media request can leave paused=false even when nothing is playing.
function failed() {
  music.pause();
  error.hidden = false;
  update();
}
music.onerror = failed;

async function play() {
  if (document.hidden || paused) return;
  needsGesture = false;
  const url = '/sounds/' + tracks[index].dataset.track + '.mp3';
  if (music.getAttribute('src') !== url || music.error) music.src = url;
  if (position) music.currentTime = position;
  error.hidden = true;
  try {
    await music.play();
    position = 0;
  } catch (reason) {
    // A fresh visit can require a real user gesture before audible playback.
    if (reason.name === 'NotAllowedError') needsGesture = true;
    else if (reason.name !== 'AbortError') failed();
  }
  update();
}

function next() {
  tracks[index].hidden = true;
  index = (index + 1) % tracks.length;
  tracks[index].hidden = false;
  position = 0;
  paused = false;
  save('paused', paused);
  play();
}

listen.onclick = () => {
  paused = !music.paused;
  save('paused', paused);
  if (music.paused) play();
  else music.pause();
};
panel.querySelector('#skip-track').onclick = next;
music.onended = next;
music.onplay = music.onpause = update;
volume.oninput = () => {
  music.volume = Number(volume.value) / 100;
  save('volume', volume.value);
  update();
};
effects.onclick = () => {
  const enabled = effects.getAttribute('aria-checked') !== 'true';
  effects.setAttribute('aria-checked', enabled);
  save('effects', enabled);
};

const sounds = {};
function cue(name) {
  if (effects.getAttribute('aria-checked') !== 'true') return;
  const clip = sounds[name] ??= new Audio('/sounds/' + name + '.wav');
  clip.volume = name === 'click' ? .22 : .32;
  clip.currentTime = 0;
  clip.play().catch(() => {});
}
// A browser that denied autoplay can accept the next real key, click or tap.
document.addEventListener('keydown', event => {
  if (needsGesture && event.isTrusted && !event.repeat && !event.metaKey && !event.ctrlKey &&
      !event.altKey && event.key !== 'Escape' && !event.target.closest('#sound-panel, #audio-toggle')) play();
});
document.addEventListener('click', event => {
  if (!event.isTrusted || event.target.closest('video, input, #sound-panel, #audio-toggle')) return;
  if (needsGesture) play();
  const control = event.target.closest('button, a, summary');
  if (!control) return;
  const swipe = control.matches('.stamp button, [data-theme-toggle], .lightbox-controls button, .mast nav a');
  cue(swipe ? 'swish' : 'click');
});

function remember() {
  const time = music.currentTime || position;
  try { sessionStorage.setItem('track', JSON.stringify({index, time})); } catch {}
  music.pause();
}
window.addEventListener('pagehide', remember);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) remember();
  else if (error.hidden && music.paused) play();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    restore();
    play();
  }
});
toggle.disabled = false;
restore();
play();
