import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, serve } from './chrome.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'media', 'share');
const { work } = JSON.parse(readFileSync(join(ROOT, 'projects.json'), 'utf8'));
const homeOnly = process.argv.includes('--home');
const variantsDir = process.argv.find(arg => arg.startsWith('--variants='))?.slice('--variants='.length);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const style = `
@font-face { font-family: Mansalva; src: url(/fonts/mansalva.woff2) format("woff2"); }
@font-face { font-family: Mono; src: url(/fonts/dejavu-sans-mono.woff2) format("woff2"); }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; background: #000; color: #f2f2f2; font-family: Mono, monospace; }
main { position: relative; display: grid; grid-template-columns: 1fr 520px; gap: 56px; align-items: center; height: 100%; padding: 0 64px; }
.brand { position: absolute; top: 44px; left: 64px; font: 64px/1 Mansalva; }
.url { position: absolute; bottom: 44px; left: 64px; font-size: 22px; color: #8c8c8c; }
h1 { font-size: 56px; font-weight: 400; line-height: 1.15; text-decoration: underline 2px; text-underline-offset: 0.16em; }
.tag { margin-top: 22px; font-size: 28px; line-height: 1.4; color: #cfcfcf; }
.meta { margin-top: 18px; font-size: 22px; color: #8c8c8c; }
.shot { aspect-ratio: 16 / 10; overflow: hidden; border: 2px solid #333; background: #0d0d0d; }
.shot img { display: block; width: 100%; height: 100%; object-fit: cover; }
.spec { display: grid; align-content: center; gap: 14px; padding: 0 36px; font-size: 24px; }
.spec span { display: inline-block; width: 8ch; color: #8c8c8c; }
@font-face { font-family: Rounded; src: url(/fonts/google-sans-flex-rounded.woff2) format("woff2"); font-weight: 550 800; }
@font-face { font-family: Manrope; src: url(/fonts/manrope.woff2) format("woff2"); font-weight: 400 800; }
body:has(.home) { background: #181817; }
.home {
  --ink: #112c50;
  --surface: #c1d8ff;
  width: 1144px;
  height: 574px;
  margin: 28px;
  padding: 0 55px;
  gap: 34px;
  grid-template-columns: minmax(0, 1fr) 470px;
  overflow: hidden;
  border-radius: 52px 52px 110px 52px;
  background: var(--surface);
  color: var(--ink);
  font-family: Manrope, sans-serif;
}
.home-copy, .home-media { position: relative; }
.home .name { font: 760 168px/.88 Rounded, sans-serif; letter-spacing: -.02em; text-decoration: none; }
.home .hello { margin-top: 29px; font: 700 35px/1.26 Manrope, sans-serif; letter-spacing: -.035em; }
.home .site { margin-top: 26px; font-size: 23px; font-weight: 700; opacity: .8; }
.home-media {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 190px 146px;
  gap: 10px;
}
.home .shot { min-width: 0; aspect-ratio: auto; border: none; border-radius: 22px; }
.home-media .shot:first-child { grid-column: 1 / -1; border-radius: 36px 36px 18px 18px; }
.home-media .shot:first-child img { object-position: 50% 45%; }
.home-media .shot:last-child { border-bottom-right-radius: 52px; }
.home.blue::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 50% 72% at 104% 110%, #9fbee9 99%, transparent 100%);
}
.home.dusk {
  --surface: #253955;
  --ink: #e0ebff;
  padding-inline: 64px;
  grid-template-columns: minmax(0, 1fr) 318px;
  border-radius: 56px;
}
.dusk .name { font-size: 182px; color: #c1d8ff; }
.monogram {
  display: grid;
  place-items: center;
  width: 310px;
  height: 310px;
  background: #c1d8ff;
  color: #112c50;
  border-radius: 96px 96px 150px 96px;
  font: 760 260px/.8 Rounded, sans-serif;
  padding-bottom: 38px;
  box-shadow: 22px 24px #3c5577;
}
.home.ink {
  --surface: #222220;
  --ink: #f1ede6;
  grid-template-columns: minmax(0, 1fr) 507px;
  padding-right: 28px;
  border-radius: 56px;
}
.ink .name { font-size: 155px; color: #c1d8ff; }
.ink .hello { font-size: 32px; }
.ink .home-media {
  grid-template-rows: 250px 158px;
  padding: 15px;
  border-radius: 45px 45px 76px 45px;
  background: #c1d8ff;
}
.ink .home-media .shot:last-child { border-bottom-right-radius: 54px; }
`;

