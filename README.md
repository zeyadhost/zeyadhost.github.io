# zeyad.is-a.dev

a personal site for my electronics, software and writing. astro builds static pages for github pages. start at [the homepage](src/pages/index.astro) for my story, selected projects, posts and certificates.

## local preview

use node 22.23.4 or newer in the 22.x line, npm and python 3.

```sh
npm ci
node build.mjs
python3 serve.py
```

open [127.0.0.1:3003](http://127.0.0.1:3003/). this serves the built site with the custom 404 page and byte ranges for the kui recording. rebuild after edits. for live editing, run `npm run dev` on a free port.

## editing

- [projects.json](projects.json) holds project pages in `work` and external projects in `more`. keep published slugs stable. put project screenshots in `media/p/<slug>/`. use `afterBlock` to insert a capture after a complete markdown block, counting from one.
- add dated markdown files under [posts](posts). [the content module](src/content.mjs) handles markdown, the feed and the sitemap. preserve the source bylines.
- [the shared layout](src/components/Layout.astro) sets navigation, theme, fonts and share metadata. [site.js](src/site.js) shows local link previews. [weather](src/components/Weather.astro) requests qena conditions from open-meteo only when someone interacts with the qena, egypt label. it uses fixed city coordinates and never requests a visitor’s location.
- [navigation](src/navigation.js) loads the three main pages in the current tab and lets Astro handle history and page swaps. when data saver or 2g is detected, pages load on demand. project details and individual posts load only when opened. keep page-specific behavior in [onPage](src/on-page.ts) so each widget reconnects after navigation. use its abort signal for global events.
- [sound controls](src/components/Sound.astro) and [playback](src/sound.js) use two local CC0 recordings. the same player stays active through page changes. on the first visit, playback starts at 20% volume if the browser allows it. otherwise it waits for a keypress, click or tap. you can pause, skip, change the volume or switch off sound effects separately in the header. the site remembers preferences in local storage and the current track and time in session storage.
- [discord’s homepage embed](src/content.mjs) points to the [silent loop](public/hands.gif). other share previews use the existing photos and screenshots. keep the gif out of the initial page load.
- use documented scans, licensed fonts and icons, photographs and genuine captures. [the media register](research/assets.md) lists the sources. edit [the preview map](src/share.mjs) and run `node tools/share-images.mjs` to crop updated previews.
- [the research notes](research/README.md) distinguish my work from upstream software and record the tests behind the project descriptions.

## checks

```sh
node build.mjs
WIDTHS=320,390,768,1440 npm test
```

set `CHROME` to a chromium executable if it isn’t on your path. [the route checks](tests/smoke.mjs) cover the built pages, accessibility basics, metadata, links and the loading budget. [interaction tests](tests/widgets.mjs) exercise keyboard controls, stamps, the project filter, image viewer, recording and static navigation. [the playback test](tests/navigation.mjs) follows the same audio element through navigation and browser history.

[the pages workflow](.github/workflows/deploy.yml) publishes only `dist/` from main. the [plistcheck app](https://zeyad.is-a.dev/plistcheck/) is deployed separately. screenshots and research stay outside the published directory.
