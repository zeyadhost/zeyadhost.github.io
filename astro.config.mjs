import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';

// The article column is at most 43rem wide. Keep the original dimensions for
// scroll targets while Astro generates smaller files for each screen density.
const articleImages = {
  name: 'article-images',
  element: {
    filter: ['img'],
    visit(node, ctx) {
      if (!ctx.data.astro?.localImagePaths.has(node.properties.src)) return;
      ctx.setProperty(node, 'widths', [416, 688, 1080, 1920]);
      ctx.setProperty(node, 'sizes', 'auto, min(89vw, 43rem)');
    },
  },
};

export default defineConfig({
  site: process.env.SITE_URL || 'https://zeyad.is-a.dev',
  trailingSlash: 'ignore',
  redirects: { '/about/': '/#about' },
  server: { host: '127.0.0.1' },
  devToolbar: { enabled: false },
  markdown: { processor: satteri({ hastPlugins: [articleImages] }) },
});