const card = (body, cls = '') => `<!doctype html><html><head><meta charset="utf-8"><style>${style}</style></head><body><main class="${cls}">${body}</main></body></html>`;
const shot = src => `<div class="shot"><img src="/${src}" alt=""></div>`;
const url = path => `<p class="url">zeyad.is-a.dev/${path}</p>`;

const workImages = ['picogb', 'plistcheck', 'verispeed'].map(slug => work.find(project => project.slug === slug).thumb.src);
const homeCard = (variant, media) => card(
  `<div class="home-copy"><h1 class="name">zeyad</h1>
  <p class="hello">emulators, browser tools<br>and circuit boards.</p>
  <p class="site">zeyad.is-a.dev</p></div>${media}`,
  `home ${variant}`,
);
const homeMedia = images => `<div class="home-media">${images.map(shot).join('')}</div>`;
const cards = { home: homeCard('blue', homeMedia(workImages)) };
const variants = variantsDir ? {
  '01-blue': cards.home,
  '02-dusk': homeCard('dusk', '<div class="monogram">z</div>'),
  '03-ink': homeCard('ink', homeMedia([workImages[2], workImages[0], workImages[1]])),
} : {};

for (const p of homeOnly ? [] : work) {
  const right = p.thumb ? shot(p.thumb.src) : `<div class="shot spec">${p.spec.map(([k, v]) => `<p><span>${esc(k)}</span>${esc(v)}</p>`).join('')}</div>`;
  cards[p.slug] = card(`<p class="brand">zeyad</p><div><h1>${esc(p.name)}</h1><p class="tag">${esc(p.tagline.toLowerCase())}</p><p class="meta">${esc(p.status)}</p></div>${right}${url(`p/${p.slug}/`)}`);
}

const postFiles = homeOnly ? [] : readdirSync(join(ROOT, 'posts')).filter(f => f.endsWith('.md'));
for (const file of postFiles) {
  const text = readFileSync(join(ROOT, 'posts', file), 'utf8');
  const slug = file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
  const title = text.match(/^title:\s*(.+)$/m)[1];
  const date = text.match(/^date:\s*(.+)$/m)?.[1] || file.slice(0, 10);
  const image = text.match(/!\[[^\]]*\]\(([^)\s]+)\)/)?.[1];
  cards[slug] = card(`<p class="brand">zeyad</p><div><p class="meta">writing - ${esc(date)}</p><h1 style="margin-top: 18px">${esc(title)}</h1></div>${image ? shot(image) : ''}${url(`blog/${slug}/`)}`);
}

const site = await serve(ROOT);
const browser = await launch();
try {
  const tab = await browser.tab();
  await tab.call('Page.enable');
  await tab.call('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  await tab.go(`${site.url}/robots.txt`);
  const { frameTree } = await tab.call('Page.getFrameTree');
  mkdirSync(OUT, { recursive: true });
  if (variantsDir) mkdirSync(variantsDir, { recursive: true });
  const renders = [
    ...Object.entries(cards).map(([name, html]) => [join(OUT, `${name}.jpg`), html]),
    ...Object.entries(variants).map(([name, html]) => [join(variantsDir, `${name}.jpg`), html]),
  ];
  for (const [file, html] of renders) {
    await tab.call('Page.setDocumentContent', { frameId: frameTree.frame.id, html });
    await tab.evaluate(() => document.fonts.ready.then(() => Promise.all([...document.images].map(img => img.decode()))));
    const { data } = await tab.call('Page.captureScreenshot', { format: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } });
    const jpg = Buffer.from(data, 'base64');
    writeFileSync(file, jpg);
    console.log(`${file} ${Math.round(jpg.length / 1024)} KB`);
  }
} finally {
  await browser.close();
  site.close();
}
