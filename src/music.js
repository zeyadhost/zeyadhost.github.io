const panel = document.querySelector('.radio');
const audio = panel.querySelector('audio');
const tracks = [...panel.querySelectorAll('[data-file]')];
const play = panel.querySelector('.play');
const progress = panel.querySelector('.playhead');
const error = panel.querySelector('.radio-error');
const volume = panel.querySelector('.volume-toggle');
const controls = panel.querySelector('#volume-panel');
const slider = controls.querySelector('input');
let index = 0;

function update() {
  const playing = !audio.paused && !audio.ended;
  panel.classList.toggle('playing', playing);
  play.setAttribute('aria-label', playing ? 'pause radio' : 'play radio');
  const fraction = audio.duration ? audio.currentTime / audio.duration : 0;
  progress.style.transform = 'scaleX(' + fraction + ')';
}

async function start() {
  error.hidden = true;
  // Leave the src unset until playback is requested, including on a paused skip.
  if (!audio.hasAttribute('src') || audio.error) audio.src = tracks[index].dataset.file;
  try {
    await audio.play();
  } catch (reason) {
    // A pause or a second skip may interrupt a pending play request.
    if (reason.name !== 'AbortError') error.hidden = false;
  }
  update();
}

function change(step, resume = !audio.paused) {
  audio.pause();
  if (audio.hasAttribute('src')) {
    audio.removeAttribute('src');
    audio.load();
  }
  tracks[index].hidden = true;
  index = (index + step + tracks.length) % tracks.length;
  tracks[index].hidden = false;
  error.hidden = true;
  update();
  if (resume) start();
}

play.addEventListener('click', () => audio.paused ? start() : audio.pause());
panel.querySelector('.prev').addEventListener('click', () => change(-1));
panel.querySelector('.next').addEventListener('click', () => change(1));
audio.addEventListener('ended', () => change(1, true));
for (const event of ['play','pause','timeupdate','durationchange']) audio.addEventListener(event, update);
audio.addEventListener('error', () => {
  if (!audio.hasAttribute('src')) return;
  audio.pause();
  error.hidden = false;
  update();
});
window.addEventListener('pagehide', () => audio.pause());

function adjust(open) {
  volume.setAttribute('aria-expanded', String(open));
  controls.hidden = !open;
  if (open) slider.focus();
}
function setVolume() {
  audio.volume = slider.valueAsNumber / 100;
  controls.querySelector('output').value = slider.value + '%';
}
slider.addEventListener('input', setVolume);
volume.addEventListener('click', () => adjust(controls.hidden));
panel.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !controls.hidden) {
    adjust(false);
    volume.focus();
  }
});
document.addEventListener('pointerdown', e => { if (!panel.contains(e.target)) adjust(false); });
panel.addEventListener('focusout', e => { if (!panel.contains(e.relatedTarget)) adjust(false); });

setVolume();
update();
panel.hidden = !audio.canPlayType('audio/mpeg');
