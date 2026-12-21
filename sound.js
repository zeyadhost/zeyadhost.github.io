// The keyboard is a small browser instrument. Only play on explicit input.
function setupSound(instrument) {
  const hint = document.querySelector('.instruction');
  hint.hidden = false;
  if (!window.AudioContext) {
    hint.textContent = 'sound unavailable';
    return;
  }
  const notes = [...instrument.querySelectorAll('[data-note]')];
  let audio;
  const timers = new Map();
  function play(key) {
    audio ||= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
    const now = audio.currentTime;
    const frequency = 440 * 2 ** ((notes.indexOf(key) - 9) / 12);
    for (const [harmonic, level] of [[1, .13], [2, .04], [3, .015]]) {
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.frequency.value = frequency * harmonic;
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(level, now + .008);
      volume.gain.exponentialRampToValueAtTime(.0001, now + 1.3 / Math.sqrt(harmonic));
      tone.connect(volume).connect(audio.destination);
      tone.start();
      tone.stop(now + 1.35);
    }
    key.classList.add('down');
    clearTimeout(timers.get(key));
    timers.set(key, setTimeout(() => key.classList.remove('down'), 190));
  }
  // Keep the octave a single tab stop, even after playing with the mouse.
  function select(key) {
    for (const note of notes) {
      if (note === key) note.removeAttribute('tabindex');
      else note.tabIndex = -1;
    }
  }
  select(notes[0]);
  for (const key of notes) {
    key.addEventListener('focus', () => select(key));
    key.disabled = false;
    key.addEventListener('click', () => play(key));
  }
  // Letter shortcuts only belong to the instrument while a key has focus.
  instrument.querySelector('.keys').addEventListener('keydown', event => {
    if (event.repeat || event.altKey || event.metaKey || event.ctrlKey) return;
    const i = notes.indexOf(event.target);
    const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: notes.length - 1 }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      notes[(next + notes.length) % notes.length].focus();
      return;
    }
    const key = notes.find(item => item.dataset.key === event.key.toLowerCase());
    if (!key) return;
    event.preventDefault();
    play(key);
  });
}

setupSound(document.querySelector('.octave'));
