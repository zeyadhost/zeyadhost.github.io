// First pitch is the bass. The upper voices are deliberately close together.
const chords = {
  Dm9:   [38, 53, 57, 60, 64], G13:    [43, 53, 59, 64, 69],
  Cmaj9: [36, 52, 55, 59, 62], Am9:    [45, 55, 59, 60, 64],
  Fmaj9: [41, 53, 57, 64, 67], Em7:    [40, 55, 59, 62, 67],
  E7:    [40, 52, 56, 59, 62], Fmaj7:  [41, 53, 57, 60, 64],
  Dm7:   [38, 53, 57, 60, 65], Am7:    [45, 52, 55, 60, 64],
  G7:    [43, 53, 55, 59, 62], Bbm9:   [46, 56, 60, 61, 65],
  Gbmaj7: [42, 54, 58, 61, 65], Dbmaj9: [37, 53, 56, 60, 63],
  Ab9:   [44, 54, 58, 60, 63], Ebm9:   [39, 54, 58, 61, 65],
  Fm7:   [41, 53, 56, 60, 63],
};

// Mix once per selection. A looping native source keeps exact time through
// background-tab timer throttling and costs nothing on the JS thread between notes.
self.onmessage = ({ data: { track, index, rate, size } }) => {
  const left = new Float32Array(size);
  const right = new Float32Array(size);
  const steps = track.melody[0].length;
  const beat = 60 / track.bpm;
  const cache = new Map();

  function sample(voice, pitch) {
    const key = voice + pitch;
    if (cache.has(key)) return cache.get(key);
    const duration = { keys: 3, bass: 1.5, lead: [1.7, .83, 2.1][index], hat: .09, kick: .4, brush: .22 }[voice];
    const data = new Float32Array(Math.floor(duration * rate));
    const omega = 2 * Math.PI * 440 * 2 ** ((pitch - 69) / 12);
    let seed = 42;
    let low = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      const phase = omega * t;
      const envelope = Math.min(1, i / 150, (data.length - i) / 300) * Math.exp(-5 * t / duration);
      let wave;
      if (voice === 'kick') {
        wave = Math.sin(345 * t + 14 * (1 - Math.exp(-34 * t)));
      } else if (voice === 'hat' || voice === 'brush') {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const noise = seed / 2147483648 - 1;
        low += .36 * (noise - low);
        wave = voice === 'hat' ? noise - low : low + .33 * Math.sin(1180 * t);
      } else if (voice === 'lead') {
        const shimmer = Math.exp(-7 * t);
        wave = Math.sin(phase + .04 * Math.sin(29 * t))
          + shimmer * ([.28, .59, .17][index] * Math.sin(phase * 2) + .16 * Math.sin(phase * 3.003));
      } else {
        wave = voice === 'keys'
          ? Math.sin(phase + .42 * Math.exp(-4 * t) * Math.sin(2.005 * phase))
          : Math.sin(phase) + .29 * Math.sin(2 * phase);
      }
      data[i] = wave * envelope;
    }
    cache.set(key, data);
    return data;
  }

  function mix(voice, pitch, seconds, volume, pan = 0) {
    const data = sample(voice, pitch);
    const start = Math.round(seconds * rate);
    for (let i = 0; i < data.length; i++) {
      const frame = (start + i) % size;
      left[frame] += data[i] * volume * (1 - pan);
      right[frame] += data[i] * volume * (1 + pan);
    }
  }

  track.melody.forEach((phrase, bar) => {
    const start = bar * steps * beat / 2;
    const [bass, ...keys] = chords[track.harmony[bar % track.harmony.length]];
    const at = i => start + beat * (i / 2 + (i % 2) * track.swing);
    const back = bar >= 8;
    const fill = bar % 4 === 3;
    mix('bass', bass, start, .16);
    if (!fill) mix('bass', bass + (back ? 7 : 12), at(index === 2 ? 3 : 5), .09);
    keys.forEach((pitch, i) => {
      const roll = index === 2 ? .5 * beat : index === 1 ? .046 : .018;
      mix('keys', pitch, start + i * roll, .066, (i - 1.5) * .24);
      if (index !== 2 && !fill) mix('keys', pitch, at(5) + i * .015, .036, (1.5 - i) * .2);
    });
    phrase.forEach((note, i) => {
      if (note) mix('lead', note, at(i), i % 2 ? .108 : .132, .09);
      if (bar === 15 && i >= 2) return;
      if (i === 0 || (i === 5 && index !== 2 && !fill)) mix('kick', 0, at(i), .14);
      if (i === 2 || (i === 6 && index !== 2)) mix('brush', 0, at(i) + .012, .058, -.14);
      if (i % 2 && (index !== 2 || back)) mix('hat', 0, at(i), i === 3 ? .018 : .027, .33);
    });
  });

  // Circular stereo taps also carry the last note's tail across the loop seam.
  for (const [seconds, gain] of [[.043, .09], [.071, .06], [beat * .75, .125]]) {
    const offset = Math.round(rate * seconds);
    const leftTail = left.slice(-offset);
    const rightTail = right.slice(-offset);
    for (let i = size - 1; i >= 0; i--) {
      right[i] += gain * (i < offset ? leftTail[i] : left[i - offset]);
      left[i] += gain * (i < offset ? rightTail[i] : right[i - offset]);
    }
  }
  self.postMessage([left, right], [left.buffer, right.buffer]);
};
