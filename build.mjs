import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SITE_URL = (process.env.SITE_URL || 'https://zeyad.is-a.dev').replace(/\/$/, '');
const PREVIEW = process.env.PREVIEW === '1';
const SITE_NAME = 'zeyad';
const AUTHOR = 'Zeyad Bekhet';
const HOME_COUNT = 3;
const HOME_TITLE = 'Zeyad Bekhet (zeyadhost): emulators, browser tools and circuit boards';
const HOME_DESCRIPTION = 'Zeyad Bekhet builds emulators and browser tools and designs circuit boards: Cupertab, PicoGB, plistcheck, Verispeed and more.';
const HOME_IMAGE = `${SITE_URL}/media/share/home.jpg?v=2`;
const HOME_IMAGE_ALT = 'Zeyad’s rounded wordmark on a powder-blue card, beside PicoGB, plistcheck and Verispeed. Emulators, browser tools and circuit boards.';
const SAME_AS = ['https://github.com/zeyadhost', 'https://x.com/zeyadhost'];
const HOME_EMBED = {
  component: {
    type: 17,
    accent_color: 0xc1d8ff,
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
const listedWork = work.filter(project => project.listed !== false);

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
  const imageUrl = home ? HOME_IMAGE : `${SITE_URL}/media/share/${share(image)}.jpg`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="theme-color" content="#181817" />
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
    <link rel="preload" href="${root}fonts/manrope.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="${root}fonts/google-sans-flex-rounded.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="${root}style.css" />
    <script src="${root}main.js" defer></script>${home ? `
    <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: AUTHOR, url: `${SITE_URL}/`, sameAs: SAME_AS })}</script>` : ''}
  </head>`;
};

function addRepositoryPreviews(html, root = '') {
  return html.replace(/<a\b[^>]*\bhref="https:\/\/github\.com\/([\w-]+)\/([\w.-]+)\/?"[^>]*>/gi, (tag, owner, repo) => {
    const preview = `media/repo-previews/${owner.toLowerCase()}--${repo.toLowerCase()}.webp`;
    if (/class="[^"]*\bcard-source\b/.test(tag) || tag.includes(' data-repo-preview=') || !existsSync(join(ROOT, preview))) return tag;
    return tag.slice(0, -1) + ` data-repo-preview="${root}${preview}">`;
  });
}

const page = (opts, body) => addRepositoryPreviews(`${head(opts)}
  <body>
    <header class="site-header">
      <a class="brand" href="${opts.root}">zeyad</a>
      <nav class="site-nav" aria-label="Main">
        <a href="${opts.root}#work"${opts.path.startsWith('p/') ? ' aria-current="true"' : ''}>Work</a>
        <a href="${opts.root}#writing"${opts.path.startsWith('blog/') ? ' aria-current="true"' : ''}>Writing</a>
        <a href="${opts.root}#about">About</a>
      </nav>
    </header>
    <main class="detail">
${body}
    </main>
    ${soundFooter}
  </body>
</html>
`, opts.root);

const soundFooter = `<footer class="sound-footer" hidden><button class="button" type="button" aria-pressed="false">UI sound</button></footer>`;

const actionLinks = (list, root, cardTitle = '') => list.map(({ label, href }) => {
  const url = /^https?:/.test(href) ? href : root + href;
  if (cardTitle && label === 'source') {
    return `<a class="card-source" href="${url}" aria-label="${esc(cardTitle)} source code on GitHub"><span class="button">${esc(label)}</span></a>`;
  }
  const primary = label === 'try it' ? ' button-primary' : '';
  return `<a class="button${primary}" href="${url}">${esc(label)}</a>`;
}).join('');

function projectPage(project) {
  const root = '../../';
  const i = listedWork.indexOf(project);
  const prev = listedWork[i - 1];
  const next = i < 0 ? undefined : listedWork[i + 1];
  const [first, ...rest] = project.images || [];
  const figure = (image, lazy = true) =>
    `<figure${lazy ? '' : ' class="project-lead"'}>${img(image.src, image.alt, root, { lazy, cls: image.pixelated ? 'pixelated' : undefined })}<figcaption>${esc(image.caption)}</figcaption></figure>`;
  const table = project.table
    ? `<table><caption>${esc(project.table.caption)}</caption><thead><tr>${project.table.head.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${project.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    : '';
  const line = made.lines[project.slug];
  const how = line && (made.approved || PREVIEW)
    ? `\n          <h2>How i made it</h2>\n          <p${made.approved ? '' : ' class="draft"'}>${esc(line)}${made.approved ? '' : ' <span class="dim">(draft, not on the live site until zeyad approves it)</span>'}</p>`
    : '';
  return page(
    { title: `${project.title}: ${project.tagline} - ${SITE_NAME}`, description: project.summary, root, path: `p/${project.slug}/`, image: project.slug },
    `      <p class="crumbs"><a href="${root}">home</a> / <a href="${root}#work">work</a> / ${esc(project.name)}</p>
      <article>
        <header class="project-intro">
          <h1 class="post-title">${esc(project.title)}</h1>
          <p class="post-meta">${project.date} · ${esc(project.status)}</p>
          <p class="lede">${esc(project.line)}</p>
          <div class="actions">${actionLinks(project.links, root)}</div>
          ${project.note ? `<p class="note">${esc(project.note)}</p>` : ''}
        </header>
        <div class="prose">
          ${first ? figure(first, false) : ''}
${markdown(project.body.join('\n\n'), root)}
          <h2>Facts</h2>
          <ul class="facts">
${project.facts.map(([k, v]) => `            <li><span class="dim">${esc(k)}</span> - ${esc(v)}</li>`).join('\n')}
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

function postCredit(post, root) {
  if (post.author !== 'Devin') return '';
  return `<a class="post-credit" href="https://cognition.com/blog/swe-2-1" aria-label="Written by SWE 2.1"><img src="${root}media/marks/devin.svg" width="71" height="80" alt="Devin" aria-hidden="true" /><span class="post-credit-tooltip" aria-hidden="true">Written by <span>SWE 2.1</span></span></a>`;
}

function postRow(post, root, { archive = false } = {}) {
  const href = archive ? `${post.slug}/` : `blog/${post.slug}/`;
  const description = archive && post.description ? `<span class="post-row-description">${esc(post.description)}</span>` : '';
  return `        <li class="post-row">
          <div class="post-row-content"><a class="post-row-link" href="${href}">${esc(post.title)}</a>${description}</div>
          <div class="post-date"><time datetime="${post.date}">${archive ? post.date.slice(5) : post.date}</time>${postCredit(post, root)}</div>
          <span class="post-row-arrow" aria-hidden="true">→</span>
        </li>`;
}

function postPage(post, i) {
  const root = '../../';
  const newer = posts[i - 1];
  const older = posts[i + 1];
  return page(
    { title: `${post.title} - ${SITE_NAME}`, description: post.description, root, path: `blog/${post.slug}/`, type: 'article', image: post.slug },
    `      <p class="crumbs"><a href="${root}">home</a> / <a href="${root}blog/">writing</a></p>
      <article>
        <h1 class="post-title">${esc(post.title)}</h1>
        <p class="post-meta post-date"><time datetime="${post.date}">${post.date}</time>${postCredit(post, root)}<span> - ${post.minutes} min read</span></p>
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
    { title: `writing - ${SITE_NAME}`, description: `Notes and build logs by ${AUTHOR}.`, root, path: 'blog/' },
    `      <p class="crumbs"><a href="${root}">home</a> / writing</p>
      <h1 class="post-title">writing</h1>
      <p class="post-meta">notes and build logs - <a href="${root}feed.xml">rss</a></p>
${lists || '      <p>nothing yet.</p>'}`,
  );
}

const rfc822 = date => new Date(`${date}T12:00:00Z`).toUTCString();

const feed = () => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${SITE_NAME}</title>
    <link>${SITE_URL}/</link>
    <description>Notes and build logs by ${AUTHOR}.</description>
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

function workItem(project, i) {
  const shot = project.thumb
    ? `<div class="shot">${img(project.thumb.src, project.thumb.alt, '', { lazy: i > 0 })}</div>`
    : `<ul class="shot spec">${project.spec.map(([k, v]) => `<li><span class="dim">${esc(k)}</span> ${esc(v)}</li>`).join('')}</ul>`;
  const featured = project.featured;
  return `          <article class="work${featured ? ' work-feature' : ''}">
            <div class="work-copy">
              <h3>${esc(project.title)}</h3>
              <p class="meta">${project.date} · ${esc(project.status)}</p>
              <p>${esc(project.line)}</p>
              <div class="actions">${actionLinks(project.links, '', project.title)}</div>
            </div>
            ${shot}
          </article>`;
}

function section(html, id, body) {
  const open = `<section id="${id}">`;
  const start = html.indexOf(open);
  const end = html.indexOf('</section>', start);
  if (start === -1 || end === -1) throw new Error(`index.html needs a ${open}`);
  const indent = html.slice(html.lastIndexOf('\n', start) + 1, start);
  const content = body.replace(/^ {6}/gm, indent);
  return html.slice(0, start) + `${open}\n${content}\n${indent}` + html.slice(end);
}

function updateHome() {
  const file = join(ROOT, 'index.html');
  let html = readFileSync(file, 'utf8');
  html = head({ title: HOME_TITLE, description: HOME_DESCRIPTION, root: '', path: '', home: true }) + html.slice(html.indexOf('</head>') + '</head>'.length);
  html = section(html, 'work', `        <h2>Work</h2>
        <div class="work-grid">
${listedWork.map(workItem).join('\n')}
        </div>`);
  html = section(html, 'more', `        <h2>More</h2>
        <ul>
${more.map(m => `          <li><a href="${m.href}">${esc(m.name)}</a> - ${esc(m.line)}</li>`).join('\n')}
        </ul>`);
  const items = posts
    .slice(0, HOME_COUNT)
    .map(p => postRow(p, ''))
    .join('\n');
  html = section(html, 'writing', `        <h2>Writing</h2>
        <ul class="post-list">
${items || '          <li>nothing yet</li>'}
        </ul>
        <div class="actions"><a class="button" href="blog/">all posts</a><a class="button" href="feed.xml">rss</a></div>`);
  writeFileSync(file, addRepositoryPreviews(html));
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
updateHome();
console.log(`built ${posts.length} post${posts.length === 1 ? '' : 's'} and ${work.length} project pages${PREVIEW ? '; preview: draft lines shown' : ''}`);
