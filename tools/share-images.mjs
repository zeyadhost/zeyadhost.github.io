import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { renderPortfolioCard } from './portfolio-card.mjs';
import sharp from 'sharp';
import { portfolioImage, previews } from '../src/share.mjs';

// Render once when the artwork changes. The site ships a static PNG to crawlers.
const card = fileURLToPath(new URL('../public' + portfolioImage.path, import.meta.url));
await mkdir(new URL('../public/share/', import.meta.url), { recursive: true });
const { size } = await renderPortfolioCard(card);
console.log(`${portfolioImage.path} ${Math.ceil(size / 1024)} KiB`);

const media = new URL('../media/', import.meta.url);
const output = new URL('share/', media);
await mkdir(output, { recursive: true });

for (const [key, { file = key, src, position }] of Object.entries(previews)) {
  const source = fileURLToPath(new URL(src, media));
  const target = fileURLToPath(new URL(`${file}.jpg`, output));
  const { size } = await sharp(source)
    .resize(1200, 630, { fit: 'cover', position })
    .jpeg({ quality: 76, mozjpeg: true })
    .toFile(target);
  console.log(`${file}.jpg ${Math.ceil(size / 1024)} KiB`);
}
