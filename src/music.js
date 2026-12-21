// Original rooftop radio scores. Each row is one bar of eighth notes in MIDI
// pitches, with zero for a rest. The last eight bars answer the opening phrase.
const tracks = [
  {
    title: 'nile at dusk', bpm: 78, swing: .056,
    harmony: ['Dm9', 'G13', 'Cmaj9', 'Am9', 'Fmaj9', 'Em7', 'Dm9', 'G13'],
    melody: [
      [ 0, 76, 77,  0, 81,  0, 79, 76], [74,  0,  0, 71,  0, 69,  0, 0],
      [ 0, 67, 71, 74,  0,  0, 76,  0], [72,  0,  0,  0,  0,  0, 71, 67],
      [69,  0, 72,  0, 76,  0, 79,  0], [ 0, 76, 74,  0, 71,  0,  0, 0],
      [ 0, 69,  0, 72,  0, 76, 74,  0], [ 0, 71,  0,  0, 69,  0,  0, 0],
      [ 0, 76, 77,  0, 81, 84,  0, 81], [79,  0,  0, 76,  0, 74, 71, 0],
      [72,  0,  0,  0, 74,  0, 76, 79], [ 0, 76,  0, 72,  0,  0,  0, 0],
      [ 0, 72, 76,  0, 79,  0, 81,  0], [79,  0, 76, 74,  0, 71,  0, 0],
      [ 0, 69,  0,  0, 72,  0, 69, 67], [ 0, 65,  0,  0, 62,  0,  0, 0],
    ],
  },
  {
    title: 'rooftop tea', bpm: 91, swing: .012,
    harmony: ['E7', 'Fmaj7', 'Dm7', 'E7', 'Am7', 'G7', 'Fmaj7', 'E7'],
    melody: [
      [76,  0, 77, 76,  0, 71, 72, 71], [69,  0,  0,  0, 72,  0,  0, 69],
      [74,  0, 72, 69, 65,  0,  0,  0], [68, 69, 68, 65, 64,  0,  0,  0],
      [ 0, 69, 72,  0, 76,  0, 79, 81], [79,  0,  0, 74,  0, 71,  0,  0],
      [72,  0, 69,  0, 65,  0, 69, 68], [ 0, 65, 64,  0,  0,  0,  0, 71],
      [ 0, 76, 77, 76, 80,  0, 81, 80], [77,  0, 76,  0, 72,  0,  0, 69],
      [ 0, 74,  0, 72, 69,  0, 65,  0], [68,  0,  0, 71, 76,  0,  0,  0],
      [81,  0, 79, 76,  0, 72, 76,  0], [74,  0, 71,  0,  0, 67,  0,  0],
      [ 0, 65, 69, 72,  0, 69,  0, 65], [68,  0, 65,  0, 64,  0,  0,  0],
    ],
  },
  {
    title: 'last tram', bpm: 65, swing: 0,
    harmony: ['Bbm9', 'Gbmaj7', 'Dbmaj9', 'Ab9', 'Ebm9', 'Fm7', 'Gbmaj7', 'Ab9'],
    melody: [
      [ 0,  0, 77,  0, 72, 73], [70,  0,  0,  0,  0, 68],
      [65,  0,  0, 68,  0, 73], [72,  0,  0,  0,  0,  0],
      [ 0, 70,  0,  0, 73, 77], [80,  0,  0,  0, 77,  0],
      [ 0,  0, 73, 70,  0,  0], [68,  0,  0,  0,  0, 72],
      [73,  0, 77,  0, 80,  0], [ 0,  0, 77, 73,  0, 70],
      [68,  0,  0,  0, 65, 68], [ 0,  0, 72, 70,  0,  0],
      [ 0,  0, 65, 66,  0, 70], [72,  0,  0,  0,  0, 68],
      [ 0, 70, 73,  0, 77,  0], [75,  0,  0, 72,  0,  0],
    ],
  },
];

const rate = 22050;
const steps = track => track.melody[0].length;
const frames = track => Math.round(rate * 30 / track.bpm * steps(track) * track.melody.length);

export function createRadio() {
  let index = 0, volume = .55, offset = 0, started = 0;
  let context, output, source, fade, buffer, timer, stopTimer, worker;
  let analyser = null;
  let playing = false, destroyed = false;
  const listeners = new Set();

  function time() {
    return source ? (offset + context.currentTime - started) % buffer.duration : offset;
  }

  function state() {
    const track = tracks[index];
    return { playing, title: track.title, index, volume, time: time(), duration: frames(track) / rate, analyser };
  }

  function notify() {
    const snapshot = state();
    for (const fn of listeners) fn(snapshot);
  }

  function start() {
    source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    fade = context.createGain();
    started = context.currentTime;
    fade.gain.setValueAtTime(0, started);
    fade.gain.linearRampToValueAtTime(1, started + .05);
    source.connect(fade).connect(output);
    source.start(started, offset);
    timer = setInterval(notify, 200);
  }

  function cancelRender() {
    worker?.terminate();
    worker = null;
  }

  function render() {
    const job = new Worker(new URL('./radio-worker.js', import.meta.url), { type: 'module' });
    worker = job;
    job.onmessage = ({ data: [left, right] }) => {
      if (job !== worker) return;
      cancelRender();
      buffer = context.createBuffer(2, left.length, rate);
      buffer.copyToChannel(left, 0);
      buffer.copyToChannel(right, 1);
      if (playing) start();
    };
    job.onerror = () => {
      if (job !== worker) return;
      cancelRender();
      pause();
    };
    job.postMessage({ track: tracks[index], index, rate, size: frames(tracks[index]) });
  }

  function play() {
    if (destroyed || playing || !window.AudioContext) return;
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = volume;
      analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      output.connect(analyser).connect(context.destination);
    }
    clearTimeout(stopTimer);
    context.resume().catch(pause);
    playing = true;
    if (buffer) start();
    else if (!worker) render();
    notify();
  }

  function stop() {
    playing = false;
    if (!source) return;
    clearInterval(timer);
    offset = time();
    const now = context.currentTime;
    fade.gain.cancelScheduledValues(now);
    fade.gain.setTargetAtTime(0, now, .009);
    source.stop(now + .06);
    source = fade = null;
  }

  function pause() {
    if (!playing) return;
    stop();
    stopTimer = setTimeout(() => context.suspend().catch(() => {}), 80);
    notify();
  }

  function change(step) {
    if (destroyed) return;
    const resume = playing;
    stop();
    cancelRender();
    index = (index + step + tracks.length) % tracks.length;
    offset = 0;
    buffer = null;
    if (resume) play();
    else notify();
  }

  function setVolume(value) {
    if (destroyed || !Number.isFinite(value)) return;
    volume = Math.min(1, Math.max(0, value));
    if (output) output.gain.setTargetAtTime(volume, context.currentTime, .015);
    notify();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    window.removeEventListener('pagehide', pause);
    clearTimeout(stopTimer);
    stop();
    cancelRender();
    if (context) setTimeout(() => context.close().catch(() => {}), 70);
    buffer = null;
    listeners.clear();
  }

  window.addEventListener('pagehide', pause);
  return {
    play, pause, next: () => change(1), previous: () => change(-1), setVolume, destroy,
    subscribe(fn) {
      if (!destroyed) {
        listeners.add(fn);
        fn(state());
      }
      return () => listeners.delete(fn);
    },
  };
}
