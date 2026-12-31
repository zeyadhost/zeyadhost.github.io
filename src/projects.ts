import kui from './assets/work/kui-desktop.webp';
import notes from './assets/work/notes.webp';
import picogb from './assets/work/picogb.webp';
import verispeed from './assets/work/verispeed-board-3d.webp';

export const projects = [
  {
    id: 'kui',
    title: 'kui',
    summary: 'An experimental Rust OS',
    image: kui,
    award: {
      text: 'Best Wildcard at Burn The Chat',
      href: 'https://www.burnthechat.com/leaderboard/?project=f0910e2a-63fe-4180-8d26-2dbf78d54237',
    },
    alt: 'The kui desktop with system information, a heap monitor and the Run window open.',
    notes: [
      'I wanted to see what it would take to boot my own OS. I wrote the prompts and used AI to write the code for an x86-64 kernel, a desktop, and a shell.',
      'The heap monitor fits in nine lines of OpenUI. Open an app and the graph rises. Close it and you can see how much memory the OS gets back.',
    ],
    link: { text: 'QEMU boot guide', href: 'https://kernelui.pages.dev/' },
  },
  {
    id: 'cupertab',
    title: 'cupertab',
    summary: 'Early iPhone apps in a browser tab',
    image: notes,
    alt: 'The iOS 4 Notes app running in cupertab, with a typed note and the keyboard visible.',
    notes: [
      'Could a browser boot an iPhone 3G? I used AI to port touchHLE to WebAssembly and tested it with iOS 4.2.1.',
      'The port can run early apps or boot the original home screen. You bring your own app or firmware.',
    ],
    link: { text: 'Open cupertab', href: 'https://cupertab.dino.icu/' },
  },
  {
    id: 'picogb',
    title: 'PicoGB',
    summary: 'Game Boy emulation on a Sprig',
    image: picogb,
    alt: 'A close-up of the green Sprig handheld running a Game Boy game.',
    notes: [
      'The Sprig has 128 rows of pixels. A Game Boy has 144. PicoGB runs the game on one core of the Raspberry Pi Pico and shrinks each frame on the other.',
      'Claude wrote the emulator. I tested each build on [my Sprig](/p/picogb/), which still uses the SD card from my dad’s old Raspberry Pi. At first, the card reader picked up leftover screen data.',
    ],
    link: { text: 'Read the build log', href: '/blog/vibecoding-a-gameboy-emulator/' },
  },
  {
    id: 'verispeed',
    title: 'Verispeed',
    summary: 'A twelve-key USB MIDI controller',
    image: verispeed,
    alt: 'KiCad rendering of the Verispeed circuit board with twelve red key switches.',
    notes: [
      'I designed a one-octave keyboard in KiCad and wrote the firmware for its ESP32-S3. The twelve switches share three rows and four columns.',
      'This is the 3D view from KiCad. The key scanning code compiles, and I still need to finish the controls and get the board made.',
    ],
  },
];
