# zeyad.is-a.dev

a cairo rooftop for my projects and posts. astro builds the html. the clock, monitor, radio, quick find and the little keyboard run in the browser.

## local preview

use node 22.23.4 or newer in the 22.x line, npm and python 3.

```sh
npm ci
node build.mjs
python3 serve.py
```

open [127.0.0.1:3003](http://127.0.0.1:3003/). this serves `dist/` on loopback with the real 404 page. rebuild to see changes. for a live editing session use `npm run dev` on a free port.

## editing

- [src/pages](src/pages) defines the routes. [Layout](src/components/Layout.astro) shares the header, quick find, metadata and footer. [Rooftop](src/components/Rooftop.astro) holds the four monitor channels. its glass opens a zoomed view with swipe and arrow key controls. the project link works without javascript.
- [controls.css](src/styles/controls.css) styles action links and keycap buttons. [Flight](src/components/Flight.astro) lines up the animated paper trail with the nile illustration on the home and email pages. [badge sources](research/credentials.md) pair the certificate images with their public records.
- [projects.json](projects.json) holds local project pages in `work` and short archive links in `more`. keep published slugs stable. put project media under `media/p/<slug>/`. the first image usually opens a write-up. the four longer pages use [chapter links](src/components/Chapters.astro). the optional `chapters` object maps heading slugs to short labels. kui, cupertab and verispeed put the first capture in the story and lead with a demo. additional images can use `afterBlock` to appear after a numbered block in the body, counting from one.
- [kui playback](src/components/Playback.astro) uses frame numbers from the [offline recording](research/assets.md#heap-recording). [cupertab](src/components/Phone.astro) switches between [real captures](research/assets.md#cupertab-gallery). [verispeed](src/components/Board.astro) follows the [switch matrix](research/hardware.md#verispeed-switch-map). the [picogb comparison](src/components/FrameTest.astro) uses the timings reported in the post.
- [archive topics](src/components/Archive.astro) reference project slugs or external entry names. add a project to every relevant topic. [the notebook](src/components/Posts.astro) uses post descriptions unless a shorter excerpt is available.
- [posts](posts) contains `YYYY-MM-DD-slug.md`. keep the original author and date. store images in `media/<slug>/`. [src/content.mjs](src/content.mjs) reads the trusted local files and builds the feed, sitemap, image sizes and reading times.
- [kui](src/components/Kui.astro) maps the [nine lines](src/heap.oui.txt) to regions of the original heap capture. update the regions if either changes. [the board viewer](src/components/Viewer.astro) loads the render and traces when selected.
- the “how i made it” lines stay out of published pages until `approved` is true. to preview them, use `PREVIEW=1 node build.mjs` and rebuild without that flag afterwards.
- the [radio playlist](src/components/Radio.astro) credits HoliznaCC0. [playback](src/music.js) fetches the [local recordings](public/radio) only after you press play. keep [track credits and licenses](research/assets.md#rooftop-radio) with any changes. the [playable octave](src/components/Instrument.astro) makes its own notes independently of the radio.
- [research](research/README.md) includes the [route audit and comparisons](research/audit.md), [repository inventory](research/inventory.md) and [asset credits](research/assets.md).

## checks

install chromium or set `CHROME` to the browser executable. regenerate the preview images only when the artwork, thumbnails or share copy change.

```sh
node tools/share-images.mjs
node build.mjs
WIDTHS=320,390,768,1440 node tests/smoke.mjs
node tests/widgets.mjs
```

the widget test covers both hero links, the three radio tracks, keyboard search, the monitor zoom and focus return, certificate images, reduced motion, the heap monitor, video playback, board views, switch wiring and tap sizes, piano, chapter navigation, cupertab images, frame rates, archive filters, saved lighting, lightbox controls and 404 recovery. the smoke test always includes 360 and 1280 px. it runs against the built pages, checks the shared urls and prints external links for a separate live check.

## publishing

the [pages workflow](.github/workflows/deploy.yml) builds on main and uploads only `dist/`. [build.mjs](build.mjs) preserves the existing media and font paths. keep the research and review screenshots outside the artifact. plistcheck, ios4-uikit and microcodex-web have separate deployments at the same domain.
