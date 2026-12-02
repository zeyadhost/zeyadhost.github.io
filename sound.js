(() => {
  const footer = document.querySelector('.sound-footer');
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!footer || !Audio) return;

  const toggle = footer.querySelector('button');
  const preference = 'portfolio-ui-sound';
  const cues = {
    hover: [[880, 0, .12, .024], [1318.5, .012, .16, .008]],
    click: [[659.25, 0, .23, .047], [987.77, .035, .29, .022], [1318.5, .065, .32, .011]],
  };
  let context;
  let enabling = false;
  let enabled = false;
  let lastHover = -Infinity;
  try { enabled = localStorage.getItem(preference) === 'on'; } catch {}

  const update = () => toggle.setAttribute('aria-pressed', String(enabled));
  update();
  footer.hidden = false;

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

  async function wake() {
    try {
      context ||= new Audio();
      if (context.state !== 'running') await context.resume();
      return context.state === 'running';
    } catch {
      return false;
    }
  }

  toggle.addEventListener('click', async () => {
    if (enabling) return;
    if (enabled) {
      enabled = false;
    } else {
      enabling = true;
      enabled = await wake();
      enabling = false;
    }
    try { localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch {}
    update();
    if (enabled) play('click');
  });

  for (const type of ['keydown', 'pointerup']) {
    document.addEventListener(type, event => {
      if (event.isTrusted && enabled && context?.state !== 'running') void wake();
    }, { passive: true });
  }

  const control = target => target instanceof Element ? target.closest('a[href], button:not(:disabled)') : null;
  document.addEventListener('pointerover', event => {
    if (event.pointerType !== 'mouse' || !enabled || context?.state !== 'running') return;
    const target = control(event.target);
    if (!target || target === toggle || target === control(event.relatedTarget)) return;
    const now = performance.now();
    if (now - lastHover < 170) return;
    lastHover = now;
    play('hover');
  }, { passive: true });

  document.addEventListener('click', event => {
    const target = control(event.target);
    if (target && target !== toggle) play('click');
  });
})();
