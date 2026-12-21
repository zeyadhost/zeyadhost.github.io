import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SITE_URL = (process.env.SITE_URL || 'https://zeyad.is-a.dev').replace(/\/$/, '');
const PREVIEW = process.env.PREVIEW === '1';
const SITE_NAME = 'zeyad';
const AUTHOR = 'Zeyad Bekhet';
const HOME_COUNT = 3;
const HOME_TITLE = 'Zeyad Bekhet | operating systems, emulators and circuit boards';
const HOME_DESCRIPTION = 'I’m Zeyad, a developer from Egypt. Explore kui, my experimental Rust OS, run early iPhone apps in Cupertab or see how I tested PicoGB on a Sprig.';
const HOME_IMAGE = `${SITE_URL}/media/share/home.jpg?v=3`;
const HOME_IMAGE_ALT = 'Zeyad Bekhet and the teal Compact desktop of kui, with System, Run and OpenUI open.';
const SAME_AS = ['https://github.com/zeyadhost', 'https://x.com/zeyadhost'];
const HOME_EMBED = {
  component: {
    type: 17,
    accent_color: 0x116964,
    components: [
      { type: 12, items: [{ media: { url: HOME_IMAGE }, description: HOME_IMAGE_ALT }] },
      {
        type: 1,
        components: [
          { type: 2, style: 5, label: 'github', url: SAME_AS[0] },
          { type: 2, style: 5, label: 'email', url: `${SITE_URL}/email/` },
        ],
      },
    ],
  },
};
const { work, more, how_i_made_it: made } = JSON.parse(readFileSync(join(ROOT, 'projects.json'), 'utf8'));
const bySlug = new Map(work.map(project => [project.slug, project]));
if (bySlug.size !== work.length) throw new Error('duplicate project slug');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function sizeOf(file) {
  const b = readFileSync(file);
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = b.toString('ascii', 12, 16);
    if (chunk === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (chunk === 'VP8L') return [1 + (b.readUInt32LE(21) & 0x3fff), 1 + ((b.readUInt32LE(21) >> 14) & 0x3fff)];
    if (chunk === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; b[0] === 0xff && b[1] === 0xd8 && i < b.length; i += 2 + b.readUInt16BE(i + 2)) {
    const marker = b[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
  }
  throw new Error(`${file}: cannot read the image size`);
}

const img = (src, alt, root, { lazy = true, cls } = {}) => {
  const [width, height] = sizeOf(join(ROOT, src));
  return `<img${cls ? ` class="${cls}"` : ''} src="${root}${src}" width="${width}" height="${height}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''} decoding="async" />`;
};

const slugify = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function markdown(src, root) {
  const url = u => {
    if (/^\s*(javascript|data|vbscript):/i.test(u)) return '#';
    return /^(https?:|mailto:|#|\/)/i.test(u) ? u : root + u;
  };

  const inline = text => {
    const codes = [];
    let s = esc(text).replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
    s = s
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => {
        const [width, height] = /^(https?:|\/)/i.test(src) ? [] : sizeOf(join(ROOT, src));
        const size = width ? ` width="${width}" height="${height}"` : '';
        return `<img src="${url(src)}"${size} alt="${alt}" loading="lazy" decoding="async" />`;
      })
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => `<a href="${url(href)}">${label}</a>`)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
  };

  const cells = row => row.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());

  const out = [];
  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  let para = [];
  let list = null;

  const flush = () => {
    if (para.length) {
      const text = para.join(' ');
      const figure = text.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (figure) {
        const caption = figure[1] ? `<figcaption>${esc(figure[1])}</figcaption>` : '';
        out.push(`<figure>${inline(text)}${caption}</figure>`);
      } else {
        out.push(`<p>${inline(text)}</p>`);
      }
    }
    if (list) out.push(`<${list.tag}>${list.items.map(i => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`);
    para = [];
    list = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let m;

    if (/^```/.test(line)) {
      flush();
      const code = [];
      while (++i < lines.length && !/^```/.test(lines[i])) code.push(lines[i]);
      out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
    } else if ((m = line.match(/^(#{1,3})\s+(.*)/))) {
      flush();
      const level = Math.max(2, m[1].length);
      const html = inline(m[2]);
      out.push(`<h${level} id="${slugify(html)}">${html}</h${level}>`);
    } else if (/^\|.*\|\s*$/.test(line) && /^\|?\s*:?-{2,}/.test(lines[i + 1] || '')) {
      flush();
      const head = cells(line);
      i++;
      const rows = [];
      while (i + 1 < lines.length && /^\|.*\|\s*$/.test(lines[i + 1])) rows.push(cells(lines[++i]));
      const thead = `<thead><tr>${head.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
      out.push(`<table>${thead}${tbody}</table>`);
    } else if (/^(-{3,}|\*{3,})\s*$/.test(line)) {
      flush();
      out.push('<hr />');
    } else if ((m = line.match(/^>\s?(.*)/))) {
      flush();
      out.push(`<blockquote><p>${inline(m[1])}</p></blockquote>`);
    } else if ((m = line.match(/^\s*([-*]|\d+\.)\s+(.*)/))) {
      const tag = /\d/.test(m[1]) ? 'ol' : 'ul';
      if (para.length || (list && list.tag !== tag)) flush();
      (list ??= { tag, items: [] }).items.push(m[2]);
    } else if (!line.trim()) {
      flush();
    } else if (list && /^\s{2,}/.test(line)) {
      list.items[list.items.length - 1] += ' ' + line.trim();
    } else {
      if (list) flush();
      para.push(line.trim());
    }
  }

  flush();
  return out.join('\n');
}

function frontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].trim();
  }
  return { meta, body: text.slice(m[0].length) };
}

const posts = readdirSync(join(ROOT, 'posts'))
  .filter(f => f.endsWith('.md'))
  .map(file => {
    const { meta, body } = frontMatter(readFileSync(join(ROOT, 'posts', file), 'utf8'));
    const slug = file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
    const date = meta.date || file.slice(0, 10);
    if (!meta.title) throw new Error(`${file}: missing "title:" in its header`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${file}: date should look like 2026-10-19`);
    const words = body.split(/\s+/).filter(Boolean).length;
    return { file, slug, date, title: meta.title, author: meta.author, description: meta.description || '', body, minutes: Math.max(1, Math.round(words / 200)) };
  })
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

const share = name => (existsSync(join(ROOT, 'media', 'share', `${name}.jpg`)) ? name : 'home');

const head = ({ title, description, root, path, type = 'website', image = 'home', home = false }) => {
  const imageUrl = share(image) === 'home' ? HOME_IMAGE : `${SITE_URL}/media/share/${image}.jpg?v=3`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="theme-color" content="#faf9f6" />
    <link rel="canonical" href="${SITE_URL}/${path}" />
    <meta property="og:type" content="${type}" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${SITE_URL}/${path}" />
    <meta property="og:image" content="${imageUrl}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${imageUrl}" />${home ? `
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:alt" content="${esc(HOME_IMAGE_ALT)}" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image:alt" content="${esc(HOME_IMAGE_ALT)}" />
    <script id="discord:component-embed" type="application/json">${JSON.stringify(HOME_EMBED)}</script>` : ''}
    <link rel="icon" href="${root}favicon.ico" sizes="32x32" />
    <link rel="icon" href="${root}favicon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="${root}apple-touch-icon.png" />
    <link rel="alternate" type="application/rss+xml" title="${SITE_NAME}" href="${root}feed.xml" />
    <link rel="preload" href="${root}fonts/public-sans.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="${root}fonts/font.css" />
    <link rel="stylesheet" href="${root}style.css" />
    <script src="${root}main.js" defer></script>${home ? '\n    <script src="sound.js" defer></script>' : ''}${home ? `
    <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: AUTHOR, url: `${SITE_URL}/`, sameAs: SAME_AS })}</script>` : ''}
  </head>`;
};

const navigation = (root, path) => `    <a class="skip" href="#content">skip to content</a>
    <header class="site-header">
      <a class="brand" href="${root || './'}" aria-label="zeyad bekhet, home">${imgSignature(root)}</a>
      <nav class="site-nav" aria-label="main">
        <a href="${root}#work"${path.startsWith('p/') ? ' aria-current="true"' : ''}>work</a>
        <a href="${root}#more">archive</a>
        <a href="${root}#writing"${path.startsWith('blog/') ? ' aria-current="true"' : ''}>writing</a>
        <a href="${root}#about">about</a>
      </nav>
      <div class="utilities">
        <a href="${SAME_AS[0]}" aria-label="github"><svg class="github" aria-hidden="true"><use href="${root}media/marks/github.svg#github"/></svg></a>
        <a href="${root}email/" aria-label="email zeyad"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg></a>
        <button type="button" hidden class="theme" aria-label="dark mode" aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/></svg>
        </button>
      </div>
    </header>`;

const imgSignature = root => `<img src="${root}media/marks/zeyad.svg" width="104" height="44" alt="zeyad" />`;

const page = (opts, body) => `${head(opts)}
  <body>
${navigation(opts.root, opts.path)}
    <main class="${opts.home ? 'home' : 'detail'}" id="content" tabindex="-1">
${body}
    </main>
    <footer>
      <a href="${opts.root || './'}">zeyad bekhet</a>
      <a href="${opts.root}email/">email</a>
      <a href="${SAME_AS[0]}">github</a>
      <a href="${opts.root}feed.xml">rss</a>
      <a href="#content">back to top</a>
    </footer>
  </body>
</html>
`;

const actionLinks = (list, root) => list.map(({ label, href }) => {
  const url = /^https?:/.test(href) ? href : root + href;
  return `<a href="${esc(url)}">${esc(label)}</a>`;
}).join(' ');

function projectPage(project) {
  const root = '../../';
  const i = work.indexOf(project);
  const prev = work[i - 1];
  const next = work[i + 1];
  const [first, ...rest] = project.images || [];
  const figure = (image, lazy = true) =>
    `<figure${lazy ? '' : ' class="project-lead"'}><a href="${root}${image.src}" aria-label="full size, ${esc(image.alt)}">${img(image.src, image.alt, root, { lazy, cls: image.pixelated ? 'pixelated' : undefined })}</a><figcaption>${esc(image.caption)}</figcaption></figure>`;
  const table = project.table
    ? `<table><caption>${esc(project.table.caption)}</caption><thead><tr>${project.table.head.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${project.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    : '';
  const line = made.lines[project.slug];
  const how = line && (made.approved || PREVIEW)
    ? `\n          <h2>how i made it</h2>\n          <p${made.approved ? '' : ' class="draft"'}>${esc(line)}${made.approved ? '' : ' <span class="dim">(draft, not on the live site until zeyad approves it)</span>'}</p>`
    : '';
  return page(
    { title: `${project.title} — ${project.tagline} — ${SITE_NAME}`, description: project.summary, root, path: `p/${project.slug}/`, image: project.slug },
    `      <p class="crumbs"><a href="${root}">home</a> / <a href="${root}#work">work</a> / ${esc(project.name)}</p>
      <article class="project">
        <header class="project-intro">
          <h1 class="post-title">${esc(project.name)}</h1>
          <p class="post-meta">${project.date} / ${esc(project.status)}</p>
          <p class="lede">${esc(project.line)}</p>
          <div class="actions">${actionLinks(project.links, root)}</div>
          ${project.note ? `<p class="note">${esc(project.note)}</p>` : ''}
        </header>
        <div class="prose">
          ${first ? figure(first, false) : ''}
${markdown(project.body.join('\n\n'), root)}
          <h2>build notes</h2>
          <ul class="facts">
${project.facts.map(([k, v]) => `            <li><span class="dim">${esc(k)}</span> ${esc(v)}</li>`).join('\n')}
          </ul>${table ? `\n          ${table}` : ''}
          ${rest.map(image => figure(image)).join('\n          ')}${how}
        </div>
      </article>
      <nav class="post-nav" aria-label="More work">
        <span>${prev ? `prev - <a href="../${prev.slug}/">${esc(prev.name)}</a>` : ''}</span>
        <span>${next ? `next - <a href="../${next.slug}/">${esc(next.name)}</a>` : ''}</span>
      </nav>`,
  );
}

function postCredit(post) {
  return post.author === 'Devin'
    ? '<a class="post-credit" href="https://cognition.com/blog/swe-2-1">by devin (swe 2.1)</a>'
    : '<span>by zeyad</span>';
}

function postRow(post, root, { archive = false } = {}) {
  const href = archive ? `${post.slug}/` : `blog/${post.slug}/`;
  const preview = !archive && work.find(p => p.links.some(link => link.href === href))?.thumb;
  const description = archive && post.description ? `<span class="post-row-description">${esc(post.description)}</span>` : '';
  return `        <li class="post-row${preview ? ' illustrated' : ''}">
          ${preview ? img(preview.src,preview.alt,root) : ''}
          <div class="post-row-content"><a class="post-row-link" href="${href}">${esc(post.title)}</a>${description}</div>
          <div class="post-date"><time datetime="${post.date}">${archive ? post.date.slice(5) : post.date}</time>${postCredit(post)}</div>
        </li>`;
}

function postPage(post, i) {
  const root = '../../';
  const newer = posts[i - 1];
  const older = posts[i + 1];
  return page(
    { title: `${post.title} — ${SITE_NAME}`, description: post.description, root, path: `blog/${post.slug}/`, type: 'article', image: post.slug },
    `      <p class="crumbs"><a href="${root}">home</a> / <a href="${root}blog/">writing</a></p>
      <article>
        <h1 class="post-title">${esc(post.title)}</h1>
        <p class="post-meta post-date"><time datetime="${post.date}">${post.date}</time>${postCredit(post)}<span>${post.minutes} min read</span></p>
        <div class="prose">
${markdown(post.body, root)}
        </div>
      </article>
      <nav class="post-nav" aria-label="More posts">
        <span>${older ? `older - <a href="../${older.slug}/">${esc(older.title)}</a>` : ''}</span>
        <span>${newer ? `newer - <a href="../${newer.slug}/">${esc(newer.title)}</a>` : ''}</span>
      </nav>`,
  );
}

function indexPage() {
  const root = '../';
  const years = [...new Set(posts.map(p => p.date.slice(0, 4)))];
  const lists = years
    .map(year => {
      const items = posts
        .filter(p => p.date.startsWith(year))
        .map(p => postRow(p, root, { archive: true }))
        .join('\n');
      return `      <h2>${year}</h2>
      <ul class="post-list">
${items}
      </ul>`;
    })
    .join('\n');
  return page(
    { title: `writing — ${SITE_NAME}`, description: `Build logs from ${AUTHOR}’s projects.`, root, path: 'blog/' },
    `      <p class="crumbs"><a href="${root}">home</a> / writing</p>
      <h1 class="post-title">writing</h1>
      <p class="post-meta">notes and build logs / <a href="${root}feed.xml">rss</a></p>
${lists || '      <p>nothing yet.</p>'}`,
  );
}

const rfc822 = date => new Date(`${date}T12:00:00Z`).toUTCString();

const feed = () => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${SITE_NAME}</title>
    <link>${SITE_URL}/</link>
    <description>Build logs from ${AUTHOR}’s projects.</description>
    <language>en</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${posts
  .map(
    p => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE_URL}/blog/${p.slug}/</link>
      <guid>${SITE_URL}/blog/${p.slug}/</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <description>${esc(p.description)}</description>
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>
`;

// The twelve notes match Verispeed’s octave. The browser supplies its own sound.
function instrument() {
  const notes = ['c', 'c♯', 'd', 'd♯', 'e', 'f', 'f♯', 'g', 'g♯', 'a', 'a♯', 'b'];
  const keys = 'awsedftgyhuj';
  return `<div class="instrument">
          <div class="octave" role="group" aria-label="play one octave, inspired by verispeed">
            <div class="panel">
              <a href="p/verispeed/">verispeed</a>
              <span class="display" aria-hidden="true">cairo <span data-display>--:--</span></span>
              <span class="grille" aria-hidden="true"></span>
            </div>
            <div class="keys" role="toolbar" aria-label="use the arrow keys to move, enter to play, or press the letters on the keys">${notes.map((note,i) => `
              <button type="button" disabled data-note="${note}4" data-key="${keys[i]}" aria-label="play ${note.replace('♯',' sharp')} 4, key ${keys[i]}"${note.endsWith('♯') ? ' class="sharp"' : ''}>${keys[i]}</button>`).join('')}
            </div>
          </div>
          <span hidden class="instruction">try the keys</span>
          <noscript>turn on javascript to play this web octave.</noscript>
        </div>`;
}

function gallery(project, images, label) {
  const [first] = images;
  return `<figure class="gallery">
          <a class="print" href="p/${project.slug}/" aria-label="read about ${project.name}">${img(first.src,first.alt,'',{lazy:project.slug!=='kui'})}</a>
          <figcaption>
            <a href="p/${project.slug}/">${label}</a>
            <div hidden class="picker" role="group" aria-label="${project.name} pictures">
              ${images.map((item,i)=>`<button type="button" data-src="${item.src}" data-alt="${esc(item.alt)}" aria-pressed="${i === 0}">${item.label}</button>`).join('\n              ')}
            </div>
          </figcaption>
        </figure>`;
}

function projectIndex() {
  const entries = [
    ...work.map(p=>({name:p.name,href:`p/${p.slug}/`,line:p.index,links:p.links.filter(l => ["try it","source","open terminal","listen to the takes","boot guide"].includes(l.label))})),
    ...more,
  ].sort((a,b)=>a.name.localeCompare(b.name,'en'));
  return entries.map(({href,name,line,links}) => {
    const actions = links?.length ? `<div class="actions">${actionLinks(links, '')}</div>` : '';
    return `          <li><a href="${esc(href)}"><strong>${esc(name)}</strong><span>${esc(line)}</span></a>${actions}</li>`;
  }).join('\n');
}

function homePage() {
  const kui = bySlug.get('kui');
  const cup = bySlug.get('cupertab');
  const pico = bySlug.get('picogb');
  const board = bySlug.get('verispeed');
  return page({title:HOME_TITLE,description:HOME_DESCRIPTION,root:'',path:'',home:true},
    `      <section id="work" class="opening">
        <div class="intro">
          <h1 id="hello-title">i’m zeyad <span>bekhet.</span></h1>
          <p>i’m a developer from egypt. i build emulators, circuit boards and <a href="p/kui/">kui</a>, my experimental rust os.</p>
        </div>
        ${instrument()}
        ${gallery(kui,kui.images,'kui v0.4.0')}
        <figure class="portrait">
          <a href="p/cupertab/">
            ${img(cup.images[0].src,cup.images[0].alt,'',{lazy:false})}
            <strong>cupertab</strong>
          </a>
          <figcaption>ios 4 in a tab, with your own firmware.
            <div class="actions">${actionLinks(cup.links, '')}</div>
          </figcaption>
        </figure>
      </section>

      <section class="spread sprig">
        <div>
          <h2><a href="p/picogb/">picogb</a></h2>
          <p>my dad had an old raspberry pi sd card. it fit in the sprig. suddenly my game boy emulator had room for save states.</p>
          <p>claude wrote the code. i played every build on the sprig and reported the glitches.</p>
          <div class="actions"><a href="p/picogb/">test results</a><a href="blog/vibecoding-a-gameboy-emulator/">read the story</a></div>
        </div>
        <a class="photo" href="p/picogb/">${img(pico.images[0].src,pico.images[0].alt,'')}</a>
      </section>

      <section class="spread board">
        <div>
          <h2><a href="p/verispeed/">verispeed</a></h2>
          <p>i thought labels in kicad were comments. turns out matching labels connect wires.</p>
          <p>this is the design for my one-octave midi keyboard. i haven’t built the board yet.</p>
          <div class="actions"><a href="p/verispeed/">see the design</a><a href="https://github.com/zeyadhost/verispeed/blob/main/JOURNAL.md">build journal</a></div>
        </div>
        ${gallery(board,board.images.map((item,i)=>({...item,label:i?'traces':'3d view'})),'kicad render')}
      </section>

      <section class="games">
        <h2>rebuilding valve’s games</h2>
        <p>i work on the runtimes at <a href="https://github.com/coldsofthardware">coldsofthardware</a>. bring your own steam files.</p>
        <div class="pair">
          <a href="p/portal2-reconstruction/">${img('media/rebuilding-portal-2/linux-puzzlemaker.png','The Linux PuzzleMaker editor in the Portal 2 reconstruction','')}<strong>portal 2</strong>why wouldn’t the start button work?</a>
          <a href="p/l4d2-reconstruction/"><strong>left 4 dead 2</strong>does upgraded ammo survive the trip through the safe room?</a>
        </div>
      </section>

      <section id="more">
        <div class="index-tools">
          <h2>project archive</h2>
          <div class="search" hidden>
            <label for="find">filter</label>
            <input id="find" type="search" autocomplete="off" aria-controls="projects" />
            <output for="find"></output>
          </div>
        </div>
        <ul class="index" id="projects">
${projectIndex()}
        </ul>
      </section>

      <section class="contributions">
        <h2>patches</h2>
        <ul class="index">
          <li><a href="https://github.com/oaslananka/kicad-mcp-pro/pull/1716"><strong>kicad mcp pro</strong><span>keep inner copper layers on save</span></a></li>
          <li><a href="https://github.com/BoredOS/BoredOS/pull/16"><strong>boredos</strong><span>free up process slots</span></a></li>
          <li><a href="https://github.com/nicobailon/pi-mcp-adapter/pull/201"><strong>pi mcp adapter</strong><span>find the npm cache on windows</span></a></li>
        </ul>
      </section>

      <section id="writing">
        <h2>writing</h2>
        <ul class="post-list">
${posts.slice(0, HOME_COUNT).map(p => postRow(p, '')).join('\n')}
        </ul>
        <div class="actions"><a href="blog/">all posts</a><a href="feed.xml">rss feed</a></div>
      </section>

      <section id="about">
        <div>
          <h2>about me</h2>
          <p>my dad showed me how to use a computer when i was six.</p>
          <p>i signed verispeed’s pcb. that’s my signature up top.</p>
          <details>
            <summary id="skills-title">what i use</summary>
            <p>rust, c, c++, python, javascript, typescript, html, css, kicad and arduino.</p>
          </details>
          <details>
            <summary id="credentials-title">certificates</summary>
            <ul>
              <li><a href="https://www.credly.com/badges/9b6450a7-53e4-4cc2-a31b-7f7142c8ccc7/public_url">English for IT 1</a></li>
              <li><a href="https://www.credly.com/badges/dcc92db3-c298-4654-912c-0a4d3a93a8db/public_url">English for IT 2</a></li>
              <li><a href="https://www.credly.com/badges/9765abc0-7ad8-4a91-a6fe-5a5209c45762/public_url">Introduction to Modern AI</a></li>
              <li><a href="https://www.credly.com/badges/33c91acc-bc67-44d5-853e-bf1fa77e6590/public_url">Prompt Like an Engineer</a></li>
              <li><a href="https://www.credly.com/badges/02a0a840-d2d2-4da1-a0f8-3bb8e9698568/public_url">Build Your Resume with AI</a></li>
              <li><a href="https://www.hackerrank.com/certificates/e53e425a1bb8">Problem Solving (Basic)</a></li>
              <li><a href="https://www.hackerrank.com/certificates/eeda83eab62e">Problem Solving (Intermediate)</a></li>
            </ul>
          </details>
        </div>
        <div class="contact" id="contact">
          <h2>say hi</h2>
          <a href="mailto:zeyadhost@duck.com">zeyadhost@duck.com</a>
          <div class="actions"><a href="email/">email options</a><a href="${SAME_AS[0]}">github</a></div>
        </div>
      </section>`);
}

const sitemap = () => {
  const urls = [
    ['', ''],
    ...work.map(p => [`p/${p.slug}/`, '']),
    ['blog/', posts[0]?.date || ''],
    ...posts.map(p => [`blog/${p.slug}/`, p.date]),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([path, date]) => `  <url><loc>${SITE_URL}/${path}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;
};

rmSync(join(ROOT, 'blog'), { recursive: true, force: true });
rmSync(join(ROOT, 'p'), { recursive: true, force: true });
posts.forEach((post, i) => {
  const dir = join(ROOT, 'blog', post.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), postPage(post, i));
});

work.forEach(project => {
  const dir = join(ROOT, 'p', project.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), projectPage(project));
});

mkdirSync(join(ROOT, 'blog'), { recursive: true });
writeFileSync(join(ROOT, 'blog', 'index.html'), indexPage());
writeFileSync(join(ROOT, 'feed.xml'), feed());
writeFileSync(join(ROOT, 'sitemap.xml'), sitemap());
writeFileSync(join(ROOT, 'index.html'), homePage());
console.log(`built ${posts.length} post${posts.length === 1 ? '' : 's'} and ${work.length} project pages${PREVIEW ? '; preview: draft lines shown' : ''}`);
