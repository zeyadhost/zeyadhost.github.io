function setupTheme() {
  const theme = document.querySelector('.theme');
  function apply(dark) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    theme?.setAttribute('aria-pressed', dark);
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).backgroundColor;
  }
  let saved;
  try { saved = localStorage.getItem('theme'); } catch {}
  apply(saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  if (theme) theme.hidden = false;
  theme?.addEventListener('click', () => {
    apply(document.documentElement.dataset.theme !== 'dark');
    try { localStorage.setItem('theme', document.documentElement.dataset.theme); } catch {}
  });
}

setupTheme();

for (const picker of document.querySelectorAll('.picker')) {
  const picture = picker.closest('figure').querySelector('img');
  const options = picker.querySelectorAll('button');
  picker.hidden = false;
  for (const option of options) {
    option.addEventListener('click', () => {
      picture.src = option.dataset.src;
      picture.alt = option.dataset.alt;
      for (const button of options) button.setAttribute('aria-pressed', button === option);
    });
  }
}

const instrument = document.querySelector('.octave');
if (instrument) {
  const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' });
  const display = instrument.querySelector('[data-display]');
  const tick = () => { display.textContent = clock.format(new Date()); };
  tick();
  setInterval(tick, 10000);
}

const search = document.querySelector('.search');
if (search) {
  const input = search.querySelector('input');
  const results = search.querySelector('output');
  const rows = [...document.querySelectorAll('#projects li')];
  function filter() {
    const query = input.value.trim().toLowerCase();
    let count = 0;
    for (const row of rows) {
      row.hidden = !row.textContent.toLowerCase().includes(query);
      if (!row.hidden) count++;
    }
    results.textContent = count ? `${count} of ${rows.length}` : 'no matches';
  }
  search.hidden = false;
  input.addEventListener('input', filter);
  window.addEventListener('pageshow', filter);
  filter();
}
