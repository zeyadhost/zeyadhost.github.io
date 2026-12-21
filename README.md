# zeyad.is-a.dev

my portfolio. static html, css and javascript. the build uses node 22 and no npm dependencies.

```sh
node build.mjs
python serve.py
```

open [127.0.0.1:3002](http://127.0.0.1:3002/).

## editing

- edit templates in [build.mjs](build.mjs). the build regenerates the tracked home page, project and writing pages, rss and sitemap. commit the regenerated home page with your edits.
- [projects.json](projects.json) holds project pages in `work` and short archive links in `more`. keep published slugs stable. put project media under `media/p/<slug>/`. the opening and feature stories live in the home template.
- posts live in `posts/YYYY-MM-DD-slug.md`, with images in `media/<slug>/`. keep the original author field.
- the “how i made it” draft lines stay off the published site until `approved` is true. use `PREVIEW=1 node build.mjs` to see them locally, then rebuild without that flag.
- [research](research/README.md) contains the sources and [route audit](research/audit.md). the [pages workflow](.github/workflows/deploy.yml) leaves research and review screenshots out of the deployed site. it deploys pushes to main.
- plistcheck, ios4-uikit and microcodex-web use separate pages deployments. link to the public urls and leave those paths out of this build.

## checks

install chromium or set `CHROME` to an existing chrome or chromium executable. after changing thumbnails or share copy, run the image generator before rebuilding the site.

```sh
node tools/share-images.mjs
node build.mjs
WIDTHS=320,390,768,1440 node tests/smoke.mjs
```

the smoke test always includes 360 and 1280 px. it checks the files in the deployment list and prints external links for a separate live check.
