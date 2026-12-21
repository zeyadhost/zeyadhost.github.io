# Previous portfolio audit

Reviewed 21 December 2026 before designing. The HTML served by [zeyad.is-a.dev](https://zeyad.is-a.dev/) matched [index.html at 52c36c1](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/index.html) byte for byte. The old [builder](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/build.mjs), [project data](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/projects.json), [Markdown](https://github.com/zeyadhost/zeyadhost.github.io/tree/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/posts) and [media](https://github.com/zeyadhost/zeyadhost.github.io/tree/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media) establish the baseline. The route links below point at production and will reflect later deployments. Screenshots preserve the comparison.

## What worked and what was missing

- The original build produced nine project pages and two posts. The [old smoke test](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/tests/smoke.mjs) passed its 13 pages at 360 and 1280 px. The live home, writing index, articles, project pages, email, XML and app returned 200. A missing route returned the custom 404.
- The hero introduced Zeyad through a large name and age. The [age script](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/main.js) updated two literal numbers only when JavaScript ran. Both could become stale. The new opening identifies him through his work and keeps the childhood story without a running counter.
- The [old desktop](../review/before-home-1440-full.webp) and [phone view](../review/before-home-390-full.webp) repeated large rounded cards. Seven featured cards had links to source, demos or posts. None of the nine generated project write-ups had a direct home link. Two unlisted entries, ios4-uikit and Latitude, appeared as repository links. The archive now exposes every detail page, keeps direct source links and offers demos where available.
- The old selection missed the [kui release and website](README.md#kui-and-its-website), [Left 4 Dead 2](cold.md), [Errata](hardware.md), [TenetOne and MicroCodex Web](browser.md) and [Deep Dig](upstream.md). Cortex’s command count had aged. The revised pages distinguish ports, reconstructions, upstream work, personal tests, models and unbuilt hardware. The unapproved draft field remains gated. PicoGB’s authorship is explicit in the already published post.
- The old site already had canonical URLs, Person data, descriptions, OG, RSS and a sitemap. Metadata omitted kui and the Portal 2 and Windows MicroCodex pages used the home share image because the old [image set](https://github.com/zeyadhost/zeyadhost.github.io/tree/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/share) lacked both files. The new build has an individual image per project and article. RSS keeps the old item GUIDs, authors are visible in the lists and posts, and the feed description accommodates the guest post.
- The previous [styles](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/style.css) transitioned the card focus shadow. The previous [script](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/main.js) intercepted vertical wheel input under some conditions and enabled [hover and click tones](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/sound.js) after user interaction. Native scrolling, immediate focus outlines, a skip link and opt-in sound from the radio and piano replace these. The sampled old home, blog list, PicoGB, email and 404 views had no automated axe violations at 1440 and 390. That sample cannot establish full accessibility.
- [Email](https://zeyad.is-a.dev/email/) already offered mail and copy actions with a selection fallback. Homepage contact links went straight to mail. The redesigned page keeps noindex, mail, copy and a visible address without JavaScript. It is linked from contact, quick find and the footer.
- [plistcheck](https://zeyad.is-a.dev/plistcheck/) is served by [its own Pages workflow](https://github.com/zeyadhost/plistcheck/blob/main/.github/workflows/pages.yml). “Try an example” produced one error, nine warnings and one note in the live browser. Its content security policy blocked injecting axe so there is no automated app audit result. This branch links to the public app and contains no replacement at that path. The same separation applies to [ios4-uikit](https://zeyad.is-a.dev/ios4-uikit/) and [MicroCodex Web](https://zeyad.is-a.dev/microcodex-web/).

## Route map

| Old destination | After |
|---|---|
| [Home](https://zeyad.is-a.dev/) and #work, #writing, #more, #about | Same paths and anchors. The archive is searchable. |
| [Cupertab](https://zeyad.is-a.dev/p/cupertab/), [Portal 2](https://zeyad.is-a.dev/p/portal2-reconstruction/), [PicoGB](https://zeyad.is-a.dev/p/picogb/), [plistcheck write-up](https://zeyad.is-a.dev/p/plistcheck/), [Verispeed](https://zeyad.is-a.dev/p/verispeed/), [Strata](https://zeyad.is-a.dev/p/strata/), [MicroCodex Windows](https://zeyad.is-a.dev/p/microcodex-windows/), [ios4-uikit](https://zeyad.is-a.dev/p/ios4-uikit/), [Latitude](https://zeyad.is-a.dev/p/latitude-metal/) | All nine slugs kept. Five new pages use the same /p/ convention. |
| [Writing](https://zeyad.is-a.dev/blog/), [Portal 2 post](https://zeyad.is-a.dev/blog/rebuilding-portal-2/), [PicoGB post](https://zeyad.is-a.dev/blog/vibecoding-a-gameboy-emulator/) | Same URLs and unedited post files. |
| [Email](https://zeyad.is-a.dev/email/), [checker](https://zeyad.is-a.dev/plistcheck/) | Same destinations. Only email belongs to this deployment. |
| [Feed](https://zeyad.is-a.dev/feed.xml), [sitemap](https://zeyad.is-a.dev/sitemap.xml), [robots](https://zeyad.is-a.dev/robots.txt), [404](https://zeyad.is-a.dev/404.html) | Same paths. The missing-page links use absolute site paths at every nesting level. |

## Screenshots

All screenshots are from Chromium. JPGs show one viewport. Full views include the whole page. The [recording](../review/rooftop-motion.webp) shows the [monitor zoom](../review/after-monitor-1440.jpg), channel changes and dusk turning into night. The [certificate view](../review/after-certificates-1440.jpg) shows the seven badges and a frame of the animated paper trail. The [interactive heap monitor](../review/after-heap-1440.jpg) pairs the release screenshot with its OpenUI code. The [desk](../review/after-about-1440.jpg) accompanies Zeyad’s Colab story. The [keyboard view](../review/after-synth-1440.jpg) shows two notes held down with the live waveform.

| View | Before | Branch |
|---|---|---|
| Home · desktop | [1440](../review/before-home-1440-full.webp) | [1440](../review/after-home-1440-full.webp) · [midnight](../review/after-home-1440-dark.jpg) · [768](../review/after-home-768.jpg) |
| Home · phone | [390](../review/before-home-390-full.webp) | [390](../review/after-home-390-full.webp) |
| PicoGB | [1440](../review/before-p-picogb-1440-full.webp) | [1440](../review/after-p-picogb-1440-full.webp) · [display clock](../review/after-picogb-clock-1440.jpg) |
| kui | New | [1440](../review/after-p-kui-1440-full.webp) · [390](../review/after-p-kui-390.jpg) · [paused demo](../review/after-kui-steps-1440.jpg) |
| Verispeed | Existing project | [Play F♯ on desktop](../review/after-p-verispeed-1440.jpg) · [phone](../review/after-p-verispeed-390.jpg) |
| Cupertab | Existing project | [Gallery](../review/after-p-cupertab-1440.jpg) |
| Archive | Part of the old home | [Topic filters](../review/after-archive-1440.jpg) |
| Writing | Part of the old home | [Notebook](../review/after-writing-1440.jpg) |
| Blog | [390](../review/before-blog-390-full.webp) | [390](../review/after-blog-390-full.webp) |
| Email | [390](../review/before-email-390-full.webp) | [390](../review/after-email-390-full.webp) |
| Missing route | [390](../review/before-missing-page-390-full.webp) | [390](../review/after-no-such-page-390-full.webp) |
| plistcheck | [1440](../review/before-plistcheck-1440-full.webp) | Same independently published app |

## First-view image check

I compared the [previous rooftop](https://github.com/zeyadhost/zeyadhost.github.io/tree/cd58cfd2a031490751f358239d23e3f88b259e19), the [first public release](https://github.com/zeyadhost/zeyadhost.github.io/tree/11754f2c1f5c3e9040ba7280aa7eb67a47394122) and the phone-optimized version in Chromium. Each run used a fresh browser context at 390 × 844, 110 ms latency and 200,000 bytes/s downstream on loopback. I set the saved lighting before navigation and waited for network idle without scrolling. The figures sum `encodedBodySize` for PNG, JPEG and WebP resource entries, excluding HTML, fonts and scripts.

| Saved lighting | Previous image bytes | First release | Phone-optimized |
|---|---:|---:|---:|
| Dusk | 1,015,215 | 462,129 | 194,802 |
| Midnight | 1,015,215 | 441,093 | 191,642 |

The [rooftop](../src/styles/rooftop.css) requests one skyline. At up to 47rem wide, it uses the [phone WebP](assets.md#portfolio-art-and-type). The homepage omits the 65,751-byte [poster](../media/p/kui/horse.png) for the closed video dialog. The kui page keeps it. The [lighting switch](../src/site.js) waits for the other image to decode before fading. The [footer illustration](../src/components/Flight.astro) loads as it approaches the viewport. Neither page load requested audio or video. These local measurements describe the opening view only.

## PageSpeed follow-up

The saved [mobile](https://pagespeed.web.dev/analysis/https-zeyad-is-a-dev/v2x66tras31596su52wvj5?form_factor=mobile) and [desktop](https://pagespeed.web.dev/analysis/https-zeyad-is-a-dev/v2x66tras31596su52wvj5?form_factor=desktop) reports scored the public site at 100 in all four categories. Both flagged image delivery, cache lifetime, blocking stylesheets, a chain of scripts for email copying and the names of the cat and monitor buttons. The shift trace pointed to the Cairo clock.

I rebuilt [the published revision](https://github.com/zeyadhost/zeyadhost.github.io/tree/1a83c55c96c5f314d0ad5d52971047d37cf423b8) and this revision with `node build.mjs`. The published build's homepage matched the live HTML byte for byte. I tested both with Lighthouse 13.9.1 against Vite preview on loopback with gzip, using the mobile defaults and the desktop preset. Each column below reports a cold navigation before scrolling. Image bytes sum the Lighthouse network report's `resourceSize` for external image requests, excluding data URLs. Total bytes come from `total-byte-weight` and include headers.

| Measurement | Published build, mobile | Updated, mobile | Published build, desktop | Updated, desktop |
|---|---:|---:|---:|---:|
| Image bytes | 274,008 | 171,098 | 607,012 | 314,454 |
| Total bytes | 376,367 | 271,183 | 709,640 | 414,541 |
| Largest contentful paint | 2.50 s | 1.97 s | 0.78 s | 0.57 s |
| Total blocking time | 140 ms | 201 ms | 0 ms | 0 ms |
| Layout shift | 0.0023 | 0 | 0.00047 | 0 |

The mobile update column uses the median of three runs. All mobile tests warned about a slow host CPU. The local mobile performance score was 96 on the baseline and 96, 96 and 97 on the update. Blocking time increased in these local measurements. One updated run flagged main-thread work. Desktop scored 100 on both builds.

The [image previews](assets.md#portfolio-art-and-type) reduce transfer size, and the browser can now defer the PuzzleMaker image until the reader approaches it. Opening the [monitor](../src/components/Rooftop.astro) still requests the original 1280 × 720 capture. The [homepage styles](../src/styles/home.css) restore normal layout for fragment navigation so smooth scrolling reaches the right heading.

The local checks verify the built files. Cache policy and TLS come from the host. The live site returned `Cache-Control: max-age=600` for both the homepage and the rooftop image. GitHub manages [certificate provisioning](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https). The [Pages settings](https://docs.github.com/en/rest/pages/pages#update-information-about-a-github-pages-site) expose HTTPS enforcement, with no options for cache duration, certificate type or TLS cipher suites.
