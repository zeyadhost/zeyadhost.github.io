import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const width = 1200;
const height = 630;

// Use the same variable font and tracking as the hero. Render at twice the
// target resolution so the diagonal strokes stay clean when the card shrinks.
async function wordmark() {
  const font = await readFile(new URL('../public/fonts/dm-sans.woff2', import.meta.url), 'base64');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
    await page.setContent(`<!doctype html><style>
      @font-face {
        font-family: "DM Sans";
        src: url(data:font/woff2;base64,${font}) format("woff2");
        font-weight: 100 1000;
      }
      h1 {
        position: absolute;
        left: 4.9%;
        bottom: 7%;
        margin: 0;
        font: 395 178px/1 "DM Sans";
        letter-spacing: -.072em;
        color: #fffaf4;
      }
    </style><h1>zeyadhost</h1>`);
    await page.evaluate(async () => {
      const fonts = await document.fonts.load('395 178px "DM Sans"');
      if (!fonts.length) throw new Error('DM Sans did not load');
    });
    const text = await page.screenshot({ omitBackground: true });
    return sharp(text).resize(width, height).png().toBuffer();
  } finally {
    await browser.close();
  }
}

// Rotate the Bayer grid 45° to form small crosses and avoid stripes at chat
// sizes. Scale RGB together to keep the sky warm and leave the sun clear.
function dither(pixels) {
  const bayer = [
     0,  8,  2, 10,
    12,  4, 14,  6,
     3, 11,  1,  9,
    15,  7, 13,  5,
  ];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      const light = .299 * pixels[i] + .587 * pixels[i + 1] + .114 * pixels[i + 2];
      const u = Math.floor((x + y) / 3) % 4;
      const v = Math.floor((width - 1 - x + y) / 3) % 4;
      const threshold = (bayer[v * 4 + u] + .5) / 16;
      const tone = light * 6 / 255;
      const offset = Math.floor(tone + threshold) - tone;
      const fade = Math.min(1, Math.max(0, (230 - light) / 36));
      const gain = 1 + 30 * offset * fade / Math.max(light, 90);
      for (let c = i; c < i + 3; c++) pixels[c] *= gain;
    }
  }
}

export async function renderPortfolioCard(target) {
  // Frame the sun opposite the name and leave the foreground dune under it.
  const photo = fileURLToPath(new URL('../assets/originals/dunes-2880.webp', import.meta.url));
  const data = await sharp(photo).resize(1584).flop()
    .extract({ left: 192, top: 245, width, height }).removeAlpha().raw().toBuffer();
  dither(new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength));
  return sharp(data, { raw: { width, height, channels: 3 } })
    .composite([{ input: await wordmark() }])
    .png({ palette: true, dither: 0, effort: 9, compressionLevel: 9 })
    .toFile(target);
}
