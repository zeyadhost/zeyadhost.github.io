export const portfolioImage = {
  path: '/share/zeyadhost.png',
  type: 'image/png',
  alt: 'zeyadhost in white at the lower left of a dithered sunset over dark dunes.',
};

// Keep the published JPEG URL for the Sprig photo now used by this article.
export const previews = {
  'vibecoding-a-gameboy-emulator': {
    file: 'home',
    src: 'vibecoding-a-gameboy-emulator/mario-land.jpeg',
    alt: 'Super Mario Land running on the small screen of a green Sprig handheld.',
  },
  kui: {
    src: 'p/kui/horse.png',
    position: 'top',
    alt: 'The horse demo running beside the heap monitor and terminal on the kui desktop.',
  },
  cupertab: {
    src: 'p/cupertab/thumb.webp',
    alt: 'The iOS 4.2.1 lock screen running in Cupertab.',
  },
  picogb: {
    src: 'vibecoding-a-gameboy-emulator/menu.jpeg',
    alt: 'The PicoGB game menu on a Sprig handheld with four games listed.',
  },
  verispeed: {
    src: 'p/verispeed/board-3d.webp',
    alt: 'A 3D view of the Verispeed circuit board with its display, two encoders and red switches.',
  },
  'portal2-reconstruction': {
    src: 'rebuilding-portal-2/linux-portal.png',
    alt: 'A blue portal on the wall of a test chamber in the Linux build of Portal 2.',
  },
  plistcheck: {
    src: 'p/plistcheck/overview.webp',
    alt: 'plistcheck reporting one error, nine warnings and one note for the example configuration.',
  },
  strata: {
    src: 'p/strata/run.webp',
    position: 'top',
    alt: 'A miner at the bottom of a narrow shaft dug through dirt and stone in Strata.',
  },
  'ios4-uikit': {
    src: 'p/ios4-uikit/controls.webp',
    alt: 'The iOS 4 controls gallery showing switches, a slider, buttons and segmented controls.',
  },
};

export function shareImage(slug = 'home') {
  const key = slug === 'rebuilding-portal-2' ? 'portal2-reconstruction' : slug;
  if (!Object.hasOwn(previews, key)) return portfolioImage;
  const { file = key, alt } = previews[key];
  return { path: `/media/share/${file}.jpg?v=6`, type: 'image/jpeg', alt };
}
