import { build } from 'astro';
import { cpSync } from 'node:fs';

await build({});
for (const file of ['media', 'favicon.ico', 'apple-touch-icon.png', 'robots.txt']) {
  cpSync(file, 'dist/' + file, { recursive: true });
}
for (const pkg of ['@fontsource/newsreader', '@fontsource-variable/geist', 'lucide-static', 'simple-icons']) {
  cpSync('node_modules/' + pkg + (pkg === 'simple-icons' ? '/LICENSE.md' : '/LICENSE'), 'dist/licenses/' + pkg.split('/').pop() + '.txt');
}
