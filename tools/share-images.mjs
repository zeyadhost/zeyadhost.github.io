import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { previews } from '../src/share.mjs';

const media = new URL('../media/', import.meta.url);
const output = new URL('share/', media);
await mkdir(output, { recursive: true });

for (const [file, { src, position }] of Object.entries(previews)) {
  const source = fileURLToPath(new URL(src, media));
  const target = fileURLToPath(new URL(`${file}.jpg`, output));
  const { size } = await sharp(source)
    .resize(1200, 630, { fit: 'cover', position })
    .jpeg({ quality: 76, mozjpeg: true })
    .toFile(target);
  console.log(`${file}.jpg ${Math.ceil(size / 1024)} KiB`);
}
