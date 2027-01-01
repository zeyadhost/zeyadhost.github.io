# Zeyad Bekhet’s portfolio

Astro builds the portfolio, articles, searchable project archive and individual project pages for Cloudflare Pages. Fonts and images are served locally. Browser scripts run the interactive sky, parallax, Qena clock and project dialogs. With JavaScript off, the hero shows the original sunset composition, the projects link directly to GitHub and the articles remain readable.

## Local development

Use Node 22.23.4 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. Run `npm run pages:dev` to build the site and test Pages routing, redirects and the custom 404 locally with Wrangler.

## Cloudflare Pages

Create a **Pages** project using [Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/) with `zeyadhost/zeyadhost.github.io`. Use the repository root, production branch `main`, build command `npm run build` and output directory `dist`. Keep the framework preset on None so the custom build copies the media and licenses. [wrangler.jsonc](wrangler.jsonc) uses the project name `zeyadhost`. Change it if you choose a different name.

Pages publishes the static files on push. GitHub Actions only runs checks. For a manual deployment to the configured Pages project, run `npx wrangler login` once and then `npm run pages:deploy` from the branch you want to publish.

### Moving zeyad.is-a.dev

1. Check the assigned `*.pages.dev` URL, including a missing path. Keep the canonical URL at `https://zeyad.is-a.dev`, the default in the build.
2. Follow the [is-a.dev Pages guide](https://docs.is-a.dev/guides/cloudflare-pages/) to attach `zeyad.is-a.dev` via Cloudflare’s API. Submit a change to [domains/zeyad.json](https://github.com/is-a-dev/register/blob/main/domains/zeyad.json) replacing the `zeyadhost.github.io` CNAME with the assigned Pages hostname.
3. At DNS cutover, remove the custom domain from this repository’s GitHub Pages settings and unpublish the old portfolio. Leave the three separate project sites published. The [redirects](public/_redirects) send `/plistcheck/`, `/ios4-uikit/` and `/microcodex-web/` to their GitHub Pages URLs. Verify each after cutover, since GitHub redirects them back to the portfolio while it still owns the custom domain.

## Editing

- [Hero.astro](src/components/Hero.astro) holds the introduction, clock and sky layers.
- [projects.ts](src/projects.ts) supplies the selected work, descriptions and links. Each ID is a repository name under [zeyadhost](https://github.com/zeyadhost). An optional `award` with `text` and `href` links to the result in both the caption and the project dialog. The covers use [optimized WebPs](src/assets/work/). The [original images](assets/originals/) stay out of the published site.
- The kui and cupertab backdrops use [Paper Shaders](https://shaders.paper.design/). Run `npx playwright install chromium` once, then `node tools/project-backdrops.mjs` to regenerate the static WebPs.
- [projects.json](projects.json) holds the project archive. Put new screenshots in `media/p/<slug>/` and keep published slugs stable. Use `afterBlock` to insert a screenshot after a Markdown block, counting from one.
- [Profile.astro](src/components/Profile.astro) holds the bio, contact address and Writing list. [posts.ts](src/posts.ts) sorts the articles by publication date, newest first.
- Add a Markdown file in [posts](posts/) with a title, date, author and description in the frontmatter. The filename without the date prefix becomes the slug under `/blog/`. The index, RSS feed and sitemap all use the same collection. Reference images with paths relative to the post, such as `../media/<slug>/photo.webp`. [Astro](astro.config.mjs) generates responsive sizes for the reading column. The [article template](src/pages/blog/%5Bslug%5D.astro) builds section links from second-level headings.
- [Metadata.astro](src/components/Metadata.astro) sets canonical URLs and social previews for both layouts. Discord shows the [homepage card](public/share/zeyadhost.png) with GitHub and Email buttons. Email opens `/email/` to compose a message or copy the address. Open Graph and X use the same image. [share.mjs](src/share.mjs) maps individual articles and projects to their own photos.
- To update the card, edit [portfolio-card.mjs](tools/portfolio-card.mjs). Run `npx playwright install chromium` once, then `node tools/share-images.mjs` to regenerate the card and project crops. Commit the generated images with any changes. The production build uses the static files.
- The [archive layout](src/components/Layout.astro) keeps theme, music and navigation controls on the project pages, blog index and [contact page](src/pages/email.astro). The contact page loads the weather and Discord presence on interaction. The portfolio and article pages load independently of the archive player.
- [404.astro](src/pages/404.astro) generates `404.html` for missing URLs. [book.css](src/styles/book.css) turns a two-sided sheet over the [binding](public/book.svg). With reduced motion, the book opens directly to pages 403 and 404.

## Hero sky

Drag the light or focus it and use the arrow keys. Moving up brings out daylight. Pulling down past the ridge previews night. Click or tap for the photograph’s sunset. The sky returns to live time after five seconds or when you press Escape.

[sky.ts](src/scripts/sky.ts) calculates sunrise and sunset for [Qena](https://www.geonames.org/350550/qina.html) with [SunCalc](https://github.com/mourner/suncalc) ([license](public/licenses/suncalc-LICENSE.txt)). It updates with the clock every minute without requesting the visitor’s location. The arc across the visible dunes and the disc’s path at night are artistic choices.

[sky.css](src/styles/sky.css) layers the haze, sun and cut-out dunes from [the photo directory](public/photos/). Small [previews](src/assets/sky/) embedded in the stylesheet show the landscape while the full images load. The original position is 33.16% across and 49.23% down the uncropped photograph. If you replace it, refresh the previews and update those coordinates and the ridge samples in [sky.ts](src/scripts/sky.ts), the aspect ratio in [site.css](src/styles/site.css) and the foreground mask in [dune-edge.svg](public/photos/dune-edge.svg).

[parallax.ts](src/scripts/parallax.ts) tracks scrolling and eases mouse movement. [motion.css](src/styles/motion.css) shifts the sky and distant dunes down by 34% of the scroll distance inside the hero and the foreground by 14%. Reduced motion disables parallax, entrance animations, animated sky resets and smooth scrolling.

## Checks

After installing dependencies, run the same checks as the pull request workflow.

```sh
npx playwright install chromium
npm run check
export CHROME="$(node --input-type=module -e 'import { chromium } from "playwright"; console.log(chromium.executablePath())')"
WIDTHS=320,390,768 npm test
```

The tests build the site and check the sky, touch and keyboard controls, parallax, reduced motion, article links and the book on missing URLs. Archive tests cover responsive layout, metadata, the loading budget, project search, media playback, browser history and contact interactions.

## Credits

- [Shawn Appel’s photograph of the sun over dark dunes](https://unsplash.com/photos/mountain-during-golden-hour-_3MEGDW-oqE) is used under the [Unsplash License](https://unsplash.com/license). The sun, haze and dunes come from the same photograph.
- [DM Sans](https://github.com/googlefonts/dm-fonts) is distributed by Fontsource under the [SIL Open Font License](public/fonts/OFL.txt).
- [EB Garamond](https://github.com/octaviopardo/EBGaramond12) is distributed by Fontsource under the [SIL Open Font License](public/fonts/eb-garamond-OFL.txt).
- [IBM Plex Mono](https://github.com/IBM/plex) is distributed by Fontsource under the [SIL Open Font License](public/fonts/ibm-plex-mono-OFL.txt).
- The [original posts](https://github.com/zeyadhost/zeyadhost.github.io/tree/0ab9019c739719bc1a8325ddd06c1cd3946a2f24/posts) and [article images](https://github.com/zeyadhost/zeyadhost.github.io/tree/0ab9019c739719bc1a8325ddd06c1cd3946a2f24/media) come from Zeyad’s website repository. The Portal 2 post is credited to Devin and the Sprig post to Zeyad Bekhet.
- Project descriptions and images come from [Zeyad’s public portfolio repository](https://github.com/zeyadhost/zeyadhost.github.io/tree/main/media/p) and [GitHub profile](https://github.com/zeyadhost). See the [media register](https://github.com/zeyadhost/zeyadhost.github.io/blob/main/research/assets.md) for the original captures. The kui desktop uses IBM Carbon adaptations. Its licenses and notice, and the license for the Verispeed board, are in [public/licenses](public/licenses/).
- The [iPhone frame by JoBot164](https://commons.wikimedia.org/wiki/File:IPhone_3G_or_3GS_digital_render.png) is CC0. The screenshot of Apple’s Notes interface documents the cupertab port. The Sprig photograph shows PicoGB running a Nintendo game. No firmware or game files are included.
