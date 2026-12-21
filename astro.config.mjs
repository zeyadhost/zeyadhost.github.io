import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL || 'https://zeyad.is-a.dev',
  output: 'static',
  build: { inlineStylesheets: 'always' },
  trailingSlash: 'always',
  compressHTML: false,
  devToolbar: { enabled: false },
  server: { host: '127.0.0.1', port: 3003 },
});
