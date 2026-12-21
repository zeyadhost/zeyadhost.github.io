import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, serve } from './chrome.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'media', 'share');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const style = `
@font-face { font-family: Familjen; src: url(/fonts/familjen.woff2) format("woff2"); font-weight: 400 700; }
@font-face { font-family: Pixelify; src: url(/fonts/pixelify.woff2) format("woff2"); font-weight: 700; }
@font-face { font-family: Mansalva; src: url(/fonts/mansalva.woff2) format("woff2"); }
* { box-sizing: border-box; margin: 0; }
body { background: #100e21; color: #fff3df; font: 500 32px/1.18 Familjen, sans-serif; letter-spacing: -.02em; }
main {
  position: relative;
  isolation: isolate;
  display: grid;
  align-items: center;
  grid-template-columns: 492px minmax(0, 1fr);
  gap: 44px;
  height: 630px;
  padding: 48px 56px;
}
.scene { position: absolute; z-index: -1; width: 100%; height: 100%; }
.signature { position: absolute; left: 56px; top: 44px; width: 120px; filter: invert(1); }
footer { position: absolute; left: 56px; bottom: 44px; font-size: 29px; font-weight: 600; text-shadow: 0 2px 5px #080525; }
article { display: grid; gap: 22px; grid-template-columns: minmax(0, 1fr); text-wrap: balance; }
h1 { font: 700 90px/.98 Pixelify, monospace; letter-spacing: -.025em; text-shadow: 0 .055em #643057, 0 .09em #07081aca; }
.meta { font-size: 26px; color: #ffcd77; }
.project .scene { opacity: .55; mask-image: linear-gradient(105deg, transparent, #0004 50%, black); }
.project .shot { width: 100%; height: 502px; object-fit: contain; filter: drop-shadow(0 15px 24px #060616aa); }
.text, .home { grid-template-columns: 1fr; }
.text .scene { mask-image: linear-gradient(110deg, transparent, #0005 55%, black 85%); }
.text article { max-width: 800px; }
.text .tag { max-width: 615px; font-size: 38px; }
.home article { width: 614px; align-self: start; padding-top: 5px; gap: 14px; }
.home h1 { white-space: nowrap; font-size: 85px; }
.home h1 span { color: #ff926d; }
.wave { width: fit-content; color: #ffcd77; font: 400 39px/1.1 Mansalva, cursive; transform: rotate(-5deg); }
.home .tag { margin-top: 8px; width: 515px; text-shadow: 0 2px 4px #07081a; }
.home footer { color: #ffcd77; background: #100e21de; padding: 6px 14px 9px; border-radius: 9px; }
/* Match the rooftop screen, leaving the tip of the sleeping cat's tail uncovered. */
.monitor {
  position: absolute; left: 62.66%; top: 33.45%; width: 22.92%; height: 32.35%;
  display: grid; grid-template-rows: minmax(0, 1fr) 20%; place-items: center; background: #0b353a;
  border-radius: 4%; font: 700 20px/1 Pixelify;
  clip-path: polygon(0 0,78% 0,79% 5%,80% 7%,82% 8%,84% 7%,86% 0,100% 0,100% 100%,0 100%);
}
.dream { position: absolute; left: 67%; top: 13%; transform: rotate(-12deg); font: 700 19px/1 Pixelify; }
.dream span { display: inline-block; font-size: 23px; transform: translateY(-32%); }
.dream span + span { font-size: 26px; transform: translateY(-58%); }
.monitor img { width: 100%; height: 100%; object-fit: contain; }
`;

function card({ title, tagline, status, image, slug }) {
  const home = slug === 'home';
  const mode = home ? 'home' : image ? 'project' : 'text';
  const capture = image ? `<img class="shot" src="/${esc(image.replace(/^\/+/, ''))}" alt="">` : '';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${style}</style></head>
<body><main class="${mode}">
  <img class="scene" src="/public/${home ? 'rooftop' : 'nile'}.webp" alt="">
  ${home ? '' : '<img class="signature" src="/media/marks/zeyad.svg" alt="">'}
  <article>
    ${home ? '<p class="wave">hey, i’m</p>' : ''}
    <h1>${esc(title)}${home ? '<span>.</span>' : ''}</h1>
    ${tagline ? `<p class="tag">${esc(tagline)}</p>` : ''}
    ${status ? `<p class="meta">${esc(status)}</p>` : ''}
  </article>
  ${home ? `<span class="dream">z<span>z</span><span>z</span></span><div class="monitor">${capture}kui v0.4.0</div>` : capture}
  <footer>zeyad.is-a.dev</footer>
</main></body></html>`;
}

const entries = [{
  slug: 'home',
  title: 'zeyad bekhet',
  tagline: 'i build operating systems, emulators and circuit boards.',
  image: 'media/p/kui/desktop.png',
}];

if (!process.argv.includes('--home')) {
  const { work } = JSON.parse(readFileSync(join(ROOT, 'projects.json'), 'utf8'));
  for (const project of work) entries.push({ ...project, title: project.name, image: project.thumb?.src });
  for (const file of readdirSync(join(ROOT, 'posts')).filter(f => f.endsWith('.md'))) {
    const text = readFileSync(join(ROOT, 'posts', file), 'utf8');
    const header = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] || '';
    const title = header.match(/^title:\s*(.+)$/m)?.[1];
    if (!title) throw new Error(`${file}: missing title`);
    const date = header.match(/^date:\s*(.+)$/m)?.[1] || file.slice(0, 10);
    const author = header.match(/^author:\s*(.+)$/m)?.[1] || 'Zeyad Bekhet';
    const slug = file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
    // A wide masthead shrinks to a strip here. Prefer a capture from the article.
    const images = Array.from(text.matchAll(/!\[[^\]]*\]\(\/?(media\/[^)\s]+)\)/g), m => m[1]);
    const image = images.find(src => !src.includes('/banner.')) || images[0];
    entries.push({ title, slug, image, status: `by ${author}, ${date}` });
  }
}

// Measure in the actual face so a long word or an extra line never hides part of a title.
async function fit() {
  await Promise.all([
    document.fonts.load('700 90px Pixelify'),
    document.fonts.load('500 32px Familjen'),
    document.fonts.load('400 39px Mansalva'),
    ...[...document.images].map(img => img.decode()),
  ]);
  const text = document.querySelector('article');
  const title = document.querySelector('h1');
  const fits = () => text.scrollWidth <= text.clientWidth && text.scrollHeight <= 380;
  for (let size = parseFloat(getComputedStyle(title).fontSize); !fits() && size > 32;) {
    size -= 2;
    title.style.fontSize = `${size}px`;
  }
  if (!fits()) throw new Error(`Cannot fit share image for ${title.textContent}`);
  const page = document.documentElement;
  if (page.scrollWidth !== 1200 || page.scrollHeight !== 630) {
    throw new Error(`Unexpected share image bounds for ${title.textContent}`);
  }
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
  for (const entry of entries) {
    await tab.call('Page.setDocumentContent', { frameId: frameTree.frame.id, html: card(entry) });
    await tab.evaluate(fit);
    const { data } = await tab.call('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
    const jpg = Buffer.from(data, 'base64');
    const file = join(OUT, `${entry.slug}.jpg`);
    writeFileSync(file, jpg);
    console.log(`${file} ${Math.round(jpg.length / 1024)} KB`);
  }
} finally {
  await browser.close();
  site.close();
}
