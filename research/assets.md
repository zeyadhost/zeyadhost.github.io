# Media and link register

## kui v0.4.0

The following four local 1280 × 720 PNGs match the [recorded SHA-256 digests](https://github.com/zeyadhost/kui-website/blob/9bdd282712b0c9224e17f943c64cdd639d75ccac/CLAIMS.md#release-and-capture-record). Desktop, Start and Terminal come from the release and Heap is a separate capture on the same ISO. Each link below is the file downloaded from the live guide.

- [desktop.png](https://kernelui.pages.dev/captures/desktop.png) · `c1268a8e19246f3b04b4960289c2733d3c69bfb051beca611c272e623d1d13fc`
- [heap.png](https://kernelui.pages.dev/captures/heap.png) · `adc62b143b1695117e7605ff4b37f03ba5d5e8351c13a35209b48f3351d02fb6`
- [start.png](https://kernelui.pages.dev/captures/start.png) · `afe3e514d61f7e4ff52969ce88206a0e652b4366af2ff25d1f7be73cf0f9f9ee`
- [terminal.png](https://kernelui.pages.dev/captures/terminal.png) · `1821329e937a054b478b8799a43b43a2b572fec7eb18ff1e4c89a3a763c02932`

The captures include [Carbon adaptations](https://github.com/zeyadhost/kui/blob/v0.4.0/kernel/src/gfx/icons/carbon.rs). See the bundled [Carbon notice](../media/p/kui/NOTICE), [Apache license](../media/p/kui/LICENSE), [MIT license](../media/p/kui/LICENSE.txt) and [upstream icons](https://github.com/carbon-design-system/carbon/tree/a2cee90e7ac2c531ba390be017ba1dcbb110ae21/packages/icons/src/svg).

## Heap recording

The [nine-line source](https://kernelui.pages.dev/heap.oui.txt) explains the heap monitor in the recording.

The [silent recording](../media/p/kui/horse.webm) and [frame 96](../media/p/kui/horse.png) come from a fresh run of the [v0.4.0 ISO](https://github.com/zeyadhost/kui/releases/tag/v0.4.0) on 21 December 2026. The ISO matched the [published SHA-256](https://github.com/zeyadhost/kui-website/blob/9bdd282712b0c9224e17f943c64cdd639d75ccac/CLAIMS.md#release-and-capture-record) of `0379ed3287eba84ed040140dfcb404c86b56a7bbea56cab8f67d2439fbe9f65d`. I used QEMU/KVM with BIOS, two virtual CPUs, 512 MiB RAM, a virtual CD, no network interface, no persistent disk and no GPU helper. I sent the example over COM1, disconnected the sender, opened Terminal with F3, then ran `horse` and quit with `q` three times using QEMU input events. No live model was connected to the guest.

QEMU produced 116 successive 1280 × 720 screen dumps at 18 fps. FFmpeg encoded them in order as VP9 WebM. The [kui demo](https://github.com/zeyadhost/kui/blob/v0.4.0/README.md) renders the horse from [glmark2 2023.01](https://github.com/glmark2/glmark2/tree/2023.01), with source and GPLv3 materials supplied by the guest. The video is a screen recording of the bundled demo. The original screenshot and new recording are separate runs. Their memory readings differ.

The [playback controls](../src/components/Playback.astro) stop on zero-based frames 5, 33, 51 and 114 of that WebM. The heap monitor reads 11,142 KiB, 11,663 KiB, 11,145 KiB and 11,149 KiB respectively. The horse window covers the right end of the chart while the demo runs. All three peaks are visible together on frame 114. These readings describe this recording only.

## Cupertab gallery

[Cupertab PR 92](https://github.com/zeyadhost/cupertab/pull/92) records the SpringBoard crash on the OpenGL ES path and the effect of forcing MBX 2D. The Maps search bar and grid return in the second screenshot, with a flat page curl. [PR 94](https://github.com/zeyadhost/cupertab/pull/94) supplies the Calendar capture after the memory-window change. The [gallery](../src/components/Phone.astro) uses unmodified Chromium screenshots from the project. Apple owns the depicted interface. The images document the port, and the portfolio does not run iOS or distribute firmware.

- [notes.png](../media/p/cupertab/notes.png) · [Notes capture](https://api.capy.ai/pr-assets/NXQ7N3biq7SlXJLQutVJdMTfERyM_yMGyumy3czFQSM.png)
- [mic.png](../media/p/cupertab/mic.png) · [Voice Memos capture](https://api.capy.ai/pr-assets/RtHCcQtumI32FFSdfcMn2Bt59ewoXf6q1xao9owqlcM.png)
- [calendar.png](../media/p/cupertab/calendar.png) · [Calendar capture](https://api.capy.ai/pr-assets/C5F57yS1euRqwMbfh_mpyPQRJjD4YRI3JEdwBvCjz64.png)
- [before.png](../media/p/cupertab/before.png) · [Maps before capture](https://api.capy.ai/pr-assets/sWg2I2fgSjirdTgKT5FssTeG6Zzub7uUM1TY5ZvLQTg.png)
- [after.png](../media/p/cupertab/after.png) · [Maps after capture](https://api.capy.ai/pr-assets/7oMhduj6s8lkenQRfkB5GcBufI4g-9CdvjYZlNy46J8.png)

[phone.png](../media/p/cupertab/phone.png) is the [device frame used by Cupertab](https://raw.githubusercontent.com/zeyadhost/cupertab/a18b55a9219ed3e73c4d744277e9ea04ef03ad63/web/cupertab-iphone-3g.png). Credit to [JoBot164, CC0](https://commons.wikimedia.org/wiki/File:IPhone_3G_or_3GS_digital_render.png). The screen placement follows [Cupertab’s web layout](https://github.com/zeyadhost/cupertab/blob/a18b55a9219ed3e73c4d744277e9ea04ef03ad63/web/index.html#L47-L69).

## Stamps, type and icons

The December 25 redesign uses original scans, photographs, CAD renders, application captures and licensed type and icon releases. The previous rooftop illustrations and generated scenes are absent from the published build. Historical screenshots under `review/` document previous versions and are never deployed.

- Egyptian postal issues of 1914, marked public domain by Wikimedia Commons. [Pyramids of Giza](https://commons.wikimedia.org/wiki/File:Post_Stamp_Egypt.jpg) was uploaded by Anizotropia. [Colossi of Memnon](https://commons.wikimedia.org/wiki/File:Colossi_of_Memnon_10M.jpg) and [the Sphinx](https://commons.wikimedia.org/wiki/File:Sphinx_5M.jpg) were scanned by Yuu UKIBASHI. The WebP copies remove the dark background outside the perforations and scale the originals to 240 pixels wide.
- The [favicon](../public/favicon.svg) uses the lowercase z from [Newsreader ExtraBold Italic](https://fontsource.org/fonts/newsreader), weight 800 from @fontsource/newsreader 5.3.1. The outline comes from the Latin WOFF file under the [SIL Open Font License](https://github.com/google/fonts/blob/main/ofl/newsreader/OFL.txt). The [ICO](../favicon.ico) has 16, 32, 48 and 64 pixel versions. The [180px touch icon](../apple-touch-icon.png) uses the same letter on a solid background.
- The [Egyptian flag](https://github.com/lipis/flag-icons/blob/v7.10.0/flags/4x3/eg.svg) comes from flag-icons 7.10.0 under the [MIT license](../public/flag-icons-LICENSE.txt).
- [Newsreader](https://fontsource.org/fonts/newsreader) and [Geist](https://fontsource.org/fonts/geist) via Fontsource, SIL Open Font License. [Lucide](https://lucide.dev/license) supplies interface symbols. [Simple Icons](https://simpleicons.org/) supplies the GitHub, X, Google Colab, Hack Club, Credly, HackerRank, Wikimedia Commons and Hugging Face marks. [Link previews](../src/styles/base.css) use those local marks, the site’s own favicon or Lucide symbols for destinations without a bundled logo. The [build](../build.mjs) copies the pinned packages’ license notices. Marks belong to their respective owners.
- The inline kui link opens the [boot guide](https://kernelui.pages.dev/) and uses the [live teal favicon](https://kernelui.pages.dev/kui.svg) from [kui-website](https://github.com/zeyadhost/kui-website/blob/9bdd282712b0c9224e17f943c64cdd639d75ccac/kui.svg), with its [MIT notice](../public/marks/kui-LICENSE.txt). The [Sprig favicon](https://sprig.hackclub.com/favicon.png) matches [Hack Club’s PNG](https://github.com/hackclub/sprig/blob/d413edb3c903b78b7f662c9350b642ea590c7c71/public/favicon.png) byte for byte. Its [MIT notice](../public/marks/sprig-LICENSE.txt) ships alongside it. [Lucide’s piano](https://lucide.dev/icons/piano) identifies the MIDI board in text.
- The homepage thumbnails are scaled crops of the [kui desktop](../media/p/kui/desktop.png), [Sprig photo](../media/p/picogb/mario-land.webp), [Voice Memos screenshot](../media/p/cupertab/mic.png) and [Verispeed board render](../media/p/verispeed/board-3d.webp). The [Verispeed license](../media/p/verispeed/LICENSE) accompanies the board files.
- [The share map](../src/share.mjs) selects 1200 × 630 artwork and alt text for social previews. The [portfolio card](../tools/portfolio-card.mjs) uses [Shawn Appel’s photograph](https://unsplash.com/photos/mountain-during-golden-hour-_3MEGDW-oqE) under the [Unsplash License](https://unsplash.com/license). It mirrors the crop, dithers the photograph and sets the name in [DM Sans](../public/fonts/OFL.txt). The original Sprig preview remains the cover for the Game Boy article. [Issuer records](credentials.md) identify the seven certificate badges.
- [Open-Meteo](https://open-meteo.com/en/docs) supplies current conditions for [Qena](https://api.open-meteo.com/v1/forecast?latitude=26.16418&longitude=32.72671&current=temperature_2m,weather_code,is_day) under [CC BY 4.0](https://open-meteo.com/en/licence). The compact forecast links to the source and license, labels the city and translates WMO codes into descriptions. It does not locate visitors.

## Sound and the Discord preview

- The site plays local copies of HoliznaCC0’s [Ease into Night](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/ease-into-night-lofi-relax-chill/) and [Busted Jazz](https://freemusicarchive.org/music/holiznacc0/lo-fi-and-chill/busted-jazz/). Both Free Music Archive pages say instrumental, AI generated “No” and [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The [tracks](../public/sounds) are unchanged from the [previous portfolio’s local recordings](https://github.com/zeyadhost/zeyadhost.github.io/tree/1a83c55c96c5f314d0ad5d52971047d37cf423b8/public/radio). [Original hashes and conversion settings](https://github.com/zeyadhost/zeyadhost.github.io/blob/1a83c55c96c5f314d0ad5d52971047d37cf423b8/research/assets.md#rooftop-radio) are recorded there.
- The [click](../public/sounds/click.wav) is Kenney’s [click_001](https://github.com/GeorgeQLe/assets-sfx-ui/blob/760afd035e8fc3cd7fb5bc58d49a967649875e3e/assets/kenney/interface-sounds/Audio/click_001.ogg) from [Interface Sounds](https://kenney.nl/assets/interface-sounds), [CC0](https://github.com/GeorgeQLe/assets-sfx-ui/blob/760afd035e8fc3cd7fb5bc58d49a967649875e3e/LICENSES/kenney-interface-sounds-license.txt). The [swish](../public/sounds/swish.wav) uses Kenney’s [cloth2](https://github.com/Mcamento8/open-game-sfx-index/blob/34bbe8b525b5ceff3804915ea745532af11f6055/audio/rpg-audio/cloth2.ogg) from [RPG Audio](https://kenney.nl/assets/rpg-audio), [CC0](https://github.com/Mcamento8/open-game-sfx-index/blob/34bbe8b525b5ceff3804915ea745532af11f6055/SOURCES.md). Both are mono 24 kHz WAVs. The click is 5 dB quieter and the swish has short fades and plays at 1.25× speed.
- Zeyad supplied [this pin](https://www.pinterest.com/pin/1100848702697374407/) and confirmed permission to publish the clip. The [previous Discord loop](../public/hands.gif) uses all 221 frames of its 736 × 414 video, converted to grayscale with FFmpeg, without the audio stream. It remains available at its original URL. The current [Discord component embed](https://docs.discord.com/developers/link-previews/component-embeds) uses the portfolio card and a row of two link buttons.

## Existing images

These link to the exact previous portfolio files used as documentation, including the original post illustrations. Zeyad’s photos and screenshots document his builds. Game and platform artwork remains with the original creators, including Nintendo, Valve, Apple and the [Strata artists](hardware.md). [Browser notes](browser.md) and [hardware notes](hardware.md) distinguish upstream work. No game files, ROMs or firmware are bundled.

- [media/p/cupertab/lock-screen.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/cupertab/lock-screen.webp)
- [media/p/ios4-uikit/bars.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/ios4-uikit/bars.webp)
- [media/p/ios4-uikit/controls.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/ios4-uikit/controls.webp)
- [media/p/picogb/blargg.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/picogb/blargg.webp)
- [media/p/picogb/mario-land.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/picogb/mario-land.webp)
- [media/p/picogb/menu.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/picogb/menu.webp)
- [media/p/picogb/sprig-and-laptop.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/picogb/sprig-and-laptop.webp)
- [media/p/picogb/thumb.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/picogb/thumb.webp)
- [media/p/plistcheck/overview.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/plistcheck/overview.webp)
- [media/p/plistcheck/report.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/plistcheck/report.webp)
- [media/p/portal2-reconstruction/thumb.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/portal2-reconstruction/thumb.webp)
- [media/p/strata/run.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/strata/run.webp)
- [media/p/verispeed/board-3d.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/verispeed/board-3d.webp)
- [media/p/verispeed/pcb-wires.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/verispeed/pcb-wires.webp)
- [media/rebuilding-portal-2/banner.png](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/rebuilding-portal-2/banner.png)
- [media/rebuilding-portal-2/linux-menu.png](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/rebuilding-portal-2/linux-menu.png)
- [media/rebuilding-portal-2/linux-portal.png](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/rebuilding-portal-2/linux-portal.png)
- [media/rebuilding-portal-2/linux-preview.png](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/rebuilding-portal-2/linux-preview.png)
- [media/rebuilding-portal-2/linux-puzzlemaker.png](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/rebuilding-portal-2/linux-puzzlemaker.png)
- [media/rebuilding-portal-2/windows-menu.png](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/rebuilding-portal-2/windows-menu.png)
- [media/rebuilding-portal-2/windows-portal.png](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/rebuilding-portal-2/windows-portal.png)
- [media/rebuilding-portal-2/windows-puzzlemaker.png](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/rebuilding-portal-2/windows-puzzlemaker.png)
- [media/vibecoding-a-gameboy-emulator/mario-land.jpeg](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/vibecoding-a-gameboy-emulator/mario-land.jpeg)
- [media/vibecoding-a-gameboy-emulator/menu.jpeg](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/vibecoding-a-gameboy-emulator/menu.jpeg)
- [media/vibecoding-a-gameboy-emulator/sd-card.jpeg](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/vibecoding-a-gameboy-emulator/sd-card.jpeg)
- [media/vibecoding-a-gameboy-emulator/sprig-and-laptop.jpeg](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/vibecoding-a-gameboy-emulator/sprig-and-laptop.jpeg)

## Live links

Checked the outbound HTTPS links in the rendered HTML on 21 December 2026. HTTP status follows redirects. A successful request does not validate a credential or exercise the linked software. The VideoCardz article blocked the automated client but opened with the expected article title in the browser. [Original post](https://zeyad.is-a.dev/blog/rebuilding-portal-2/).

- [burnthechat.com/](https://burnthechat.com/) · 200
- [cognition.com/blog/swe-2-1](https://cognition.com/blog/swe-2-1) · 200
- [cupertab.dino.icu/](https://cupertab.dino.icu/) · 200
- [donteatthis.vercel.app/](https://donteatthis.vercel.app/) · 200
- [freemusicarchive.org/music/holiznacc0/public-domain-lofi/ease-into-night-lofi-relax-chill/](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/ease-into-night-lofi-relax-chill/) · 200
- [freemusicarchive.org/music/holiznacc0/lo-fi-and-chill/busted-jazz/](https://freemusicarchive.org/music/holiznacc0/lo-fi-and-chill/busted-jazz/) · 200
- [freemusicarchive.org/music/holiznacc0/chiptunes/level-1-2/](https://freemusicarchive.org/music/holiznacc0/chiptunes/level-1-2/) · 200
- [github.com/coldsofthardware](https://github.com/coldsofthardware) · 200
- [github.com/coldsofthardware/l4d2-reconstruction](https://github.com/coldsofthardware/l4d2-reconstruction) · 200
- [github.com/coldsofthardware/l4d2-reconstruction/blob/95df2b1138d6c64f8528c45a5aba7f7942af4948/docs/WINDOWS_RUNTIME_INVENTORY.md#L489-L492](https://github.com/coldsofthardware/l4d2-reconstruction/blob/95df2b1138d6c64f8528c45a5aba7f7942af4948/docs/WINDOWS_RUNTIME_INVENTORY.md#L489-L492) · 200
- [github.com/coldsofthardware/l4d2-reconstruction/blob/linux-togl-replacement/docs/LINUX_TOGL_INVENTORY.md](https://github.com/coldsofthardware/l4d2-reconstruction/blob/linux-togl-replacement/docs/LINUX_TOGL_INVENTORY.md) · 200
- [github.com/coldsofthardware/portal2-reconstruction](https://github.com/coldsofthardware/portal2-reconstruction) · 200
- [github.com/coldsofthardware/portal2-reconstruction/releases/tag/v0.1](https://github.com/coldsofthardware/portal2-reconstruction/releases/tag/v0.1) · 200
- [github.com/coldsofthardware/portal2-reconstruction/releases/tag/v0.3](https://github.com/coldsofthardware/portal2-reconstruction/releases/tag/v0.3) · 200
- [github.com/paoloanzn/microcodex](https://github.com/paoloanzn/microcodex) · 200
- [github.com/touchHLE/touchHLE](https://github.com/touchHLE/touchHLE) · 200
- [github.com/zeyadhost](https://github.com/zeyadhost) · 200
- [github.com/zeyadhost/TenetOne](https://github.com/zeyadhost/TenetOne) · 200
- [github.com/zeyadhost/TenetOne/releases/tag/checkpoints-2026-12-15](https://github.com/zeyadhost/TenetOne/releases/tag/checkpoints-2026-12-15) · 200
- [github.com/zeyadhost/cortex-bot](https://github.com/zeyadhost/cortex-bot) · 200
- [github.com/zeyadhost/cupertab](https://github.com/zeyadhost/cupertab) · 200
- [github.com/zeyadhost/cupertab/pull/92](https://github.com/zeyadhost/cupertab/pull/92) · 200
- [github.com/zeyadhost/errata-piano](https://github.com/zeyadhost/errata-piano) · 200
- [github.com/zeyadhost/hp-prodesk-600-g3-skylake-monterey-opencore](https://github.com/zeyadhost/hp-prodesk-600-g3-skylake-monterey-opencore) · 200
- [github.com/zeyadhost/ios4-uikit](https://github.com/zeyadhost/ios4-uikit) · 200
- [github.com/zeyadhost/kui](https://github.com/zeyadhost/kui) · 200
- [github.com/zeyadhost/kui-website](https://github.com/zeyadhost/kui-website) · 200
- [github.com/zeyadhost/kui/issues/17](https://github.com/zeyadhost/kui/issues/17) · 200
- [github.com/zeyadhost/kui/releases/tag/v0.4.0](https://github.com/zeyadhost/kui/releases/tag/v0.4.0) · 200
- [github.com/zeyadhost/latitude-5450-meteor-lake-macos](https://github.com/zeyadhost/latitude-5450-meteor-lake-macos) · 200
- [github.com/zeyadhost/microcodex-web](https://github.com/zeyadhost/microcodex-web) · 200
- [github.com/zeyadhost/microcodex-windows](https://github.com/zeyadhost/microcodex-windows) · 200
- [github.com/zeyadhost/picogb](https://github.com/zeyadhost/picogb) · 200
- [github.com/zeyadhost/plistcheck](https://github.com/zeyadhost/plistcheck) · 200
- [github.com/zeyadhost/strata](https://github.com/zeyadhost/strata) · 200
- [github.com/zeyadhost/terminaldeck](https://github.com/zeyadhost/terminaldeck) · 200
- [github.com/zeyadhost/verispeed](https://github.com/zeyadhost/verispeed) · 200
- [github.com/zeyadhost/verispeed/blob/a866c24c71ac85d4409257bf206579a2c577abd8/firmware-v2/src/main.cpp](https://github.com/zeyadhost/verispeed/blob/a866c24c71ac85d4409257bf206579a2c577abd8/firmware-v2/src/main.cpp) · 200
- [github.com/zeyadhost/verispeed/blob/main/JOURNAL.md](https://github.com/zeyadhost/verispeed/blob/main/JOURNAL.md) · 200
- [kernelui.pages.dev/](https://kernelui.pages.dev/) · 200
- [kernelui.pages.dev/heap.oui.txt](https://kernelui.pages.dev/heap.oui.txt) · 200
- [lapse.hackclub.com/timelapse/eDJl05hpEyVW](https://lapse.hackclub.com/timelapse/eDJl05hpEyVW) · 200
- [lapse.hackclub.com/timelapse/ufri19dewZyY](https://lapse.hackclub.com/timelapse/ufri19dewZyY) · 200
- [lapse.hackclub.com/user/@zeyadhost](https://lapse.hackclub.com/user/@zeyadhost) · 200
- [pfetch.me/](https://pfetch.me/) · 200
- [sprig.hackclub.com/](https://sprig.hackclub.com/) · 200
- [sprig.hackclub.com/gallery/deep_dig](https://sprig.hackclub.com/gallery/deep_dig) · 200
- [videocardz.com/newz/portal-2-full-source-code-reportedly-leaks-includes-half-life-2-episode-three-leftovers](https://videocardz.com/newz/portal-2-full-source-code-reportedly-leaks-includes-half-life-2-episode-three-leftovers) · 403
- [www.credly.com/badges/02a0a840-d2d2-4da1-a0f8-3bb8e9698568/public_url](https://www.credly.com/badges/02a0a840-d2d2-4da1-a0f8-3bb8e9698568/public_url) · 200
- [www.credly.com/badges/33c91acc-bc67-44d5-853e-bf1fa77e6590/public_url](https://www.credly.com/badges/33c91acc-bc67-44d5-853e-bf1fa77e6590/public_url) · 200
- [www.credly.com/badges/9765abc0-7ad8-4a91-a6fe-5a5209c45762/public_url](https://www.credly.com/badges/9765abc0-7ad8-4a91-a6fe-5a5209c45762/public_url) · 200
- [www.credly.com/badges/9b6450a7-53e4-4cc2-a31b-7f7142c8ccc7/public_url](https://www.credly.com/badges/9b6450a7-53e4-4cc2-a31b-7f7142c8ccc7/public_url) · 200
- [www.credly.com/badges/dcc92db3-c298-4654-912c-0a4d3a93a8db/public_url](https://www.credly.com/badges/dcc92db3-c298-4654-912c-0a4d3a93a8db/public_url) · 200
- [www.hackerrank.com/certificates/e53e425a1bb8](https://www.hackerrank.com/certificates/e53e425a1bb8) · 200
- [www.hackerrank.com/certificates/eeda83eab62e](https://www.hackerrank.com/certificates/eeda83eab62e) · 200
- [zeyad.is-a.dev/ios4-uikit/](https://zeyad.is-a.dev/ios4-uikit/) · 200
- [zeyad.is-a.dev/microcodex-web/](https://zeyad.is-a.dev/microcodex-web/) · 200
- [zeyad.is-a.dev/plistcheck/](https://zeyad.is-a.dev/plistcheck/) · 200
- [zeyadhost-errata-demo.static.hf.space/](https://zeyadhost-errata-demo.static.hf.space/) · 200

The [original structured data](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/index.html) supplies the GitHub and [X profile](https://x.com/zeyadhost) identifiers. These are carried forward as metadata. No account ownership or login was tested.
