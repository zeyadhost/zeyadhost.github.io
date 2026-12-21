# Media and link register

## kui v0.4.0

The following four local 1280 × 720 PNGs match the [recorded SHA-256 digests](https://github.com/zeyadhost/kui-website/blob/9bdd282712b0c9224e17f943c64cdd639d75ccac/CLAIMS.md#release-and-capture-record). Desktop, Start and Terminal come from the release and Heap is a separate capture on the same ISO. Each link below is the file downloaded from the live guide.

- [desktop.png](https://kernelui.pages.dev/captures/desktop.png) · `c1268a8e19246f3b04b4960289c2733d3c69bfb051beca611c272e623d1d13fc`
- [heap.png](https://kernelui.pages.dev/captures/heap.png) · `adc62b143b1695117e7605ff4b37f03ba5d5e8351c13a35209b48f3351d02fb6`
- [start.png](https://kernelui.pages.dev/captures/start.png) · `afe3e514d61f7e4ff52969ce88206a0e652b4366af2ff25d1f7be73cf0f9f9ee`
- [terminal.png](https://kernelui.pages.dev/captures/terminal.png) · `1821329e937a054b478b8799a43b43a2b572fec7eb18ff1e4c89a3a763c02932`

The [kui mark](https://github.com/zeyadhost/kui-website/blob/9bdd282712b0c9224e17f943c64cdd639d75ccac/kui.svg) and site [MIT license](https://github.com/zeyadhost/kui-website/blob/9bdd282712b0c9224e17f943c64cdd639d75ccac/LICENSE.txt) are retained. The captures include [Carbon adaptations](https://github.com/zeyadhost/kui/blob/v0.4.0/kernel/src/gfx/icons/carbon.rs). See the bundled [Carbon notice](../media/p/kui/NOTICE), [Apache license](../media/p/kui/LICENSE), [MIT license](../media/p/kui/LICENSE.txt) and [upstream icons](https://github.com/carbon-design-system/carbon/tree/a2cee90e7ac2c531ba390be017ba1dcbb110ae21/packages/icons/src/svg).

## Heap recording

The [nine-line source](../src/heap.oui.txt) is a byte-for-byte copy of [heap.oui.txt](https://kernelui.pages.dev/heap.oui.txt), SHA-256 `25d3c50d8919f5b4f3d854ead1335919025bf11da3f538b13782a9ebddad98b7`. [Kui.astro](../src/components/Kui.astro) crops the original heap capture in CSS at (130, 208), 468 × 267, and maps each line to a region. The indicator is a website annotation. It never changes the captured readings.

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

## Portfolio art and type

- The [Verispeed license](../media/p/verispeed/LICENSE) accompanies the board images. The [browser keyboard](../src/components/Instrument.astro) is drawn in CSS. Its oscillator and oscilloscope use Web Audio. The [clock](../src/site.js) formats the viewer’s current instant in Africa/Cairo.
- The [dusk](../public/rooftop.webp), [midnight](../public/midnight.webp), [night desk](../public/desk.webp) and [Nile](../public/nile.webp) illustrations were generated for this design using OpenAI image generation and compressed to WebP. The imagined rooftop, skyline, CRT and cat are scenery. The CRT screen in [the opening](../src/components/Rooftop.astro) overlays actual project captures. All the desktop, device, app and board images in the write-ups come from the sources below or the kui register above.
- Both sizes come directly from the original 1774 × 887 PNG illustrations. Sharp encoded the full scenes with `webp({ quality: 88, effort: 6 })`. [Phone dusk](../public/rooftop-mobile.webp) and [phone midnight](../public/midnight-mobile.webp) use `resize(800, 760, { fit: 'cover', position: 'right' }).webp({ quality: 83, effort: 6 })`. The crop keeps the monitor and cat in the same positions.
- Astro generates WebP previews from the [kui desktop](../media/p/kui/desktop.png), [Cupertab lock screen](../media/p/cupertab/lock-screen.webp), [PicoGB photograph](../media/p/picogb/mario-land.webp) and [PuzzleMaker capture](../media/rebuilding-portal-2/linux-puzzlemaker.png). The [monitor](../src/components/Rooftop.astro) loads the full kui capture on zoom. The [homepage](../src/pages/index.astro) gives the browser a choice of preview widths. The source files and project pages keep the original captures.
- [Section sprites](../src/components/Sprite.astro), [decorative circuit paths](../src/components/Traces.astro), the [constellation](../src/pages/index.astro) and [interface paths](../src/components/Icon.astro) are inline SVG. The [radio](../src/components/Radio.astro) uses [recordings from Free Music Archive](#rooftop-radio).
- [Jersey 20](https://github.com/scfried/soft-type-jersey) is the pixel display face for titles, the monitor, radio and [shared button styles](../src/styles/controls.css). The [Latin WOFF2](https://cdn.jsdelivr.net/npm/@fontsource/jersey-20@5.3.1/files/jersey-20-latin-400-normal.woff2) comes from Fontsource 5.3.1. The [license](../fonts/Jersey-20-OFL.txt) is from [Google Fonts](https://github.com/google/fonts/blob/main/ofl/jersey20/OFL.txt).
- The header name, greeting and handwritten notes use [Caveat](https://github.com/googlefonts/caveat) Bold with a [lowercase subset](https://fonts.googleapis.com/css2?family=Caveat:wght@700&text=abcdefghijklmnopqrstuvwxyz0123456789%2C.%21%3F%27%E2%80%99%20%26%2B%2D) and [OFL notice](../fonts/Caveat-OFL.txt). [Familjen Grotesk](https://github.com/Familjen-Sthlm/Familjen-Grotesk) came from the local Taste bundle with its [OFL notice](../fonts/Familjen-OFL.txt). All three load from local files.
- The [tab icon](../favicon.svg) is an original 16 × 16 pixel drawing of a gold key with a lowercase z. The [ICO](../favicon.ico) includes 16, 32, 48 and 64 px renders. The [Apple touch icon](../apple-touch-icon.png) puts the same key on a solid background at 180 px.
- The [paper plane animation](../src/components/Flight.astro) traces the dots and folds in the Nile illustration. It runs while the scene is visible and stops for reduced motion.
- [Certificate sources](credentials.md) document the five Cisco badges and HackerRank’s two skill levels. Each badge links to the issuer’s verification page.
- The [GitHub mark](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/marks/github.svg) and [404 artwork](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/404.html) were present in the previous portfolio. The [ASCII drawing](../src/door.txt) retains its original wording.
- [Social images](../media/share) are rendered by the [local Chromium script](../tools/share-images.mjs) from the rooftop and kui desktop, project thumbnail, post illustration or text. Screens in [review](../review) are Chromium screenshots from the previous deployment and this branch. The filenames identify each route, width and theme. Neither research nor review is in the [Pages artifact](../.github/workflows/deploy.yml).

## Rooftop radio

All three recordings are by [HoliznaCC0](https://freemusicarchive.org/music/holiznacc0/). Each track page below reports instrumental music, marks AI generation as “No” and links the [CC0 1.0 dedication](https://creativecommons.org/publicdomain/zero/1.0/). Verified on 21 December 2026. The player shortens the first display title to “Ease into Night” and links to the full credits.

| Track on Free Music Archive | Album | Files | Original SHA-256 |
|---|---|---|---|
| [Ease into Night ( Lofi , Relax , Chill )](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/ease-into-night-lofi-relax-chill/) | Public Domain Lofi | [source MP3](https://files.freemusicarchive.org/storage-freemusicarchive-org/tracks/XobMN43VCXdGmXCTuVc964P0O4gzMe0p2RoPTLKC.mp3) · [site copy](../public/radio/ease-into-night.mp3) | `24a6b97a0239b252dc2f552584bbcfe767e74bf57c9d6adddc34daa39f45fa96` |
| [Busted Jazz](https://freemusicarchive.org/music/holiznacc0/lo-fi-and-chill/busted-jazz/) | Lo-fi And Chill | [source MP3](https://files.freemusicarchive.org/storage-freemusicarchive-org/tracks/gKRQyCxgKhxwPv4V3Hr0j8q1IaQU7fM7ROxkQVBJ.mp3) · [site copy](../public/radio/busted-jazz.mp3) | `4f6a7df67dc447c31d474f282a78beef28c40107ca373d87c1961a0f285dbe1c` |
| [Level 1](https://freemusicarchive.org/music/holiznacc0/chiptunes/level-1-2/) | ChipTunes | [source MP3](https://files.freemusicarchive.org/storage-freemusicarchive-org/tracks/EjMD3Brwwi59jnXHTmzbgd8t4VTTPJ4HckUX01XC.mp3) · [site copy](../public/radio/level-1.mp3) | `17e207542242ea9ae7e67234438762da448012364234670477ab4a4f3ca64a55` |

The site serves full recordings on demand. The 320 kbps originals were converted with FFmpeg to stereo 160 kbps MP3 using fixed gain adjustments of −1.6, −8.3 and −9.1 dB in playlist order. FFmpeg’s EBU R128 analysis measured −18.5, −18.5 and −18.4 LUFS in the site copies. The artist, original title, album, source URL and dedication are in each file’s ID3 tags. The separate playable keyboard still produces its own notes.

## Existing images

These link to the exact previous portfolio files used as documentation, including the original post illustrations. Zeyad’s photos and screenshots document his builds. Game and platform artwork remains with the original creators, including Nintendo, Valve, Apple and the [Strata artists](hardware.md). [Browser notes](browser.md) and [hardware notes](hardware.md) distinguish upstream work. No game files, ROMs or firmware are bundled.

- [media/p/cupertab/lock-screen.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/cupertab/lock-screen.webp)
- [media/p/ios4-uikit/bars.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/ios4-uikit/bars.webp)
- [media/p/ios4-uikit/controls.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/ios4-uikit/controls.webp)
- [media/p/microcodex-windows/thumb.webp](https://github.com/zeyadhost/zeyadhost.github.io/blob/52c36c15e9ea0f7f35ec32c5688291fa7fe5611b/media/p/microcodex-windows/thumb.webp)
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
