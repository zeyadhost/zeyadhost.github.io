import { build } from 'astro';
import { cpSync } from 'node:fs';

await build({});
// Keep existing media paths and third-party licence files intact.
for (const file of ['fonts', 'media', 'favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'preview.png','robots.txt']) {
  cpSync(file, 'dist/' + file, {recursive: true});
}
