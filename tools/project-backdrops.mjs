import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const covers = [
  { name: 'kui', colors: ['#236467', '#74b8af', '#dbf6e0', '#85c8ba', '#377c85'], shape: 'wave', rotation: -24, scale: 1.1 },
  { name: 'cupertab', colors: ['#b86143', '#ed9761', '#ffdf94', '#fff1cb', '#f6ad65'], shape: 'ripple', rotation: 16, scale: .62 },
];

const library = import.meta.resolve('@paper-design/shaders');
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 2 });
  // Resolve Paper's browser modules locally, without a web server.
  await page.route('https://paper.test/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><style>body{margin:0;height:100vh}</style>' });
    return route.fulfill({ path: fileURLToPath(new URL('.' + path, library)) });
  });
  await page.goto('https://paper.test/');
  for (const cover of covers) {
    const png = await page.evaluate(async ({ colors, shape, rotation, scale }) => {
      const { ShaderMount, grainGradientFragmentShader, GrainGradientShapes, getShaderNoiseTexture, getShaderColorFromString } = await import('/index.js');
      const noise = getShaderNoiseTexture();
      await noise.decode();
      const [background, ...palette] = colors.map(color => getShaderColorFromString(color));
      const mount = new ShaderMount(document.body, grainGradientFragmentShader, {
        u_noiseTexture: noise, u_colorBack: background, u_colors: palette, u_colorsCount: palette.length,
        u_shape: GrainGradientShapes[shape], u_softness: 1, u_intensity: .14, u_noise: .035,
        u_rotation: rotation, u_scale: scale, u_originX: .5, u_originY: .5, u_offsetX: 0, u_offsetY: 0,
        u_fit: 0, u_worldWidth: 0, u_worldHeight: 0,
      }, { preserveDrawingBuffer: true });
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const data = document.querySelector('canvas').toDataURL();
      mount.dispose();
      return data.split(',')[1];
    }, cover);
    const output = new URL(`../src/assets/work/${cover.name}-backdrop.webp`, import.meta.url);
    await sharp(Buffer.from(png, 'base64')).webp({ quality: 85 }).toFile(fileURLToPath(output));
  }
} finally {
  await browser.close();
}
