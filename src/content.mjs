// Keep the established content format, image sizing and post parser.
import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';

const ROOT = process.cwd();
export const SITE_URL = (process.env.SITE_URL || 'https://zeyad.is-a.dev').replace(/\/$/, '');
const PREVIEW = process.env.PREVIEW === '1';
const SITE_NAME = 'zeyad';
const AUTHOR = 'Zeyad Bekhet';
const HOME_TITLE = 'Zeyad Bekhet | operating systems, emulators and circuit boards';
const HOME_DESCRIPTION = 'I’m Zeyad, a developer from Egypt. Explore kui, my experimental Rust OS, run early iPhone apps in Cupertab or see how I tested PicoGB on a Sprig.';
const HOME_IMAGE = `${SITE_URL}/media/share/home.jpg?v=4`;
const HOME_IMAGE_ALT = 'Zeyad Bekhet’s illustrated rooftop with Cairo at dusk and kui on a CRT monitor.';
const SAME_AS = ['https://github.com/zeyadhost', 'https://x.com/zeyadhost'];
const HOME_EMBED = {
  component: {
    type: 17,
    accent_color: 0xffbf70,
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

const slugify = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function markdown(src, root = '/') {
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

export const size = src => sizeOf(join(ROOT, src));
export { PREVIEW, AUTHOR, HOME_TITLE, HOME_DESCRIPTION, HOME_IMAGE_ALT, HOME_EMBED, SAME_AS,
  work, more, made, bySlug, posts, markdown, feed, sitemap };
