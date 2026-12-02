export function setupSound(context, toggle, preference) {
  const cues = {
    hover: [[880, 0, .12, .024], [1318.5, .012, .16, .008]],
    click: [[659.25, 0, .23, .047], [987.77, .035, .29, .022], [1318.5, .065, .32, .011]],
  };
  let enabled = true;
  let lastHover = -Infinity;
  let hoveredControl = null;

  function update() {
    try { localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch {}
    toggle.setAttribute('aria-pressed', String(enabled));
  }

  function play(type) {
    if (!enabled || context?.state !== 'running') return;
    const now = context.currentTime;
    for (const [frequency, delay, duration, volume] of cues[type]) {
      const start = now + delay;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.frequency.setValueAtTime(frequency, start);
      envelope.gain.setValueAtTime(.0001, start);
      envelope.gain.exponentialRampToValueAtTime(volume, start + .018);
      envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
      oscillator.connect(envelope);
      envelope.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration);
    }
  }

  toggle.addEventListener('click', () => {
    enabled = !enabled;
    update();
    if (enabled) void context.resume().then(() => play('click')).catch(() => {});
  });

  const control = target => target instanceof Element ? target.closest('a[href], button:not(:disabled)') : null;
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || (!event.movementX && !event.movementY)) return;
    const target = control(event.target);
    if (target === hoveredControl) return;
    hoveredControl = target;
    if (!target || target === toggle || !enabled || context.state !== 'running') return;
    const now = performance.now();
    if (now - lastHover < 170) return;
    lastHover = now;
    play('hover');
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { hoveredControl = null; }, { passive: true });

  document.addEventListener('click', event => {
    const target = control(event.target);
    if (target && target !== toggle && enabled) {
      if (context.state === 'running') play('click');
      else void context.resume().then(() => play('click')).catch(() => {});
    }
  });

  update();
  play('click');
}
