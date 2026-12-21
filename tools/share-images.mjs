import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, serve } from './chrome.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'media', 'share');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const style = `
@font-face { font-family: "Public Sans"; src: url(/fonts/public-sans.woff2) format("woff2"); font-weight: 100 900; }
:root {
  --paper: #faf9f6;
  --ink: #172421;
  --teal: #116964;
  --type: "Public Sans", sans-serif;
}
* { box-sizing: border-box; margin: 0; }
body { background: var(--paper); color: var(--ink); font: 440 32px/1.25 var(--type); letter-spacing: -.02em; }
main {
  display: grid;
  align-items: center;
  grid-template-columns: 440px minmax(0, 1fr);
  gap: 44px;
  height: 630px;
  padding: 48px 56px;
}
.signature { position: absolute; left: 56px; top: 48px; width: 114px; }
footer { position: absolute; left: 56px; bottom: 48px; font-size: 25px; font-weight: 700; color: var(--teal); }
article { display: grid; gap: 20px; grid-template-columns: minmax(0, 1fr); text-wrap: balance; }
h1 { font-size: 90px; line-height: 1; letter-spacing: -.045em; font-weight: 700; }
.home h1 { font-size: 120px; line-height: .92; }
.meta { font-size: 25px; color: var(--teal); }
.shot { width: 100%; height: 534px; object-fit: contain; }
dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 18px 32px; justify-self: center; }
dt { color: var(--teal); }
dd { font-weight: 700; }
.text { grid-template-columns: minmax(0, 1fr); }
.text h1 { font-size: 108px; }
.text article { max-width: 1000px; }
.text .tag { max-width: 44ch; font-size: 38px; }
`;

function card({ title, tagline, status, image, spec, slug }) {
  let art = '';
  if (image) {
    art = `<img class="shot" src="/${esc(image.replace(/^\/+/, ''))}" alt="">`;
  } else if (spec?.length) {
    art = `<dl>${spec.map(([key, value]) => `<dt>${esc(key)}</dt><dd>${esc(value)}</dd>`).join('')}</dl>`;
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${style}</style></head>
<body><main class="${!art ? 'text' : slug === 'home' ? 'home' : ''}">
  <img class="signature" src="/media/marks/zeyad.svg" alt="">
  <article>
    <h1>${esc(title)}</h1>
    ${tagline ? `<p class="tag">${esc(tagline)}</p>` : ''}
    ${status ? `<p class="meta">${esc(status)}</p>` : ''}
  </article>
  ${art}
  <footer>zeyad.is-a.dev</footer>
</main></body></html>`;
}

const entries = [{
  slug: 'home',
  title: 'zeyad bekhet',
  tagline: 'an operating system, emulators and circuit boards.',
  image: 'media/p/kui/desktop.png',
}];

if (!process.argv.includes('--home')) {
  const { work } = JSON.parse(readFileSync(join(ROOT, 'projects.json'), 'utf8'));
  for (const project of work) entries.push({ ...project, image: project.thumb?.src });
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
    document.fonts.load('700 90px "Public Sans"'),
    document.fonts.load('440 32px "Public Sans"'),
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
