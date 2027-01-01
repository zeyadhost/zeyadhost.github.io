import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { launch, serve } from '../tools/chrome.mjs';
import { shareImage } from '../src/share.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Run against the same self-contained Astro output uploaded by Pages.
const DIST = join(ROOT, 'dist');
const { work } = JSON.parse(readFileSync(join(ROOT, 'projects.json'), 'utf8'));
const posts = readdirSync(join(DIST, 'blog'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => `/blog/${d.name}/`);
const paths = ['/', '/projects/', '/blog/', ...posts, ...work.map(p => `/p/${p.slug}/`)];
const views = [
  { name: '360', width: 360, height: 780, mobile: true },
  { name: '1280', width: 1280, height: 800, mobile: false },
];
const extraWidths = (process.env.WIDTHS || '').split(',').filter(Boolean).map(Number);
for (const width of extraWidths) views.push({ name: String(width), width, height: 800, mobile: width < 800 });

const required = [
  ['meta[name="description"]', 'content'],
  ['meta[name="theme-color"]', 'content'],
  ['link[rel="canonical"]', 'href'],
  ['meta[property="og:type"]', 'content'],
  ['meta[property="og:title"]', 'content'],
  ['meta[property="og:description"]', 'content'],
  ['meta[property="og:url"]', 'content'],
  ['meta[property="og:image"]', 'content'],
  ['meta[property="og:image:alt"]', 'content'],
  ['meta[name="twitter:card"]', 'content'],
];

const failures = [];
const external = new Set();
const fail = (where, message) => failures.push(`${where}: ${message}`);

const site = await serve(DIST);
const browser = await launch();

async function check(view, path) {
  const where = `${path} at ${view.name}`;
  const tab = await browser.tab();
  const requests = new Map();
  const problems = [];
  tab.on((method, p) => {
    if (method === 'Runtime.exceptionThrown') problems.push(`exception: ${p.exceptionDetails.exception?.description || p.exceptionDetails.text}`);
    if (method === 'Runtime.consoleAPICalled' && ['error', 'assert'].includes(p.type)) problems.push(`console.${p.type}: ${p.args.map(a => a.value ?? a.description).join(' ')}`);
    if (method === 'Log.entryAdded' && p.entry.level === 'error') problems.push(`log: ${p.entry.text} ${p.entry.url || 'about:blank'}`);
    if (method === 'Network.requestWillBeSent') {
      requests.set(p.requestId, p.request.url);
      const url = new URL(p.request.url);
      if (/^https?:$/.test(url.protocol) && url.origin !== site.url) problems.push(`external request: ${p.request.url}`);
    }
    if (method === 'Network.responseReceived' && p.response.status >= 400) problems.push(`HTTP ${p.response.status}: ${p.response.url}`);
    if (method === 'Network.loadingFailed' && !p.canceled) problems.push(`failed: ${p.errorText} ${requests.get(p.requestId)}`);
  });
  await Promise.all(['Runtime.enable', 'Log.enable', 'Network.enable', 'Page.enable'].map(m => tab.call(m)));
  await tab.call('Emulation.setDeviceMetricsOverride', { width: view.width, height: view.height, deviceScaleFactor: 2, mobile: view.mobile });
  await tab.call('Emulation.setTouchEmulationEnabled', { enabled: view.mobile, maxTouchPoints: view.mobile ? 5 : 1 });
  await tab.call('Page.addScriptToEvaluateOnNewDocument', {
    source: 'window.__cls = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });',
  });

  await tab.go(site.url + path);
  const report = await tab.evaluate(async (required, mobile, share) => {
    await document.fonts.ready;
    // Reveal lazy images inside native disclosures before waiting for them.
    for (const details of document.querySelectorAll('details:not([open])')) {
      details.querySelector('summary')?.click();
    }
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
      scrollTo({ top: y, behavior: 'instant' });
      await new Promise(r => setTimeout(r, 30));
    }
    // A closed dialog never scrolls into view. Check its lazy images too.
    for (const img of document.querySelectorAll('dialog img')) img.loading = 'eager';
    await Promise.all([...document.images].map(img => img.complete || new Promise(r => (img.onload = img.onerror = r))));
    await new Promise(r => setTimeout(r, 300));
    scrollTo({ top: 0, behavior: 'instant' });
    const out = { errors: [], links: [] };
    const discord = document.getElementById('discord:component-embed');
    if (discord && location.pathname !== '/') out.errors.push('unexpected homepage embed');
    if (location.pathname === '/') {
      const contact = document.querySelector('#about a[href="mailto:me@zeyad.host"]');
      if (contact?.textContent.trim() !== 'me@zeyad.host') out.errors.push('incorrect About email');
      if (!discord?.matches('head script[type="application/json"]')) out.errors.push('missing Discord JSON');
      const embed = JSON.parse(discord?.textContent || '{}').component;
      const gallery = embed?.components?.[0];
      const item = gallery?.items?.[0];
      const row = embed?.components?.[1];
      const cover = 'https://zeyad.host/share/zeyadhost.png';
      if (embed?.type !== 17 || embed.accent_color !== 0xd98949 || embed.components?.length !== 2 ||
          gallery?.type !== 12 || gallery.items?.length !== 1 || item?.description !== share.alt ||
          item?.media?.url !== cover || document.querySelector('meta[property="og:image"]')?.content !== cover) {
        out.errors.push('wrong Discord preview');
      }
      const buttons = [['GitHub', 'https://github.com/zeyadhost'], ['Email', 'https://zeyad.host/email/']];
      if (row?.type !== 1 || row.components?.length !== buttons.length || buttons.some(([label, url], i) => {
        const button = row.components[i];
        return button?.type !== 2 || button.style !== 5 || button.label !== label || button.url !== url ||
          Object.keys(button).sort().join() !== 'label,style,type,url';
      })) out.errors.push('incorrect Discord contact buttons');
      if (discord && new TextEncoder().encode(discord.textContent).length > 3000) out.errors.push('oversized Discord preview');
      const hints = [...document.querySelectorAll('link[rel~=preload]')];
      if (!hints.length || hints.some(hint => hint.as !== 'font' || !hint.href)) out.errors.push('expected font preloads only');
      const resources = performance.getEntriesByType('resource').map(entry => new URL(entry.name).pathname);
      for (const layer of ['dunes', 'haze', 'sun']) {
        if (!resources.includes('/photos/' + layer + '.webp')) out.errors.push('missing sky layer: ' + layer);
      }
      for (const project of ['kui', 'cupertab']) {
        const cover = document.querySelector('.cover.' + project);
        if (!cover || !getComputedStyle(cover).backgroundImage.startsWith('url(')) out.errors.push('missing backdrop: ' + project);
      }
      if (document.querySelector('audio, video')) out.errors.push('unexpected audio or video on home');
      for (const entry of performance.getEntriesByType('resource')) {
        const path = new URL(entry.name).pathname;
        if (/^\/radio\/|\.(?:mp3|wav|gif|webm|mp4)$/i.test(path)) out.errors.push('unexpected media request: ' + path);
      }
    }
    if (/\bnoindex\b/i.test(document.querySelector('meta[name="robots"]')?.content)) out.errors.push('unexpected noindex');
    if (location.pathname === '/' || location.pathname === '/blog/') {
      const portal = document.querySelector('.posts a[href="/blog/rebuilding-portal-2/"]');
      if (!portal?.innerText.includes('Devin (AI coding agent)')) out.errors.push('missing Portal 2 author role');
    }
    const current = document.querySelector('.mast a[aria-current] span');
    if (location.pathname === '/') {
      if (document.querySelector('.hero nav') || !document.querySelector('.hero a[href="#work"]')) out.errors.push('incorrect hero navigation');
      if (!document.querySelector('.hero .clock')?.checkVisibility() || !document.querySelector('#local-time')?.innerText) out.errors.push('missing Qena clock');
      if (document.querySelector('.stamp, .mast') || !document.querySelector('.sun:enabled')) out.errors.push('incorrect hero controls');
    } else if (location.pathname.startsWith('/blog/') && location.pathname !== '/blog/') {
      if (!document.querySelector('.masthead a[href="/"]') || !document.querySelector('.masthead a[href="/#writing"]')) out.errors.push('missing article navigation');
      if (document.querySelector('meta[property="og:type"]')?.content !== 'article') out.errors.push('incorrect article metadata');
    } else if (!current) out.errors.push('missing active navigation label');
    else {
      const range = document.createRange();
      range.selectNodeContents(current.firstChild);
      const label = range.getBoundingClientRect().width;
      const line = current.querySelector('.nav-line')?.getBoundingClientRect().width;
      const [home, projects, writing] = [...document.querySelectorAll('.mast nav a span')].map(el=>el.getBoundingClientRect());
      const delta = (projects.left - home.right) - (writing.left - projects.right);
      if (Math.abs(delta) > .25) out.errors.push('unequal navigation gaps by ' + delta + 'px');
      if (!(Math.abs(label - line) < 1)) out.errors.push('active underline does not fit the text');
    }
    if (!document.title.trim()) out.errors.push('empty <title>');
    for (const [selector, attr] of required) if (!document.querySelector(selector)?.getAttribute(attr)) out.errors.push(`missing ${selector}`);
    if (document.querySelector('meta[name="twitter:card"]')?.content !== 'summary_large_image') out.errors.push('twitter:card is not summary_large_image');
    if (document.querySelectorAll('h1').length !== 1) out.errors.push(`${document.querySelectorAll('h1').length} h1 elements`);
    let level = 1;
    for (const h of document.querySelectorAll('h1, h2, h3, h4')) {
      const n = Number(h.tagName[1]);
      if (n > level + 1) out.errors.push(`heading jumps from h${level} to h${n}: ${h.textContent.trim()}`);
      level = n;
    }
    for (const img of document.images) {
      const name = img.getAttribute('src').slice(0, 80);
      if (!img.hasAttribute('alt') || !img.alt.trim()) out.errors.push(`image without alt: ${name}`);
      if (!img.getAttribute('width') || !img.getAttribute('height')) out.errors.push(`image without width or height: ${name}`);
      if (!img.naturalWidth) out.errors.push(`image did not load: ${name}`);
      else if (Math.abs((img.naturalWidth / img.naturalHeight) / (img.width / img.height) - 1) > 0.02 && !['cover', 'contain'].includes(getComputedStyle(img).objectFit)) out.errors.push(`image is stretched: ${name}`);
    }
    if (document.documentElement.scrollWidth > innerWidth) out.errors.push(`page is ${document.documentElement.scrollWidth}px wide in a ${innerWidth}px window`);
    for (const el of document.body.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.width && r.right > innerWidth + 1 && !el.closest('pre, .age-tip')) {
        // The sky and dune layers extend beyond the hero to allow parallax.
        const hero = el.closest('.hero');
        if (el.closest('.landscape') && getComputedStyle(hero).overflowX === 'clip' && hero.getBoundingClientRect().right <= innerWidth) continue;
        out.errors.push(`${el.tagName.toLowerCase()}.${el.className} sticks out to ${Math.round(r.right)}px`);
        break;
      }
    }
    if (mobile) {
      for (const el of document.querySelectorAll('a[href], [tabindex="0"]')) {
        if (el.closest('.prose p, .prose li, .prose figcaption, .note, .lede, .byline span')) continue;
        const r = el.getBoundingClientRect();
        // The compact social controls have a 28px minimum even on narrow screens.
        const minimum = el.closest('.tools') ? 28 : 44;
        if (r.width && (r.height < minimum || r.width < minimum)) out.errors.push(`tap target ${Math.round(r.width)}x${Math.round(r.height)}: ${el.textContent.trim().slice(0, 40)}`);
      }
    }
    const ld = document.querySelector('script[type="application/ld+json"]');
    if (ld) {
      const data = JSON.parse(ld.textContent);
      const keys = Object.keys(data).filter(k => !k.startsWith('@')).sort().join();
      if (keys !== 'email,name,sameAs,url') out.errors.push(`unexpected json-ld fields: ${keys}`);
      if (data.email !== 'me@zeyad.host') out.errors.push('incorrect json-ld email');
    } else if (location.pathname === '/') out.errors.push('home has no json-ld');
    const canonical = 'https://zeyad.host' + location.pathname;
    if (document.querySelector('link[rel="canonical"]')?.href !== canonical ||
        document.querySelector('meta[property="og:url"]')?.content !== canonical) out.errors.push('incorrect canonical or og:url');
    const og = document.querySelector('meta[property="og:image"]')?.content;
    if (og) {
      if (og !== 'https://zeyad.host' + share.path) out.errors.push(`incorrect og:image: ${og}`);
      if (document.querySelector('meta[property="og:image:type"]')?.content !== share.type) out.errors.push('incorrect og:image:type');
      if (document.querySelector('meta[name="twitter:image"]')?.content !== og ||
          document.querySelector('meta[name="twitter:image:alt"]')?.content !== share.alt) out.errors.push('incorrect Twitter preview');
      if (document.querySelector('meta[property="og:image:alt"]')?.content !== share.alt) out.errors.push('incorrect og:image:alt');
      const local = new URL(new URL(og).pathname, location.origin).href;
      const size = await new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(`${img.naturalWidth}x${img.naturalHeight}`);
        img.onerror = () => resolve('missing');
        img.src = local;
      });
      if (size !== '1200x630') out.errors.push(`og:image ${new URL(og).pathname} is ${size}`);
    }
    for (const a of document.querySelectorAll('a[href]')) out.links.push(a.href);
    out.cls = window.__cls;
    return out;
  }, required, view.mobile, shareImage(path.split('/')[2]));

  for (const e of [...report.errors, ...problems]) fail(where, e);
  if (report.cls > 0.02) fail(where, `layout shift ${report.cls.toFixed(3)}`);
  for (const href of report.links) {
    const url = new URL(href);
    if (url.protocol === 'mailto:') continue;
    if (url.origin !== site.url) {
      external.add(url.href);
      continue;
    }
    const res = await fetch(url.href.replace(url.hash, ''), { method: 'GET', redirect: 'manual' });
    if (res.status !== 200) fail(where, `link ${url.pathname} answers ${res.status}`);
    else if (url.hash) {
      const html = await res.text();
      if (!html.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`)) fail(where, `link ${url.pathname}${url.hash} has no target`);
    }
  }
  await tab.close();
}

try {
  // Check the output too, so unused assets cannot sneak back into the Pages upload.
  for (const file of readdirSync(DIST, { recursive: true })) {
    if (/(?:^|\/)(?:(?:rooftop|midnight)(?:-mobile)?|desk|nile)\.webp$|^radio\//.test(file)) fail(file, 'retired artwork or radio asset');
  }
  for (const view of views) for (const path of paths) await check(view, path);
  const themeTab = await browser.tab();
  await themeTab.call('Page.enable');
  await themeTab.call('Emulation.setEmulatedMedia', { features: [
    { name: 'prefers-color-scheme', value: 'light' },
    { name: 'prefers-reduced-motion', value: 'reduce' },
  ] });
  await themeTab.go(site.url + '/');
  const moving = await themeTab.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior === 'smooth' ||
    document.getAnimations().some(animation => animation.playState === 'running' && animation.effect.getComputedTiming().activeDuration > 1));
  if (moving) fail('/', 'page still animates with prefers-reduced-motion');
  await themeTab.go(site.url + '/projects/');
  const toggle = () => {
    document.querySelector('button[data-theme-toggle]')?.click();
    const theme = document.documentElement.dataset.theme;
    return theme === localStorage.getItem('theme') && theme;
  };
  if (await themeTab.evaluate(toggle) !== 'dark') fail('/projects/', 'theme switch did not apply and save dark mode');
  await themeTab.go(site.url + '/p/kui/');
  const restored = await themeTab.evaluate(() => document.documentElement.dataset.theme === 'dark' &&
    document.querySelector('main h1')?.textContent.trim() === 'kui');
  if (!restored) fail('/p/kui/', 'did not preserve dark mode and project heading after navigation');
  if (await themeTab.evaluate(toggle) !== 'light') fail('/p/kui/', 'theme switch did not apply and save light mode');
  await themeTab.evaluate(() => localStorage.removeItem('theme'));
  await themeTab.close();

  const missing = await fetch(`${site.url}/no-such-page/`);
  if (missing.status !== 404 || !(await missing.text()).includes('Back to page one')) fail('/no-such-page/', 'does not answer with the 404 page');
  for (const file of ['robots.txt', 'sitemap.xml', 'feed.xml']) {
    const res = await fetch(`${site.url}/${file}`);
    if (res.status !== 200) fail(file, `answers ${res.status}`);
  }
  // Keep the published URL available for previously shared links.
  const animation = await fetch(site.url + '/hands.gif');
  if (!animation.ok || animation.headers.get('content-type') !== 'image/gif' ||
      !Buffer.from(await animation.arrayBuffer()).includes('NETSCAPE2.0')) fail('/', 'missing looping Discord GIF');
  const sitemap = await (await fetch(`${site.url}/sitemap.xml`)).text();
  for (const path of paths) if (!sitemap.includes(`<loc>https://zeyad.host${path}</loc>`)) fail('sitemap.xml', `missing ${path}`);
  const home = await (await fetch(`${site.url}/`, { headers: { 'User-Agent': 'Discordbot/2.0' } })).text();
  if (!home.split('</head>')[0].includes('id="discord:component-embed"')) fail('/', 'Discord metadata missing from initial HTML');
  const card = await fetch(site.url + '/share/zeyadhost.png');
  if (!card.ok || card.headers.get('content-type') !== 'image/png') fail('/', 'missing portfolio PNG');
  if (!home.includes('href="/projects/"')) fail('/', 'no link to projects');
  const about = await (await fetch(site.url + '/about/')).text();
  if (!about.includes('url=/#about') || !home.includes('id="about"') || !home.includes('How I work')) {
    fail('/about/', 'About and How I work should resolve on the homepage');
  }
  if (home.includes('Certificates') || home.includes('/media/credentials/')) fail('/', 'unexpected certificates on the homepage');
  const projects = await (await fetch(`${site.url}/projects/`)).text();
  // Keep the published URLs covered even if a future edit drops an entry from projects.json.
  const originalProjects = ['cupertab', 'portal2-reconstruction', 'picogb', 'plistcheck', 'verispeed', 'strata', 'microcodex-windows', 'ios4-uikit', 'latitude-metal'];
  for (const slug of originalProjects) {
    if (!paths.includes(`/p/${slug}/`)) fail('projects.json', `missing published project ${slug}`);
  }
  for (const { slug } of work) {
    if (!projects.includes(`href="/p/${slug}/"`)) fail('/projects/', `no path to ${slug}`);
    const detail = await (await fetch(`${site.url}/p/${slug}/`)).text();
    if (detail.includes('class="draft"')) fail(slug, 'contains an unapproved draft');
  }
  const rss = await (await fetch(`${site.url}/feed.xml`)).text();
  for (const slug of ['rebuilding-portal-2', 'vibecoding-a-gameboy-emulator']) {
    if (!posts.includes(`/blog/${slug}/`) || !rss.includes(`<link>https://zeyad.host/blog/${slug}/</link>`) ||
        !rss.includes(`<guid isPermaLink="false">https://zeyad.is-a.dev/blog/${slug}/</guid>`)) fail('feed.xml', `missing post or changed guid for ${slug}`);
  }
  if (!projects.includes('href="https://zeyad.is-a.dev/plistcheck/"')) fail('/projects/', 'no direct link to the independently deployed checker');
  const email = await (await fetch(`${site.url}/email/`)).text();
  if (!email.includes('href="mailto:me@zeyad.host"') || !email.includes('name="robots" content="noindex"')) fail('/email/', 'incorrect email link or missing noindex');
  const first = [home, ...[...home.matchAll(/<(?:link rel="stylesheet"|link rel="preload"|script)[^>]*(?:href|src)="([^"]+)"/g)].map(m => readFileSync(join(DIST, m[1])))];
  const kb = first.reduce((sum, body) => sum + gzipSync(body).length, 0) / 1024;
  console.log(`first load before images: ${kb.toFixed(1)} KB gzipped`);
  if (kb > 100) fail('/', `first load is ${kb.toFixed(1)} KB gzipped`);
} finally {
  await browser.close();
  site.close();
}

console.log(`checked ${paths.length} pages at ${views.map(v => v.name).join(', ')} px`);
console.log(`external links, check by hand once:\n  ${[...external].sort().join('\n  ')}`);
if (failures.length) {
  console.log(`\n${failures.length} problems:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log('ok');
